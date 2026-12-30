from __future__ import annotations

import csv
import json
import re
from collections import Counter
from pathlib import Path
from typing import Any

from .config import PROCESSED_DIR, REPO_ROOT, REPORTS_DIR
from .name_normalize import normalize_display_name
from .normalize import extract_equipment_signature, extract_variation_traits, normalize_name
from .taxonomy import Taxonomy, load_taxonomy

UPDATE_SQL_OUT = REPO_ROOT / "supabase" / "optional" / "catalog_collision_resolution_update.sql"
RECOVERY_SQL_OUT = REPO_ROOT / "supabase" / "optional" / "catalog_collision_resolution_recovery.sql"

_LOAD_GEAR = {"bar", "db", "kb", "smith", "cable", "band", "bw", "assist", "stack", "plate"}

_DISTINCT_MARKERS = {
    "incline",
    "decline",
    "assisted",
    "weighted",
    "romanian",
    "stiff_leg",
    "front_squat",
    "back_squat",
    "goblet",
    "hammer",
    "preacher",
    "concentration",
    "sumo",
    "split",
    "wide",
    "close",
    "neutral",
    "underhand",
    "reverse",
    "drag",
    "waiter",
    "muscle_up",
    "l_pull_up",
    "chair",
    "inner",
    "skull",
    "v2",
    "curl_squat_combo",
    "one",
    "alternating",
}

_INSTRUCTION_RANK = {
    "verified": 0,
    "pending_review": 1,
    "pending": 2,
}

_SOURCE_RANK = {
    "Synaris originals v1": 0,
    "dataset_2": 1,
    "dataset_1": 2,
}

_IRRELEVANT_ACTIVE_PREFIX_RE = re.compile(
    r"^(?:30\s+Day\s+|30\s+(?!Degree\b|°)|(?:TBS|UNS|ACFT|KV|RG|CM|AA|LD)\s+)",
    re.IGNORECASE,
)


def _sql_str(val: str) -> str:
    return "'" + val.replace("'", "''") + "'"


def _sql_text_array(values: list[str]) -> str:
    if not values:
        return "array[]::text[]"
    return "array[" + ", ".join(_sql_str(v) for v in values) + "]::text[]"


def is_dirty_display_name(name: str, *, is_synaris_original: bool = False) -> bool:
    if is_synaris_original:
        return False
    res = normalize_display_name(name, is_synaris_original=False)
    return res.changed


def metadata_completeness_score(ex: dict[str, Any]) -> int:
    """Count populated, reliable business fields (higher is more complete)."""
    score = 0
    if ex.get("primary_muscles"):
        score += 1
    if ex.get("secondary_muscles"):
        score += 1
    if ex.get("equipment"):
        score += 1
    if ex.get("steps"):
        score += 2
    if ex.get("description"):
        score += 1
    difficulty = str(ex.get("difficulty") or "").strip().lower()
    if difficulty and difficulty != "unknown":
        score += 1
    for field in ("category", "pattern", "mechanics", "position", "grip", "stance", "bench_angle", "laterality"):
        if ex.get(field):
            score += 1
    if ex.get("translations"):
        score += 1
    return score


def canonical_sort_key(
    ex: dict[str, Any],
    effective_name: str,
    user_refs: dict[str, int] | None = None,
) -> tuple[Any, ...]:
    """Deterministic canonical priority order.

    1. Original Synaris exercise (preserved_existing_id)
    2. Higher existing user references
    3. Clean descriptive display name (no irrelevant prefixes/artifacts)
    4. Higher metadata completeness score
    5. Instruction status (verified > pending_review > pending)
    6. Provenance reliability (Synaris originals > MIT dataset_2 > CC0 dataset_1)
    7. Lexicographical ID ONLY as final tie-breaker
    """
    is_orig = bool(ex.get("preserved_existing_id"))
    ref_count = (user_refs or {}).get(ex["id"], 0)
    dirty_rank = 1 if is_dirty_display_name(effective_name, is_synaris_original=is_orig) else 0
    completeness = metadata_completeness_score(ex)
    instr_rank = _INSTRUCTION_RANK.get(str(ex.get("instructions_status") or "pending"), 2)
    src_rank = _SOURCE_RANK.get(str(ex.get("source") or ""), 3)
    return (
        0 if is_orig else 1,
        -ref_count,
        dirty_rank,
        -completeness,
        instr_rank,
        src_rank,
        ex["id"],
    )


