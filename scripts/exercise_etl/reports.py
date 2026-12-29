from __future__ import annotations

import csv
import json
from collections import Counter
from pathlib import Path

from .config import MAPPINGS_DIR, PROCESSED_DIR, REPORTS_DIR
from .dedupe import ClusterResult
from .schema import CanonicalExercise


def _write_csv(path: Path, fieldnames: list[str], rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def _write_json(path: Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def write_all_outputs(
    exercises: list[CanonicalExercise],
    cluster_result: ClusterResult,
    extract_stats: dict[str, dict[str, int]],
    source_counts: dict[str, int],
) -> dict[str, int]:
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    MAPPINGS_DIR.mkdir(parents=True, exist_ok=True)

    import_ready = [e for e in exercises if e.review_bucket == "import_ready"]
    review_required = [
        e
        for e in exercises
        if e.review_bucket
        in {"requires_metadata_review", "requires_duplicate_review", "requires_licensing_review"}
    ]
    rejected = [e for e in exercises if e.review_bucket == "rejected"]

    # Processed JSON/CSV
    _write_json(PROCESSED_DIR / "master_exercises.json", [e.model_dump() for e in exercises])
    _write_json(
        PROCESSED_DIR / "import_ready_exercises.json", [e.model_dump() for e in import_ready]
    )
    _write_json(
        PROCESSED_DIR / "review_required_exercises.json", [e.model_dump() for e in review_required]
    )

    csv_fields = [
        "id",
        "slug",
        "name",
        "primary_muscles",
        "secondary_muscles",
        "equipment",
        "category",
        "pattern",
        "difficulty",
        "mechanics",
        "laterality",
        "movement_family",
        "source",
        "license_status",
        "review_bucket",
        "preserved_existing_id",
        "aliases",
        "missing_fields",
        "conflicts",
    ]
    _write_csv(
        PROCESSED_DIR / "master_exercises.csv",
        csv_fields,
        [
            {
                "id": e.id,
                "slug": e.slug,
                "name": e.name,
                "primary_muscles": ",".join(e.primary_muscles),
                "secondary_muscles": ",".join(e.secondary_muscles),
                "equipment": ",".join(e.equipment),
                "category": e.category or "",
                "pattern": e.pattern or "",
                "difficulty": e.difficulty or "",
                "mechanics": e.mechanics or "",
                "laterality": e.laterality or "",
                "movement_family": e.animation.movement_family,
                "source": e.source,
                "license_status": e.license_status,
                "review_bucket": e.review_bucket,
                "preserved_existing_id": e.preserved_existing_id,
                "aliases": "|".join(e.aliases),
                "missing_fields": ",".join(e.missing_fields),
                "conflicts": "|".join(e.conflicts),
            }
            for e in exercises
        ],
    )
    _write_csv(
        PROCESSED_DIR / "rejected_exercises.csv",
        ["id", "name", "source", "license_status", "review_bucket", "validation_errors"],
        [
            {
                "id": e.id,
                "name": e.name,
                "source": e.source,
                "license_status": e.license_status,
                "review_bucket": e.review_bucket,
                "validation_errors": ";".join(e.validation_errors),
            }
            for e in rejected
        ],
    )

    # Animation mapping (only permitted/import-ready records, no fabricated URLs)
    _write_json(
        MAPPINGS_DIR / "animation_mapping.json",
        {
            "version": "1.0.0",
            "character_standard": "single_male_humanoid_rig",
            "engine": "blender_to_threejs",
            "total_import_ready": len(import_ready),
            "entries": {e.id: e.animation.model_dump() for e in import_ready},
        },
    )

    # Reports
    _write_csv(
        REPORTS_DIR / "duplicate_report.csv",
        ["left_key", "right_key", "left_name", "right_name", "stage", "score", "classification", "reason"],
        [c.__dict__ for c in cluster_result.candidates],
    )
    # Prioritized manual review list for unresolved candidates touching Synaris originals or import-ready pairs
    ready_source_keys = {
        f"{r.dataset}:{r.source_id}" for e in import_ready for r in e.source_refs
    }
    prioritized_dupes = sorted(
        [
            c
            for c in cluster_result.candidates
            if c.classification in {"probable_duplicate", "conflicting_metadata"}
            and (c.left_key in ready_source_keys or c.right_key in ready_source_keys)
        ],
        key=lambda c: (
            not (c.left_key.startswith("synaris:") or c.right_key.startswith("synaris:")),
            -c.score,
            c.left_name,
        ),
    )
    _write_csv(
        REPORTS_DIR / "import_ready_duplicate_review.csv",
        [
            "priority",
            "left_key",
            "right_key",
            "left_name",
            "right_name",
            "stage",
            "score",
            "classification",
            "reason",
        ],
        [
            {
                "priority": "P1_synaris"
                if (c.left_key.startswith("synaris:") or c.right_key.startswith("synaris:"))
                else "P2_import_ready",
                **c.__dict__,
            }
            for c in prioritized_dupes
        ],
    )
    _write_csv(
        REPORTS_DIR / "merge_report.csv",
        ["id", "name", "preserved_existing_id", "source_count", "sources", "merge_notes"],
        [
            {
                "id": e.id,
                "name": e.name,
                "preserved_existing_id": e.preserved_existing_id,
                "source_count": len(e.source_refs),
                "sources": ";".join(f"{r.dataset}:{r.source_id}" for r in e.source_refs),
                "merge_notes": ";".join(e.merge_notes),
            }
            for e in exercises
            if len(e.source_refs) > 1
        ],
    )
    _write_csv(
        REPORTS_DIR / "conflict_report.csv",
        ["id", "name", "review_bucket", "conflicts"],
        [
            {
                "id": e.id,
                "name": e.name,
                "review_bucket": e.review_bucket,
                "conflicts": " | ".join(e.conflicts),
            }
            for e in exercises
            if e.conflicts
        ],
    )
    _write_csv(
        REPORTS_DIR / "missing_fields_report.csv",
        ["id", "name", "source", "review_bucket", "missing_fields"],
        [
            {
                "id": e.id,
                "name": e.name,
                "source": e.source,
                "review_bucket": e.review_bucket,
                "missing_fields": ",".join(e.missing_fields),
            }
            for e in exercises
            if e.missing_fields
        ],
    )
    _write_csv(
        REPORTS_DIR / "existing_exercise_mapping.csv",
        ["synaris_id", "name", "matched_sources", "alias_count", "review_bucket"],
        [
            {
                "synaris_id": e.id,
                "name": e.name,
                "matched_sources": ";".join(f"{r.dataset}:{r.source_id}" for r in e.source_refs),
                "alias_count": len(e.aliases),
                "review_bucket": e.review_bucket,
            }
            for e in exercises
            if e.preserved_existing_id
        ],
    )

    bucket_counts = Counter(e.review_bucket for e in exercises)
    family_counts = Counter(e.animation.movement_family for e in import_ready)
    cat_counts = Counter(e.category or "unknown" for e in import_ready)
    diff_counts = Counter(e.difficulty or "unknown" for e in import_ready)
    primary_counts = Counter(m for e in import_ready for m in e.primary_muscles)
    equip_counts = Counter(g for e in import_ready for g in e.equipment)
    lang_counts = Counter(lang for e in import_ready for lang in e.translations.keys())
    with_steps = sum(1 for e in import_ready if e.steps)
    with_secondary = sum(1 for e in import_ready if e.secondary_muscles)
    preserved_count = sum(1 for e in exercises if e.preserved_existing_id)
    preserved_ready = sum(1 for e in import_ready if e.preserved_existing_id)
    new_mit = sum(1 for e in import_ready if not e.preserved_existing_id and e.source == "dataset_2")
    new_cc0 = sum(1 for e in import_ready if not e.preserved_existing_id and e.source == "dataset_1")
    new_ready = len(import_ready) - preserved_ready

    (REPORTS_DIR / "dataset_audit.md").write_text(
        f"""# Dataset Audit Report — Phase 1H.1

## Source Counts (Actual Verified)
- **Synaris originals (`catalog/exercises.psv`):** {source_counts.get('synaris', 0)} exercises
- **`dataset_1.zip` (`megaGymDataset.csv`):** {source_counts.get('dataset_1', 0)} rows (extracted files: {extract_stats['dataset_1']['extracted_files']}, skipped media: {extract_stats['dataset_1']['skipped_media']})
- **`dataset_2.zip` (`hasaneyldrm/exercises-dataset`):** {source_counts.get('dataset_2', 0)} rows (extracted metadata files: {extract_stats['dataset_2']['extracted_files']}, **skipped third-party Gym visual media: {extract_stats['dataset_2']['skipped_media']}**)
- **Total input records:** {sum(source_counts.values())}

## Archive Safety
- Original ZIP archives preserved untouched.
- Path traversal and size-bound checks enforced during extraction.
- No images, GIFs, or videos extracted from `dataset_2.zip`.
""",
        encoding="utf-8",
    )

    (REPORTS_DIR / "license_report.md").write_text(
        """# Licensing & Provenance Report — Phase 1H.1B

Verification date: **2026-12-30**

| Source | Metadata & Text License | Media License | Status | Decision |
|---|---|---|---|---|
| **Synaris originals v1** (`catalog/exercises.psv`) | Original project content | Original project SVGs | **Permitted** | Included in `import_ready_exercises.json` with original IDs and media preserved. |
| **`dataset_2.zip`** (`hasaneyldrm/exercises-dataset`) | **MIT License** © 2026 Hasan Emir Yıldırım (names, taxonomy, instructions & 10-language translations) | **© Gym visual** (`images/` 1,324 JPGs, `videos/` 1,324 GIFs) — **NOT MIT** | **Text/Metadata Permitted · Media Restricted** | Metadata & instructions included with mandatory MIT attribution. **All 2,648 Gym visual media files excluded** from extraction, JSON, CSV and SQL seed. |
| **`dataset_1.zip`** (`megaGymDataset.csv` — `https://www.kaggle.com/datasets/niharika41298/gym-exercise-data`) | **CC0 1.0 Universal** (owner-verified Kaggle tag on 2026-12-30). **Upstream provenance caveat:** compiled from web-scraped fitness guides, most prominently Bodybuilding.com. | None in archive | **Permitted (CC0 tag · upstream prose caveat documented)** | Quarantine removed per Phase 1H.1B owner update. Complementary metadata (descriptions, difficulty) merged cleanly; voluntary attribution retained; upstream caveat flagged before public commercial launch. |

## Attribution Notices

**MIT Notice (`hasaneyldrm/exercises-dataset`, mandatory):**
> Exercise data & instructions: MIT License © 2026 Hasan Emir Yıldırım (https://github.com/hasaneyldrm/exercises-dataset). Third-party Gym visual images/GIFs are excluded and not redistributed.

**CC0 Notice (`niharika41298/gym-exercise-data`, voluntary):**
> Gym Exercise Data (`megaGymDataset.csv`) by Niharika Pandit on Kaggle (https://www.kaggle.com/datasets/niharika41298/gym-exercise-data), tagged CC0 1.0 Universal. Note: upstream prose may originate from web-scraped fitness guides (e.g., Bodybuilding.com); review before commercial redistribution.
""",
        encoding="utf-8",
    )

    (REPORTS_DIR / "validation_report.md").write_text(
        f"""# Validation Report — Phase 1H.1B

## Bucket Breakdown ({len(exercises)} canonical exercises)
- **`import_ready`:** {bucket_counts.get('import_ready', 0)}
- **`requires_licensing_review`:** {bucket_counts.get('requires_licensing_review', 0)}
- **`requires_duplicate_review`:** {bucket_counts.get('requires_duplicate_review', 0)}
- **`requires_metadata_review`:** {bucket_counts.get('requires_metadata_review', 0)}
- **`rejected`:** {bucket_counts.get('rejected', 0)}

## Key Quality Checks
- Preserved existing Synaris IDs: **{preserved_count} / {source_counts.get('synaris', 0)}**
- Import-ready with step-by-step instructions: **{with_steps} / {len(import_ready)}**
- Import-ready with secondary muscles: **{with_secondary} / {len(import_ready)}**
- Unclassified movement families (import-ready): **{family_counts.get('unclassified', 0)}**
- Translation languages covered (import-ready): {dict(sorted(lang_counts.items()))}
""",
        encoding="utf-8",
    )

    (REPORTS_DIR / "dataset_summary.md").write_text(
        f"""# Dataset Summary — Phase 1H.1B

## Deduplication Statistics
- Input records: **{cluster_result.stats['input_records']}**
- Exact duplicates merged: **{cluster_result.stats['exact_duplicates']}**
- Alias duplicates merged: **{cluster_result.stats['alias_duplicates']}**
- Fuzzy duplicate candidates (flagged for review): **{cluster_result.stats['fuzzy_candidates']}**
- Distinct variations preserved by biomechanical guard: **{cluster_result.stats['distinct_variations_flagged']}**
- Confirmed merges: **{cluster_result.stats['confirmed_merges']}**
- Final canonical clusters: **{cluster_result.stats['clusters']}**
- Import-ready exercises: **{len(import_ready)}** ({preserved_ready} existing Synaris + {new_ready} new: {new_mit} MIT-licensed `dataset_2` + {new_cc0} CC0-tagged `dataset_1`)

## Import-Ready Coverage
- **Categories:** {dict(cat_counts.most_common())}
- **Difficulty (canonical):** {dict(diff_counts.most_common())}
- **Top Primary Muscles:** {dict(primary_counts.most_common(15))}
- **Equipment:** {dict(equip_counts.most_common())}
- **Movement Families:** {dict(family_counts.most_common())}
""",
        encoding="utf-8",
    )

    return {
        "canonical": len(exercises),
        "import_ready": len(import_ready),
        "review_required": len(review_required),
        "rejected": len(rejected),
        "preserved_existing": preserved_count,
    }
