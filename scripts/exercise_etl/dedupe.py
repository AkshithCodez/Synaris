from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass, field
from rapidfuzz import fuzz

from .config import FUZZY_HIGH_THRESHOLD, FUZZY_REVIEW_THRESHOLD
from .normalize import extract_equipment_signature, extract_variation_traits, normalize_name
from .schema import RawExerciseRecord
from .taxonomy import Taxonomy


@dataclass
class DuplicateCandidate:
    left_key: str
    right_key: str
    left_name: str
    right_name: str
    stage: str  # exact | alias | fuzzy
    score: float
    classification: str  # confirmed_duplicate | probable_duplicate | distinct_variation | conflicting_metadata
    reason: str


@dataclass
class ClusterResult:
    clusters: list[list[RawExerciseRecord]] = field(default_factory=list)
    candidates: list[DuplicateCandidate] = field(default_factory=list)
    stats: dict[str, int] = field(default_factory=dict)


def _record_key(rec: RawExerciseRecord) -> str:
    return f"{rec.dataset}:{rec.source_id}"


def _build_alias_lookup(tax: Taxonomy) -> dict[str, int]:
    lookup: dict[str, int] = {}
    for gid, group in enumerate(tax.alias_groups):
        for term in group:
            lookup[normalize_name(term, tax.abbreviations)] = gid
    return lookup


def are_biomechanically_compatible(
    a: RawExerciseRecord, b: RawExerciseRecord
) -> tuple[bool, str]:
    """Conservative biomechanical guard preventing bad merges of distinct variations."""
    ta = extract_variation_traits(a.normalized_name)
    tb = extract_variation_traits(b.normalized_name)

    for attr in ("bench_angle", "position", "grip", "stance", "variant_subtype", "laterality"):
        va, vb = ta[attr], tb[attr]
        if va and vb and va != vb:
            return False, f"different_{attr}:{va}_vs_{vb}"
        # Do not merge incline/decline/front/back/romanian/assisted/weighted with unmarked base names
        if attr in ("bench_angle", "variant_subtype", "grip", "stance", "position", "laterality") and (va != vb):
            distinct_markers = {
                "incline", "decline", "assisted", "weighted", "romanian", "stiff_leg",
                "front_squat", "back_squat", "goblet", "hammer", "preacher", "concentration",
                "sumo", "split", "seated", "standing", "wide", "close", "neutral", "underhand",
                "reverse", "drag", "waiter", "muscle_up", "l_pull_up", "chair", "inner",
                "skull", "v2", "curl_squat_combo", "one", "alternating",
            }
            if va in distinct_markers or vb in distinct_markers:
                return False, f"distinct_{attr}:{va}_vs_{vb}"

    ea = extract_equipment_signature(a.equipment, a.normalized_name)
    eb = extract_equipment_signature(b.equipment, b.normalized_name)
    load_gear = {"bar", "db", "kb", "smith", "cable", "band", "bw", "assist", "stack", "plate"}
    la = ea & load_gear
    lb = eb & load_gear
    if la and lb and la != lb:
        return False, f"different_equipment:{sorted(la)}_vs_{sorted(lb)}"

    return True, "compatible"


