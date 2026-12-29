from __future__ import annotations

from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
DATASETS_DIR = REPO_ROOT / "datasets"
RAW_DIR = DATASETS_DIR / "raw"
PROCESSED_DIR = DATASETS_DIR / "processed"
MAPPINGS_DIR = DATASETS_DIR / "mappings"
REPORTS_DIR = DATASETS_DIR / "reports"

DATASET_1_ZIP = DATASETS_DIR / "dataset_1.zip"
DATASET_2_ZIP = DATASETS_DIR / "dataset_2.zip"
SYNARIS_PSV = REPO_ROOT / "catalog" / "exercises.psv"
SYNARIS_TAXONOMY = REPO_ROOT / "src" / "features" / "exercises" / "taxonomy.json"
SEED_SQL_OUT = REPO_ROOT / "supabase" / "optional" / "catalog_expansion_seed.sql"

# Safety bounds for ZIP extraction
MAX_EXTRACT_BYTES = 100 * 1024 * 1024  # 100 MB cap for non-media extraction
MAX_FILE_BYTES = 30 * 1024 * 1024      # 30 MB per extracted file
EXCLUDED_MEDIA_EXTS = {".gif", ".jpg", ".jpeg", ".png", ".webp", ".mp4", ".webm", ".avi", ".mov"}

# Fuzzy duplicate thresholds (conservative by design)
FUZZY_HIGH_THRESHOLD = 92.0
FUZZY_REVIEW_THRESHOLD = 82.0

# Source licensing metadata
LICENSE_INFO = {
    "synaris": {
        "source_name": "Synaris originals v1",
        "license": "Original project content",
        "license_status": "permitted",
        "attribution": "Synaris · no third-party attribution",
        "commercial_use": "permitted",
        "redistribution": "permitted",
        "media_permitted": True,
    },
    "dataset_2": {
        "source_name": "hasaneyldrm/exercises-dataset (metadata & text only)",
        "license": "MIT (data & instructions only; Gym visual media excluded)",
        "license_status": "permitted",
        "attribution": "Exercise data & instructions: MIT License © 2026 Hasan Emir Yıldırım (hasaneyldrm/exercises-dataset). Third-party Gym visual images/GIFs excluded.",
        "commercial_use": "permitted_text_only",
        "redistribution": "permitted_with_notice",
        "media_permitted": False,
    },
    "dataset_1": {
        "source_name": "Kaggle Gym Exercise Data — megaGymDataset.csv (niharika41298/gym-exercise-data)",
        "source_url": "https://www.kaggle.com/datasets/niharika41298/gym-exercise-data",
        "license": "CC0 1.0 Universal (Kaggle tag; upstream web-scraped provenance incl. Bodybuilding.com noted)",
        "license_status": "permitted",
        "verified_date": "2026-12-30",
        "attribution": "Voluntary attribution: Gym Exercise Data (megaGymDataset.csv) by Niharika Pandit on Kaggle (CC0 1.0 tag). Upstream prose provenance includes scraped web sources (e.g., Bodybuilding.com) — review prior to public commercial launch.",
        "commercial_use": "permitted_with_upstream_provenance_note",
        "redistribution": "permitted_cc0_tag",
        "media_permitted": False,
    },
}

ALLOWED_TRANSLATION_LANGS = ("en", "es", "it", "tr", "ru", "zh", "hi", "pl", "ko", "fr")