def rank_canonical_pair(
    a: dict[str, Any],
    b: dict[str, Any],
    name_a: str,
    name_b: str,
    user_refs: dict[str, int] | None = None,
) -> tuple[dict[str, Any], dict[str, Any]]:
    ka = canonical_sort_key(a, name_a, user_refs)
    kb = canonical_sort_key(b, name_b, user_refs)
    return (a, b) if ka <= kb else (b, a)


def evaluate_biomechanical_decision(
    can: dict[str, Any],
    dup: dict[str, Any],
    can_name: str,
    dup_name: str,
    tax: Taxonomy,
) -> tuple[str, str]:
    """Evaluate two records conservatively.

    Returns (decision, reason) where decision is:
      - soft_archive_duplicate
      - preserve_distinct_variation
      - manual_review
    """
    norm_can = normalize_name(can_name, tax.abbreviations)
    norm_dup = normalize_name(dup_name, tax.abbreviations)
    ta = extract_variation_traits(norm_can)
    tb = extract_variation_traits(norm_dup)

    # 1. Position: missing metadata is NOT proof of a distinct position.
    pos_a, pos_b = ta["position"], tb["position"]
    if pos_a and pos_b and pos_a != pos_b:
        return "preserve_distinct_variation", f"different_position:{pos_a}_vs_{pos_b}"

    # 2. Other biomechanical traits (explicit conflicts or genuine distinct markers)
    for attr in ("bench_angle", "grip", "stance", "variant_subtype", "laterality"):
        va, vb = ta[attr], tb[attr]
        if va and vb and va != vb:
            return "preserve_distinct_variation", f"different_{attr}:{va}_vs_{vb}"
        if va != vb and (va in _DISTINCT_MARKERS or vb in _DISTINCT_MARKERS):
            return "preserve_distinct_variation", f"distinct_{attr}:{va}_vs_{vb}"

    # 3. Equipment: missing metadata is NOT proof of a distinct exercise;
    #    overlapping/superset tags indicate taxonomy inconsistency -> manual_review.
    ea = extract_equipment_signature(can.get("equipment") or [], norm_can) & _LOAD_GEAR
    eb = extract_equipment_signature(dup.get("equipment") or [], norm_dup) & _LOAD_GEAR
    if ea and eb and ea != eb:
        if ea.issubset(eb) or eb.issubset(ea):
            return (
                "manual_review",
                f"equipment_taxonomy_inconsistency:{sorted(ea)}_vs_{sorted(eb)}",
            )
        return (
            "preserve_distinct_variation",
            f"different_equipment:{sorted(ea)}_vs_{sorted(eb)}",
        )

    # 4. If position is missing on one side, still allow merge when all other traits match,
    #    and record that missing position was ignored rather than treated as distinct.
    if bool(pos_a) != bool(pos_b):
        return "soft_archive_duplicate", f"compatible_missing_position_ignored:{pos_a}_vs_{pos_b}"
    if bool(ea) != bool(eb):
        return "soft_archive_duplicate", f"compatible_missing_equipment_ignored:{sorted(ea)}_vs_{sorted(eb)}"

    return "soft_archive_duplicate", "compatible"


def _dedupe_aliases(aliases: list[str], exclude_name: str) -> list[str]:
    seen = {exclude_name.strip().lower()}
    out: list[str] = []
    for raw in aliases:
        al = raw.strip()
        if not al:
            continue
        key = al.lower()
        if key not in seen:
            seen.add(key)
            out.append(al)
    return out