def detect_and_cluster(
    records: list[RawExerciseRecord], tax: Taxonomy
) -> ClusterResult:
    """Multi-stage duplicate detection (exact, alias, RapidFuzz fuzzy) with anti-transitive clustering."""
    alias_lookup = _build_alias_lookup(tax)
    candidates: list[DuplicateCandidate] = []
    exact_dupes = 0
    alias_dupes = 0
    fuzzy_candidates = 0
    distinct_variations = 0

    # Priority order: Synaris originals first, then dataset_2 (MIT), then dataset_1 (review)
    rank = {"synaris": 0, "dataset_2": 1, "dataset_1": 2}
    ordered = sorted(records, key=lambda r: (rank[r.dataset], r.normalized_name, r.source_id))

    # Each cluster is a list of compatible records; anti-transitive check verifies against ALL members
    clusters: list[list[RawExerciseRecord]] = []
    by_norm: dict[str, list[int]] = defaultdict(list)
    by_alias_group: dict[int, list[int]] = defaultdict(list)
    by_primary_bucket: dict[tuple[str, ...], list[int]] = defaultdict(list)

    def _alias_keys(rec: RawExerciseRecord) -> set[str]:
        keys = {rec.normalized_name}
        for al in rec.aliases:
            nk = normalize_name(al, tax.abbreviations)
            if nk:
                keys.add(nk)
        return keys

    def _can_join_cluster(rec: RawExerciseRecord, cluster: list[RawExerciseRecord]) -> tuple[bool, str]:
        for member in cluster:
            ok, reason = are_biomechanically_compatible(rec, member)
            if not ok:
                return False, reason
        return True, "compatible"

    for rec in ordered:
        r_aliases = _alias_keys(rec)
        r_alias_gids = {alias_lookup[k] for k in r_aliases if k in alias_lookup}
        merged_cluster_idx: int | None = None

        # Stage A: Exact normalized name match
        if rec.normalized_name in by_norm:
            for c_idx in by_norm[rec.normalized_name]:
                lead = clusters[c_idx][0]
                ok, reason = _can_join_cluster(rec, clusters[c_idx])
                if ok:
                    exact_dupes += 1
                    candidates.append(
                        DuplicateCandidate(
                            _record_key(lead),
                            _record_key(rec),
                            lead.original_name,
                            rec.original_name,
                            "exact",
                            100.0,
                            "confirmed_duplicate",
                            "exact_normalized_name",
                        )
                    )
                    merged_cluster_idx = c_idx
                    break
                else:
                    distinct_variations += 1
                    candidates.append(
                        DuplicateCandidate(
                            _record_key(lead),
                            _record_key(rec),
                            lead.original_name,
                            rec.original_name,
                            "exact",
                            100.0,
                            "conflicting_metadata",
                            reason,
                        )
                    )

        # Stage B: Explicit alias group or Synaris alias match
        if merged_cluster_idx is None:
            alias_candidates: set[int] = set()
            for gid in r_alias_gids:
                alias_candidates.update(by_alias_group.get(gid, []))
            for ak in r_aliases:
                alias_candidates.update(by_norm.get(ak, []))
            for c_idx in sorted(alias_candidates):
                lead = clusters[c_idx][0]
                ok, reason = _can_join_cluster(rec, clusters[c_idx])
                if ok:
                    alias_dupes += 1
                    candidates.append(
                        DuplicateCandidate(
                            _record_key(lead),
                            _record_key(rec),
                            lead.original_name,
                            rec.original_name,
                            "alias",
                            98.0,
                            "confirmed_duplicate",
                            "alias_group_match",
                        )
                    )
                    merged_cluster_idx = c_idx
                    break
                else:
                    distinct_variations += 1
                    candidates.append(
                        DuplicateCandidate(
                            _record_key(lead),
                            _record_key(rec),
                            lead.original_name,
                            rec.original_name,
                            "alias",
                            95.0,
                            "distinct_variation",
                            reason,
                        )
                    )

        # Stage C: Fuzzy candidate detection (RapidFuzz) — NEVER auto-merges without biomechanical guard
        if merged_cluster_idx is None and rec.normalized_name:
            bucket_key = tuple(sorted(rec.primary_muscles[:1])) or ("unknown",)
            for c_idx in by_primary_bucket.get(bucket_key, []):
                lead = clusters[c_idx][0]
                if not lead.normalized_name:
                    continue
                score = fuzz.token_sort_ratio(rec.normalized_name, lead.normalized_name)
                if score < FUZZY_REVIEW_THRESHOLD:
                    continue
                fuzzy_candidates += 1
                ok, reason = _can_join_cluster(rec, clusters[c_idx])
                if not ok:
                    distinct_variations += 1
                    candidates.append(
                        DuplicateCandidate(
                            _record_key(lead),
                            _record_key(rec),
                            lead.original_name,
                            rec.original_name,
                            "fuzzy",
                            round(score, 2),
                            "distinct_variation",
                            reason,
                        )
                    )
                elif score == 100.0 and sorted(rec.normalized_name.split()) == sorted(lead.normalized_name.split()):
                    # Deterministic exact word-set equivalence (e.g. "Cable kneeling crunch" == "Kneeling cable crunch")
                    # with full biomechanical compatibility check already passed.
                    alias_dupes += 1
                    merged_cluster_idx = c_idx
                    candidates.append(
                        DuplicateCandidate(
                            _record_key(lead),
                            _record_key(rec),
                            lead.original_name,
                            rec.original_name,
                            "alias",
                            100.0,
                            "confirmed_duplicate",
                            "exact_token_set_match",
                        )
                    )
                    break
                elif score >= FUZZY_HIGH_THRESHOLD and lead.dataset == "synaris" and rec.dataset == "dataset_2":
                    # Only auto-merge very high similarity compatible MIT record onto existing Synaris anchor
                    candidates.append(
                        DuplicateCandidate(
                            _record_key(lead),
                            _record_key(rec),
                            lead.original_name,
                            rec.original_name,
                            "fuzzy",
                            round(score, 2),
                            "probable_duplicate",
                            "high_similarity_review_recommended",
                        )
                    )
                else:
                    candidates.append(
                        DuplicateCandidate(
                            _record_key(lead),
                            _record_key(rec),
                            lead.original_name,
                            rec.original_name,
                            "fuzzy",
                            round(score, 2),
                            "probable_duplicate",
                            "fuzzy_name_match_requires_review",
                        )
                    )

        if merged_cluster_idx is not None:
            clusters[merged_cluster_idx].append(rec)
            target_idx = merged_cluster_idx
        else:
            target_idx = len(clusters)
            clusters.append([rec])
            bucket_key = tuple(sorted(rec.primary_muscles[:1])) or ("unknown",)
            by_primary_bucket[bucket_key].append(target_idx)

        for ak in r_aliases:
            if ak and target_idx not in by_norm[ak]:
                by_norm[ak].append(target_idx)
        for gid in r_alias_gids:
            if target_idx not in by_alias_group[gid]:
                by_alias_group[gid].append(target_idx)

    return ClusterResult(
        clusters=clusters,
        candidates=candidates,
        stats={
            "input_records": len(records),
            "clusters": len(clusters),
            "exact_duplicates": exact_dupes,
            "alias_duplicates": alias_dupes,
            "fuzzy_candidates": fuzzy_candidates,
            "distinct_variations_flagged": distinct_variations,
            "confirmed_merges": exact_dupes + alias_dupes,
        },
    )
