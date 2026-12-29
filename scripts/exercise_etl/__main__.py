from __future__ import annotations

import json

from .classify import classify_movement_family
from .config import DATASET_1_ZIP, DATASET_2_ZIP, RAW_DIR
from .db_export import generate_sql_seed
from .dedupe import detect_and_cluster
from .extract import safe_extract_zip
from .merge import merge_cluster
from .parsers import parse_dataset_1, parse_dataset_2, parse_synaris_originals
from .reports import write_all_outputs
from .taxonomy import load_taxonomy
from .validate import validate_exercises


def run_pipeline() -> dict:
    tax = load_taxonomy()

    # 1. Safe extraction (excluding all third-party images/GIFs/videos)
    extract_stats = {
        "dataset_1": safe_extract_zip(DATASET_1_ZIP, RAW_DIR / "dataset_1", exclude_media=True),
        "dataset_2": safe_extract_zip(DATASET_2_ZIP, RAW_DIR / "dataset_2", exclude_media=True),
    }

    # 2. Parse all three sources
    synaris_records = parse_synaris_originals(tax)
    ds1_records = parse_dataset_1(RAW_DIR / "dataset_1" / "megaGymDataset.csv", tax)
    ds2_records = parse_dataset_2(
        RAW_DIR / "dataset_2" / "exercises-dataset-main" / "data" / "exercises.json", tax
    )

    source_counts = {
        "synaris": len(synaris_records),
        "dataset_1": len(ds1_records),
        "dataset_2": len(ds2_records),
    }

    all_records = [*synaris_records, *ds2_records, *ds1_records]

    # 3. Multi-stage duplicate detection & anti-transitive clustering
    cluster_result = detect_and_cluster(all_records, tax)

    # 4. Conservative record merging
    canonical = [merge_cluster(c) for c in cluster_result.clusters]

    # 5. Movement-family classification for future single-character Blender animations
    for ex in canonical:
        classify_movement_family(ex)

    # 6. Validation & license filtering
    validate_exercises(canonical, tax)

    # 7. Sort deterministically
    canonical.sort(key=lambda e: (not e.preserved_existing_id, e.review_bucket, e.slug, e.id))

    # 8. Write processed outputs, mappings & reports
    summary = write_all_outputs(canonical, cluster_result, extract_stats, source_counts)

    # 9. Generate idempotent optional SQL expansion seed (local artifact only)
    sql_count = generate_sql_seed(canonical)

    result = {
        "extract": extract_stats,
        "sources": source_counts,
        "dedupe": cluster_result.stats,
        "outputs": summary,
        "sql_expansion_rows": sql_count,
    }
    print(json.dumps(result, indent=2))
    return result


if __name__ == "__main__":
    run_pipeline()
