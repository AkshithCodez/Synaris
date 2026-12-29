from __future__ import annotations

import json
import zipfile
from pathlib import Path

import pytest

from scripts.exercise_etl.classify import classify_movement_family
from scripts.exercise_etl.config import MAPPINGS_DIR, PROCESSED_DIR
from scripts.exercise_etl.dedupe import are_biomechanically_compatible, detect_and_cluster
from scripts.exercise_etl.extract import safe_extract_zip
from scripts.exercise_etl.merge import merge_cluster
from scripts.exercise_etl.normalize import deterministic_id, normalize_name, to_slug
from scripts.exercise_etl.parsers import parse_synaris_originals
from scripts.exercise_etl.schema import RawExerciseRecord
from scripts.exercise_etl.taxonomy import load_taxonomy
from scripts.exercise_etl.validate import validate_exercises


def _rec(
    name: str,
    *,
    dataset: str = "dataset_2",
    source_id: str = "1",
    primary: list[str] | None = None,
    equipment: list[str] | None = None,
    aliases: list[str] | None = None,
    steps: list[str] | None = None,
    license_status: str = "permitted",
    existing_synaris_id: str | None = None,
) -> RawExerciseRecord:
    tax = load_taxonomy()
    return RawExerciseRecord(
        dataset=dataset,  # type: ignore[arg-type]
        source_id=source_id,
        original_name=name,
        normalized_name=normalize_name(name, tax.abbreviations),
        aliases=aliases or [],
        primary_muscles=primary if primary is not None else ["pecs"],
        equipment=equipment if equipment is not None else ["bar"],
        category="Push",
        metrics=["weight", "reps"],
        steps=steps if steps is not None else ["Perform with control.", "Return slowly."],
        license="MIT" if license_status == "permitted" else "Unknown",
        license_status=license_status,  # type: ignore[arg-type]
        attribution="Test attribution",
        existing_synaris_id=existing_synaris_id,
    )


def test_safe_extract_blocks_path_traversal(tmp_path: Path):
    zpath = tmp_path / "evil.zip"
    with zipfile.ZipFile(zpath, "w") as zf:
        zf.writestr("../escape.txt", "bad")
    with pytest.raises(ValueError, match="Unsafe archive member path"):
        safe_extract_zip(zpath, tmp_path / "out")


def test_safe_extract_excludes_media_and_enforces_size_limit(tmp_path: Path):
    zpath = tmp_path / "mixed.zip"
    with zipfile.ZipFile(zpath, "w") as zf:
        zf.writestr("data/ok.json", "{}")
        zf.writestr("videos/demo.gif", b"GIF89a")
        zf.writestr("images/thumb.jpg", b"\xff\xd8")
    stats = safe_extract_zip(zpath, tmp_path / "out", exclude_media=True)
    assert stats["extracted_files"] == 1
    assert stats["skipped_media"] == 2
    assert (tmp_path / "out" / "data" / "ok.json").exists()
    assert not (tmp_path / "out" / "videos" / "demo.gif").exists()

    with pytest.raises(ValueError, match="exceeds per-file limit"):
        safe_extract_zip(zpath, tmp_path / "out2", max_file_bytes=1)


def test_normalization_and_deterministic_ids():
    tax = load_taxonomy()
    assert normalize_name("DB Bicep Curl!", tax.abbreviations) == "dumbbell biceps curl"
    assert normalize_name("Push-Up", tax.abbreviations) == normalize_name("Push Up", tax.abbreviations)
    assert normalize_name("BB Bench Press", tax.abbreviations) == "barbell bench press"
    id1 = deterministic_id(to_slug("Barbell Bench Press"), "dataset_2:0025")
    id2 = deterministic_id(to_slug("Barbell Bench Press"), "dataset_2:0025")
    assert id1 == id2
    assert id1.islower() and not id1.startswith("personal-")
    assert len(id1) <= 80


def test_distinct_variations_are_never_merged():
    pairs = [
        ("Flat Bench Press", ["bar"], "Incline Bench Press", ["bar"]),
        ("Dumbbell Curl", ["db"], "Hammer Curl", ["db"]),
        ("Conventional Deadlift", ["bar"], "Romanian Deadlift", ["bar"]),
        ("Front Squat", ["bar"], "Back Squat", ["bar"]),
        ("Wide-Grip Pulldown", ["cable"], "Close-Grip Pulldown", ["cable"]),
        ("Seated Shoulder Press", ["db"], "Standing Shoulder Press", ["db"]),
        ("Bodyweight Squat", ["bw"], "Barbell Squat", ["bar"]),
        ("Assisted Pull-Up", ["assist"], "Weighted Pull-Up", ["rail", "bw", "other"]),
        ("Dumbbell Bench Press", ["db"], "Barbell Bench Press", ["bar"]),
    ]
    for name_a, gear_a, name_b, gear_b in pairs:
        a = _rec(name_a, source_id="a", equipment=gear_a)
        b = _rec(name_b, source_id="b", equipment=gear_b)
        compatible, reason = are_biomechanically_compatible(a, b)
        assert not compatible, f"Expected {name_a} vs {name_b} to stay separate ({reason})"