def _resolve_root(node_id: str, canonical_of: dict[str, str]) -> str:
    visited: set[str] = set()
    cur = node_id
    while cur in canonical_of:
        if cur in visited:
            raise ValueError(f"Cycle detected in canonical mapping involving {cur}")
        visited.add(cur)
        nxt = canonical_of[cur]
        if nxt == cur:
            break
        cur = nxt
    return cur


def resolve_collision_pairs(
    ready: list[dict[str, Any]],
    pair_specs: list[tuple[str, str, str, str]],
    tax: Taxonomy,
    *,
    initial_names: dict[str, str] | None = None,
    initial_aliases: dict[str, list[str]] | None = None,
    user_refs: dict[str, int] | None = None,
) -> dict[str, Any]:
    """Core deterministic collision resolution engine (testable independently of files)."""
    by_id = {e["id"]: e for e in ready}
    # Original pre-1H.1F state (matches live DB after 1H.1E)
    orig_name: dict[str, str] = {
        e["id"]: (initial_names[e["id"]] if initial_names and e["id"] in initial_names else e["name"])
        for e in ready
    }
    orig_aliases: dict[str, list[str]] = {
        e["id"]: list(initial_aliases[e["id"]] if initial_aliases and e["id"] in initial_aliases else (e.get("aliases") or []))
        for e in ready
    }

    # Mutable projected state
    proj_name: dict[str, str] = dict(orig_name)
    proj_aliases: dict[str, list[str]] = {k: list(v) for k, v in orig_aliases.items()}
    archived_ids: set[str] = set()
    canonical_of: dict[str, str] = {}
    cluster_members: dict[str, list[tuple[dict[str, Any], str]]] = {
        e["id"]: [(e, proj_name[e["id"]])] for e in ready
    }

    resolutions: list[dict[str, Any]] = []
    seen_pairs: set[frozenset[str]] = set()
    canonical_name_cleanups: list[dict[str, str]] = []

    for id_a, id_b, proposed_b_name, origin in pair_specs:
        if id_a == id_b or id_a not in by_id or id_b not in by_id:
            continue
        pair_key = frozenset((id_a, id_b))
        if pair_key in seen_pairs:
            continue
        seen_pairs.add(pair_key)

        ex_a = by_id[id_a]
        ex_b = by_id[id_b]
        # Rank using CURRENT display names (not proposed rename) so clean-named rows
        # naturally win canonical selection without colliding against unique index
        # exercise_catalog_name (lower(name) where owner_id is null).
        cur_name_a = proj_name[id_a]
        cur_name_b = proj_name[id_b]
        eff_name_a = cur_name_a
        eff_name_b = proposed_b_name if proposed_b_name else cur_name_b

        can, dup = rank_canonical_pair(ex_a, ex_b, cur_name_a, cur_name_b, user_refs)

        # Resolve canonical root so we never point to an archived target or create a cycle
        can_root_id = _resolve_root(can["id"], canonical_of)
        can_root = by_id[can_root_id]

        if dup["id"] == can_root_id:
            continue
        if dup["preserved_existing_id"]:
            # Never archive a Synaris original; swap if needed
            if can_root["preserved_existing_id"]:
                resolutions.append(
                    {
                        "origin": origin,
                        "canonical_id": can_root_id,
                        "canonical_name": proj_name[can_root_id],
                        "canonical_source": can_root["source"],
                        "duplicate_id": dup["id"],
                        "duplicate_name": orig_name[dup["id"]],
                        "duplicate_proposed_name": eff_name_b if dup["id"] == id_b else eff_name_a,
                        "duplicate_source": dup["source"],
                        "biomechanically_compatible": False,
                        "reason": "both_synaris_originals",
                        "decision": "preserve_distinct_variation",
                    }
                )
                continue
            can_root, dup = dup, can_root
            can_root_id = can_root["id"]

        if dup["id"] in archived_ids:
            # Already soft-archived into another canonical cluster — prevent transitive double-merge
            resolutions.append(
                {
                    "origin": origin,
                    "canonical_id": can_root_id,
                    "canonical_name": proj_name[can_root_id],
                    "canonical_source": can_root["source"],
                    "duplicate_id": dup["id"],
                    "duplicate_name": orig_name[dup["id"]],
                    "duplicate_proposed_name": eff_name_b if dup["id"] == id_b else eff_name_a,
                    "duplicate_source": dup["source"],
                    "biomechanically_compatible": False,
                    "reason": f"already_archived_into:{_resolve_root(dup['id'], canonical_of)}",
                    "decision": "manual_review",
                }
            )
            continue

        # Anti-transitive check: verify dup against ALL members of canonical cluster
        dup_cmp_name = eff_name_b if dup["id"] == id_b else eff_name_a
        decision = "soft_archive_duplicate"
        reason = "compatible"
        for member_ex, member_name in cluster_members[can_root_id]:
            d, r = evaluate_biomechanical_decision(can=member_ex, dup=dup, can_name=member_name, dup_name=dup_cmp_name, tax=tax)
            if d == "preserve_distinct_variation":
                decision, reason = d, (r if member_ex["id"] == can_root_id else f"transitive_conflict:{r}")
                break
            if d == "manual_review":
                decision, reason = d, (r if member_ex["id"] == can_root_id else f"transitive_review:{r}")
            elif r.startswith("compatible_missing_") and reason == "compatible":
                reason = r

        if decision == "soft_archive_duplicate":
            # Ensure canonical display name is clean (while keeping ID immutable),
            # only if no other shared catalog row (active or archived) owns that lower(name).
            if not can_root["preserved_existing_id"]:
                norm_res = normalize_display_name(proj_name[can_root_id], is_synaris_original=False)
                if norm_res.changed:
                    target_lower = norm_res.normalized.lower()
                    name_taken = any(
                        other_id != can_root_id and nm.lower() == target_lower
                        for other_id, nm in proj_name.items()
                    )
                    if not name_taken:
                        old_can_name = proj_name[can_root_id]
                        proj_name[can_root_id] = norm_res.normalized
                        proj_aliases[can_root_id] = _dedupe_aliases(
                            proj_aliases[can_root_id] + [old_can_name],
                            proj_name[can_root_id],
                        )
                        canonical_name_cleanups.append(
                            {
                                "id": can_root_id,
                                "before_name": old_can_name,
                                "after_name": norm_res.normalized,
                            }
                        )

            # Record soft archival and merge aliases (deduplicated case-insensitively)
            archived_ids.add(dup["id"])
            canonical_of[dup["id"]] = can_root_id
            cluster_members[can_root_id].append((dup, dup_cmp_name))

            extra_aliases = [orig_name[dup["id"]], dup_cmp_name] + proj_aliases[dup["id"]]
            proj_aliases[can_root_id] = _dedupe_aliases(
                proj_aliases[can_root_id] + extra_aliases,
                proj_name[can_root_id],
            )

        resolutions.append(
            {
                "origin": origin,
                "canonical_id": can_root_id,
                "canonical_name": proj_name[can_root_id],
                "canonical_source": can_root["source"],
                "duplicate_id": dup["id"],
                "duplicate_name": orig_name[dup["id"]],
                "duplicate_proposed_name": dup_cmp_name,
                "duplicate_source": dup["source"],
                "biomechanically_compatible": decision == "soft_archive_duplicate",
                "reason": reason,
                "decision": decision,
            }
        )

    # Sanity invariants: no cycles, no archived canonical targets, no Synaris archived
    for d_id, c_id in canonical_of.items():
        root = _resolve_root(c_id, canonical_of)
        assert root not in archived_ids, f"Archived canonical target detected: {d_id} -> {root}"
        assert not by_id[d_id]["preserved_existing_id"], f"Synaris original archived: {d_id}"

    # Audit projected active names for remaining irrelevant prefixes
    remaining_dirty_active = [
        {"id": e["id"], "name": proj_name[e["id"]], "source": e["source"]}
        for e in ready
        if e["id"] not in archived_ids
        and not e["preserved_existing_id"]
        and _IRRELEVANT_ACTIVE_PREFIX_RE.match(proj_name[e["id"]])
    ]

    # Collect modified rows for SQL update + full-field recovery
    modified_canonical_ids = sorted(
        e["id"]
        for e in ready
        if e["id"] not in archived_ids
        and (
            proj_name[e["id"]] != orig_name[e["id"]]
            or proj_aliases[e["id"]] != orig_aliases[e["id"]]
        )
    )

    return {
        "resolutions": resolutions,
        "archived_ids": sorted(archived_ids),
        "canonical_of": canonical_of,
        "orig_name": orig_name,
        "proj_name": proj_name,
        "orig_aliases": orig_aliases,
        "proj_aliases": proj_aliases,
        "modified_canonical_ids": modified_canonical_ids,
        "canonical_name_cleanups": canonical_name_cleanups,
        "remaining_dirty_active": remaining_dirty_active,
        "active_count": len(ready) - len(archived_ids),
        "total_count": len(ready),
    }


