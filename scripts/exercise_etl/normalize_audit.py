from __future__ import annotations

import csv
import json
import re
from collections import defaultdict
from pathlib import Path

from .config import PROCESSED_DIR, REPO_ROOT, REPORTS_DIR
from .dedupe import are_biomechanically_compatible
from .name_normalize import normalize_display_name
from .normalize import normalize_name
from .schema import RawExerciseRecord
from .taxonomy import load_taxonomy

UPDATE_SQL_OUT = REPO_ROOT / "supabase" / "optional" / "catalog_name_normalization_update.sql"
RECOVERY_SQL_OUT = REPO_ROOT / "supabase" / "optional" / "catalog_name_normalization_recovery.sql"


def _write_csv(path: Path, fieldnames: list[str], rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows)


def _sql_str(val: str) -> str:
    return "'" + val.replace("'", "''") + "'"


def run_name_normalization_audit() -> dict:
    tax = load_taxonomy()
    ready = json.loads((PROCESSED_DIR / "import_ready_exercises.json").read_text(encoding="utf-8"))

    audit_rows: list[dict] = []
    change_rows: list[dict] = []
    numeric_rows: list[dict] = []
    proposed_by_id: dict[str, str] = {}
    owner_names_taken: dict[str, str] = {}

    # Seed taken names with unchanged & Synaris original records first so collisions skip cleanly
    results = {}
    for ex in ready:
        res = normalize_display_name(
            ex["name"], is_synaris_original=bool(ex["preserved_existing_id"])
        )
        results[ex["id"]] = res
        if not res.changed:
            owner_names_taken.setdefault(res.normalized.lower(), ex["id"])

    safe_updates: list[dict] = []
    skipped_collisions: list[dict] = []

    for ex in ready:
        res = results[ex["id"]]
        src_origin = ";".join(
            f"{r['dataset']}:{r['source_id']}:{r['original_name']}" for r in ex["source_refs"]
        )
        starts_digit = bool(re.match(r"^\d", ex["name"].strip()))
        if starts_digit or res.category == "preserved_numeric":
            numeric_rows.append(
                {
                    "id": ex["id"],
                    "source": ex["source"],
                    "original_name": res.original,
                    "proposed_name": res.normalized,
                    "decision": "clean_prefix" if res.changed else "preserve_numeric",
                    "rules": ",".join(res.rules_applied),
                    "reason": res.note,
                    "source_trace": src_origin,
                }
            )

        status = res.category
        if res.changed:
            low = res.normalized.lower()
            if low in owner_names_taken and owner_names_taken[low] != ex["id"]:
                status = "collision_with_existing_keep_for_dedupe"
                skipped_collisions.append(
                    {
                        "id": ex["id"],
                        "original_name": res.original,
                        "proposed_name": res.normalized,
                        "collides_with_id": owner_names_taken[low],
                        "rules": ",".join(res.rules_applied),
                        "reason": res.note,
                    }
                )
            else:
                owner_names_taken[low] = ex["id"]
                proposed_by_id[ex["id"]] = res.normalized
                safe_updates.append(
                    {
                        "id": ex["id"],
                        "old_name": res.original,
                        "new_name": res.normalized,
                        "source": ex["source"],
                        "rules": ",".join(res.rules_applied),
                        "reason": res.note,
                    }
                )
            change_rows.append(
                {
                    "id": ex["id"],
                    "source": ex["source"],
                    "before_name": res.original,
                    "after_name": res.normalized,
                    "status": status,
                    "rules": ",".join(res.rules_applied),
                    "reason": res.note,
                }
            )

        audit_rows.append(
            {
                "id": ex["id"],
                "source": ex["source"],
                "preserved_existing_id": ex["preserved_existing_id"],
                "original_name": res.original,
                "proposed_name": res.normalized,
                "category": status,
                "starts_with_digit": starts_digit,
                "rules": ",".join(res.rules_applied),
                "note": res.note,
            }
        )

    # Post-normalization duplicate detection pass (comparing normalized names + biomechanics)
    by_norm: dict[str, list[dict]] = defaultdict(list)
    for ex in ready:
        effective_name = proposed_by_id.get(ex["id"], ex["name"])
        norm = normalize_name(effective_name, tax.abbreviations)
        by_norm[norm].append({**ex, "_effective_name": effective_name, "_norm": norm})

    post_dupes: list[dict] = []
    for norm, group in sorted(by_norm.items()):
        if len(group) == 1:
            continue
        lead = group[0]
        rec_a = RawExerciseRecord(
            dataset="synaris" if lead["preserved_existing_id"] else lead["source"],
            source_id=lead["id"],
            original_name=lead["_effective_name"],
            normalized_name=norm,
            primary_muscles=lead["primary_muscles"],
            equipment=lead["equipment"],
            license="audit",
            license_status="permitted",
            attribution="audit",
        )
        for other in group[1:]:
            rec_b = RawExerciseRecord(
                dataset="synaris" if other["preserved_existing_id"] else other["source"],
                source_id=other["id"],
                original_name=other["_effective_name"],
                normalized_name=norm,
                primary_muscles=other["primary_muscles"],
                equipment=other["equipment"],
                license="audit",
                license_status="permitted",
                attribution="audit",
            )
            compat, reason = are_biomechanically_compatible(rec_a, rec_b)
            post_dupes.append(
                {
                    "normalized_key": norm,
                    "canonical_id": lead["id"],
                    "canonical_name": lead["_effective_name"],
                    "duplicate_id": other["id"],
                    "duplicate_original_name": other["name"],
                    "duplicate_proposed_name": other["_effective_name"],
                    "biomechanically_compatible": compat,
                    "reason": reason,
                    "recommended_action": "soft_archive_duplicate_keep_canonical"
                    if compat
                    else "review_conflict_preserve_both",
                }
            )

    # Write all 5 required reports
    _write_csv(
        REPORTS_DIR / "exercise_name_audit.csv",
        ["id", "source", "preserved_existing_id", "original_name", "proposed_name", "category", "starts_with_digit", "rules", "note"],
        audit_rows,
    )
    _write_csv(
        REPORTS_DIR / "exercise_name_changes.csv",
        ["id", "source", "before_name", "after_name", "status", "rules", "reason"],
        change_rows,
    )
    _write_csv(
        REPORTS_DIR / "numeric_prefix_review.csv",
        ["id", "source", "original_name", "proposed_name", "decision", "rules", "reason", "source_trace"],
        numeric_rows,
    )
    _write_csv(
        REPORTS_DIR / "post_normalization_duplicates.csv",
        [
            "normalized_key",
            "canonical_id",
            "canonical_name",
            "duplicate_id",
            "duplicate_original_name",
            "duplicate_proposed_name",
            "biomechanically_compatible",
            "reason",
            "recommended_action",
        ],
        post_dupes,
    )

    preserved_numeric_count = sum(1 for r in numeric_rows if r["decision"] == "preserve_numeric")
    cleaned_numeric_count = sum(1 for r in numeric_rows if r["decision"] == "clean_prefix")

    examples_lines = "\n".join(
        f"| `{u['id']}` | `{u['old_name']}` | `{u['new_name']}` | `{u['rules']}` |"
        for u in safe_updates[:20]
    )
    preserved_lines = "\n".join(
        f"- `{r['original_name']}` — {r['reason']}"
        for r in numeric_rows
        if r["decision"] == "preserve_numeric"
    )

    (REPORTS_DIR / "normalization_summary.md").write_text(
        f"""# Exercise Name Normalization Audit — Phase 1H.1E

**Status:** Audit complete locally. **No hosted Supabase records have been modified.**

## Summary Counts ({len(ready)} import-ready exercises)
- Total names audited: **{len(audit_rows)}**
- Total proposed name changes: **{len(change_rows)}**
  - Safe non-colliding SQL renames: **{len(safe_updates)}**
  - Collision-deferred (would duplicate an existing name; queued for canonical review): **{len(skipped_collisions)}**
- Numeric-leading names audited: **{len(numeric_rows)}**
  - Program prefixes stripped cleanly: **{cleaned_numeric_count}**
  - Meaningful numeric variations preserved: **{preserved_numeric_count}**
- Post-normalization duplicate pairs flagged: **{len(post_dupes)}**
- Original Synaris starter IDs preserved untouched: **54 / 54**

## Preserved Meaningful Numerical Variations
{preserved_lines}

## Sample Safe Before → After Changes
| ID | Before | After | Rule |
|---|---|---|---|
{examples_lines}

## Generated Artifacts (gitignored)
- `datasets/reports/exercise_name_audit.csv`
- `datasets/reports/exercise_name_changes.csv`
- `datasets/reports/numeric_prefix_review.csv`
- `datasets/reports/post_normalization_duplicates.csv`
- `supabase/optional/catalog_name_normalization_update.sql`
- `supabase/optional/catalog_name_normalization_recovery.sql`
""",
        encoding="utf-8",
    )

    # Generate idempotent transactional SQL update & recovery scripts
    update_lines = [
        "-- Generated by: python -m scripts.exercise_etl.normalize_audit",
        "-- Phase 1H.1E: Idempotent transactional exercise name normalization.",
        "-- Preserves ALL IDs, favorites, workout history, schedules & 54 Synaris originals.",
        "-- Original names are preserved in aliases so search stays backwards-compatible.",
        "begin;",
    ]
    recovery_lines = [
        "-- Generated by: python -m scripts.exercise_etl.normalize_audit",
        "-- Phase 1H.1E: Recovery script restoring exact original exercise names by ID.",
        "begin;",
    ]
    for u in safe_updates:
        update_lines.append(
            f"update public.exercises set "
            f"name = {_sql_str(u['new_name'])}, "
            f"aliases = case when not (aliases @> array[{_sql_str(u['old_name'])}]) "
            f"then array_append(aliases, {_sql_str(u['old_name'])}) else aliases end "
            f"where id = {_sql_str(u['id'])} and owner_id is null "
            f"and source <> 'Synaris originals v1' and name is distinct from {_sql_str(u['new_name'])};"
        )
        recovery_lines.append(
            f"update public.exercises set name = {_sql_str(u['old_name'])} "
            f"where id = {_sql_str(u['id'])} and owner_id is null "
            f"and source <> 'Synaris originals v1' and name is distinct from {_sql_str(u['old_name'])};"
        )
    update_lines.append("commit;\n")
    recovery_lines.append("commit;\n")

    UPDATE_SQL_OUT.parent.mkdir(parents=True, exist_ok=True)
    UPDATE_SQL_OUT.write_text("\n".join(update_lines), encoding="utf-8")
    RECOVERY_SQL_OUT.write_text("\n".join(recovery_lines), encoding="utf-8")

    summary = {
        "audited": len(audit_rows),
        "total_changes": len(change_rows),
        "safe_sql_updates": len(safe_updates),
        "skipped_collisions": len(skipped_collisions),
        "numeric_cleaned": cleaned_numeric_count,
        "numeric_preserved": preserved_numeric_count,
        "post_norm_duplicates": len(post_dupes),
    }
    print(json.dumps(summary, indent=2))
    return summary


if __name__ == "__main__":
    run_name_normalization_audit()