def test_exact_and_alias_dedupe_preserves_synaris_id():
    tax = load_taxonomy()
    syn = _rec(
        "Barbell bench press",
        dataset="synaris",
        source_id="bench",
        existing_synaris_id="bench",
        aliases=["flat bench", "bb bench"],
    )
    ext = _rec(
        "Flat barbell bench press",
        dataset="dataset_2",
        source_id="0025",
        equipment=["bar"],
    )
    res = detect_and_cluster([syn, ext], tax)
    assert len(res.clusters) == 1
    merged = merge_cluster(res.clusters[0])
    assert merged.id == "bench"
    assert merged.preserved_existing_id is True
    assert "Flat barbell bench press" in merged.aliases


def test_transitive_merge_prevented():
    tax = load_taxonomy()
    a = _rec("Bench press", source_id="a", equipment=["bar"])
    b = _rec("Bench press", source_id="b", equipment=["bar"], aliases=["incline bench press"])
    c = _rec("Incline bench press", source_id="c", equipment=["bar"])
    res = detect_and_cluster([a, b, c], tax)
    # Incline bench press must NOT collapse into flat bench press
    assert len(res.clusters) == 2


def test_license_filtering_and_conflict_validation():
    tax = load_taxonomy()
    unlicensed = _rec("Mystery crunch", dataset="dataset_1", source_id="99", license_status="requires_review")
    ex = merge_cluster([unlicensed])
    classify_movement_family(ex)
    validate_exercises([ex], tax)
    assert ex.review_bucket == "requires_licensing_review"


@pytest.mark.skipif(
    not (PROCESSED_DIR / "import_ready_exercises.json").exists(),
    reason="Ignored generated dataset absent on clean checkout; run `python -m scripts.exercise_etl` first.",
)
def test_cross_source_licensing_contamination_and_no_media_leak():
    from scripts.exercise_etl.config import SEED_SQL_OUT

    import_ready = json.loads((PROCESSED_DIR / "import_ready_exercises.json").read_text(encoding="utf-8"))
    for e in import_ready:
        assert e.get("field_provenance"), f"Missing field_provenance on {e['id']}"
        datasets = {r["dataset"] for r in e["source_refs"]}
        if "dataset_2" in datasets and not e["preserved_existing_id"]:
            assert "Hasan Emir" in e["attribution"], f"Missing MIT attribution on {e['id']}"
        if "dataset_1" in datasets and not e["preserved_existing_id"]:
            assert "CC0" in e["attribution"] or "Kaggle" in e["attribution"]
        if e["source"] == "dataset_1":
            assert e["description"] == "", f"Unverified Kaggle prose leaked on {e['id']}"
        assert e["instructions_status"] in {"verified", "pending_review", "pending"}
        # Ensure zero copyrighted Gym visual media paths/files anywhere in record (excluding attribution prose)
        check_copy = {k: v for k, v in e.items() if k not in {"attribution", "source_refs"}}
        blob = json.dumps(check_copy).lower()
        assert "images/" not in blob and "videos/" not in blob
        assert "gymvisual" not in blob
        assert ".gif" not in blob and ".jpg" not in blob and ".jpeg" not in blob

    sql_text = SEED_SQL_OUT.read_text(encoding="utf-8")
    assert "gymvisual" not in sql_text.lower()
    assert "videos/" not in sql_text.lower()
    assert ".gif" not in sql_text.lower() and ".jpg" not in sql_text.lower()
    assert '"difficulty": "unknown"' in sql_text


def test_invalid_record_rejected():
    tax = load_taxonomy()
    bad = _rec("Bad exercise", primary=[], equipment=[])
    ex = merge_cluster([bad])
    classify_movement_family(ex)
    validate_exercises([ex], tax)
    assert ex.review_bucket == "rejected"
    assert "missing_primary_muscles" in ex.validation_errors
    assert "missing_equipment" in ex.validation_errors


@pytest.mark.skipif(
    not (PROCESSED_DIR / "import_ready_exercises.json").exists(),
    reason="Ignored generated dataset absent on clean checkout; run `python -m scripts.exercise_etl` first.",
)
def test_generated_outputs_integrity_and_zero_media_leak():
    tax = load_taxonomy()
    originals = parse_synaris_originals(tax)
    assert len(originals) == 54

    import_ready = json.loads((PROCESSED_DIR / "import_ready_exercises.json").read_text(encoding="utf-8"))
    ready_ids = {e["id"] for e in import_ready}
    for orig in originals:
        assert orig.existing_synaris_id in ready_ids

    # Ensure zero Gym visual media references survived anywhere in import_ready
    for e in import_ready:
        assert e["license_status"] == "permitted"
        assert e["animation"]["clip_id"] is None
        assert e["media"] is None or str(e["media"].get("url", "")).startswith("/movement/v1/")
        assert not (set(e["primary_muscles"]) & set(e["secondary_muscles"]))

    anim_map = json.loads((MAPPINGS_DIR / "animation_mapping.json").read_text(encoding="utf-8"))
    assert anim_map["character_standard"] == "single_male_humanoid_rig"
    assert anim_map["total_import_ready"] == len(import_ready)