def _load_live_state_after_1h1e(
    ready: list[dict[str, Any]],
    changes: list[dict[str, str]],
) -> tuple[dict[str, str], dict[str, list[str]]]:
    """Reconstruct exact post-1H.1E name & aliases state (matching Synaris-dev)."""
    names = {e["id"]: e["name"] for e in ready}
    aliases = {e["id"]: list(e.get("aliases") or []) for e in ready}

    # Prefer authoritative hosted pre-1H.1E backup when available so recovery SQL
    # restores exact live DB arrays (e.g., Synaris original aliases from seed.sql).
    backup_path = REPO_ROOT / "supabase" / ".temp" / "pre_1h1e_all_exercises_backup.json"
    if backup_path.exists():
        raw = json.loads(backup_path.read_text(encoding="utf-8-sig"))
        rows = raw.get("rows", raw) if isinstance(raw, dict) else raw
        for row in rows:
            rid = row.get("id")
            if rid in names:
                names[rid] = row["name"]
                aliases[rid] = list(row.get("aliases") or [])

    for c in changes:
        if c["status"] == "cleaned" and c["id"] in names:
            old_name = names[c["id"]]
            new_name = c["after_name"]
            names[c["id"]] = new_name
            # Match exact Phase 1H.1E SQL array_append semantics so recovery preserves every pre-1H.1F alias verbatim
            if old_name not in aliases[c["id"]] and old_name.lower() != new_name.lower():
                aliases[c["id"]].append(old_name)
    return names, aliases


def run_collision_resolution() -> dict[str, Any]:
    tax = load_taxonomy()
    ready = json.loads((PROCESSED_DIR / "import_ready_exercises.json").read_text(encoding="utf-8"))
    by_id = {e["id"]: e for e in ready}
    changes = list(csv.DictReader((REPORTS_DIR / "exercise_name_changes.csv").open(encoding="utf-8")))
    post_dupes = list(csv.DictReader((REPORTS_DIR / "post_normalization_duplicates.csv").open(encoding="utf-8")))

    initial_names, initial_aliases = _load_live_state_after_1h1e(ready, changes)

    # Map effective post-1H.1E name -> record
    effective_by_name: dict[str, dict[str, Any]] = {}
    for e in ready:
        effective_by_name.setdefault(initial_names[e["id"]].lower(), e)

    collisions = [c for c in changes if c["status"] == "collision_with_existing_keep_for_dedupe"]
    pair_specs: list[tuple[str, str, str, str]] = []
    for c in collisions:
        dup_ex = by_id.get(c["id"])
        can_ex = effective_by_name.get(c["after_name"].lower())
        if dup_ex and can_ex:
            pair_specs.append((can_ex["id"], dup_ex["id"], c["after_name"], "collision_107"))
    for p in post_dupes:
        if p["canonical_id"] in by_id and p["duplicate_id"] in by_id:
            pair_specs.append((p["canonical_id"], p["duplicate_id"], p["duplicate_proposed_name"], "post_norm_11"))

    result = resolve_collision_pairs(
        ready,
        pair_specs,
        tax,
        initial_names=initial_names,
        initial_aliases=initial_aliases,
    )
    resolutions = result["resolutions"]
    archived_ids = result["archived_ids"]
    counts = Counter(r["decision"] for r in resolutions)
    origin_counts = Counter(r["origin"] for r in resolutions)

    # Write CSV report
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    with (REPORTS_DIR / "collision_resolutions.csv").open("w", encoding="utf-8", newline="") as fh:
        fields = [
            "origin",
            "canonical_id",
            "canonical_name",
            "canonical_source",
            "duplicate_id",
            "duplicate_name",
            "duplicate_proposed_name",
            "duplicate_source",
            "biomechanically_compatible",
            "reason",
            "decision",
        ]
        w = csv.DictWriter(fh, fieldnames=fields)
        w.writeheader()
        w.writerows(resolutions)

    def _table(items: list[dict[str, Any]], cols: list[str], limit: int = 20) -> str:
        return "\n".join(
            "| " + " | ".join(f"`{r[c]}`" for c in cols) + " |"
            for r in items[:limit]
        )

    archives = [r for r in resolutions if r["decision"] == "soft_archive_duplicate"]
    preserves = [r for r in resolutions if r["decision"] == "preserve_distinct_variation"]
    reviews = [r for r in resolutions if r["decision"] == "manual_review"]

    dirty_sample = "\n".join(
        f"- `{item['id']}`: `{item['name']}` ({item['source']})"
        for item in result["remaining_dirty_active"][:20]
    ) or "- None"

    (REPORTS_DIR / "collision_resolution_report.md").write_text(
        f"""# Catalog Collision Resolution Report — Phase 1H.1F (Hardened)

**Status:** Prepared and verified locally. **NOT applied to hosted Supabase yet.**

## Summary Counts
- Total catalog records preserved: **{result['total_count']}** (zero deletions)
- Projected active exercises: **{result['active_count']}**
- Collision-deferred renames evaluated: **{origin_counts.get('collision_107', 0)}** (of {len(collisions)} audited)
- Post-normalization duplicate pairs evaluated: **{origin_counts.get('post_norm_11', 0)}** (of {len(post_dupes)} audited)
- Total unique pairs evaluated: **{len(resolutions)}**
- **`soft_archive_duplicate`:** **{counts.get('soft_archive_duplicate', 0)}**
- **`preserve_distinct_variation`:** **{counts.get('preserve_distinct_variation', 0)}**
- **`manual_review`:** **{counts.get('manual_review', 0)}**
- Canonical display names cleaned (IDs kept immutable): **{len(result['canonical_name_cleanups'])}**
- Original Synaris IDs archived: **0** (54 / 54 preserved as canonical)
- Remaining irrelevant numerical/program prefixes among active exercises: **{len(result['remaining_dirty_active'])}**

## Sample Confirmed Soft-Archival Merges (first 20)
| Duplicate ID | Duplicate Name | Canonical ID | Canonical Name | Reason |
|---|---|---|---|---|
{_table(archives, ['duplicate_id', 'duplicate_name', 'canonical_id', 'canonical_name', 'reason'])}

## Preserved Distinct Variations ({len(preserves)})
| Duplicate ID | Duplicate Name | Canonical ID | Canonical Name | Reason |
|---|---|---|---|---|
{_table(preserves, ['duplicate_id', 'duplicate_name', 'canonical_id', 'canonical_name', 'reason'], limit=50)}

## Manual Review Cases ({len(reviews)})
| Duplicate ID | Duplicate Name | Canonical ID | Canonical Name | Reason |
|---|---|---|---|---|
{_table(reviews, ['duplicate_id', 'duplicate_name', 'canonical_id', 'canonical_name', 'reason'], limit=50)}

## Remaining Irrelevant Prefixes Among Active Exercises ({len(result['remaining_dirty_active'])})
{dirty_sample}

## Safety Guarantees
- **Zero rows deleted:** confirmed duplicates are soft-archived via `archived = true` so workout history, favorites, and schedules retain valid foreign keys.
- **No cycles or archived canonical targets:** verified programmatically.
- **Case-insensitive deduplicated aliases:** original prefixed names are preserved on canonical records for searchability without duplicates.
- **Full-field recovery:** recovery SQL restores `name`, `aliases`, and `archived` for every touched row. Database `updated_at` and `revision` triggers advance as expected on update/recovery.
""",
        encoding="utf-8",
    )

    # Generate transactional, idempotent update + full-field recovery SQL
    update_lines = [
        "-- Generated by: python -m scripts.exercise_etl.collision_resolution",
        "-- Phase 1H.1F (Hardened): Clean canonical display names, merge deduplicated aliases,",
        "-- and soft-archive confirmed duplicates. ZERO deletions; preserves ALL IDs and 54 Synaris originals.",
        "-- Note: public.exercises triggers advance updated_at and revision on modified rows.",
        "begin;",
    ]
    recovery_lines = [
        "-- Generated by: python -m scripts.exercise_etl.collision_resolution",
        "-- Phase 1H.1F (Hardened): Full-field recovery restoring name, aliases, and archived flag.",
        "-- Note: public.exercises triggers advance updated_at and revision when rows are restored.",
        "begin;",
    ]

    # Update order: soft-archive duplicates FIRST so unique active-name index
    # (exercise_catalog_name) never collides when cleaning canonical display names.
    for dup_id in archived_ids:
        update_lines.append(
            f"update public.exercises set archived = true "
            f"where id = {_sql_str(dup_id)} and owner_id is null "
            f"and source <> 'Synaris originals v1' and not archived;"
        )

    for cid in result["modified_canonical_ids"]:
        new_name = result["proj_name"][cid]
        old_name = result["orig_name"][cid]
        new_aliases = result["proj_aliases"][cid]
        old_aliases = result["orig_aliases"][cid]
        update_lines.append(
            f"update public.exercises set name = {_sql_str(new_name)}, aliases = {_sql_text_array(new_aliases)} "
            f"where id = {_sql_str(cid)} and owner_id is null "
            f"and (name is distinct from {_sql_str(new_name)} or aliases is distinct from {_sql_text_array(new_aliases)});"
        )
        # Recovery order: restore canonical names & aliases FIRST before unarchiving duplicates.
        recovery_lines.append(
            f"update public.exercises set name = {_sql_str(old_name)}, aliases = {_sql_text_array(old_aliases)} "
            f"where id = {_sql_str(cid)} and owner_id is null "
            f"and (name is distinct from {_sql_str(old_name)} or aliases is distinct from {_sql_text_array(old_aliases)});"
        )

    for dup_id in archived_ids:
        recovery_lines.append(
            f"update public.exercises set archived = false "
            f"where id = {_sql_str(dup_id)} and owner_id is null "
            f"and source <> 'Synaris originals v1' and archived;"
        )

    update_lines.append("commit;\n")
    recovery_lines.append("commit;\n")

    UPDATE_SQL_OUT.parent.mkdir(parents=True, exist_ok=True)
    UPDATE_SQL_OUT.write_text("\n".join(update_lines), encoding="utf-8")
    RECOVERY_SQL_OUT.write_text("\n".join(recovery_lines), encoding="utf-8")

    summary = {
        "total_count": result["total_count"],
        "active_count": result["active_count"],
        "total_pairs": len(resolutions),
        "soft_archive_duplicate": counts.get("soft_archive_duplicate", 0),
        "preserve_distinct_variation": counts.get("preserve_distinct_variation", 0),
        "manual_review": counts.get("manual_review", 0),
        "canonical_name_cleanups": len(result["canonical_name_cleanups"]),
        "modified_canonical_ids": len(result["modified_canonical_ids"]),
        "archived_ids": len(archived_ids),
        "remaining_dirty_active": len(result["remaining_dirty_active"]),
    }
    print(json.dumps(summary, indent=2))
    return summary


if __name__ == "__main__":
    run_collision_resolution()
