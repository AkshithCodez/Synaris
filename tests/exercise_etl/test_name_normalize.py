from __future__ import annotations

from scripts.exercise_etl.name_normalize import normalize_display_name


def test_strips_30_program_prefixes_while_preserving_angles():
    r1 = normalize_display_name("30 Arms Barbell Skullcrusher")
    assert r1.changed and r1.normalized == "Barbell Skullcrusher"

    r2 = normalize_display_name("30 Chest 30-Degree Incline Dumbbell Fly")
    assert r2.changed and r2.normalized == "30-Degree Incline Dumbbell Fly"

    r3 = normalize_display_name("30 Day Back Barbell Rack Pull")
    assert r3.changed and r3.normalized == "Barbell Rack Pull"

    r4 = normalize_display_name("30 Back Close-Grip Seated Cable Row")
    assert r4.changed and r4.normalized == "Close-Grip Seated Cable Row"


def test_preserves_meaningful_numeric_variations():
    for name in [
        "1.5-rep push-up",
        "3/4 sit-up",
        "3D dumbbell lunge",
        "45° side bend",
        "6 Way Shoulder Raise",
        "90/90 Hamstring",
        "90-degree jump squat",
        "21s barbell curl",
    ]:
        res = normalize_display_name(name)
        assert not res.changed, f"Should have preserved {name!r}, got {res.normalized!r}"
        assert res.category == "preserved_numeric"


def test_strips_branded_acronyms_trailing_hyphens_and_gender_pov():
    assert normalize_display_name("TBS Barbell Front Squat").normalized == "Barbell Front Squat"
    assert normalize_display_name("UNS Banded Glute Bridge").normalized == "Banded Glute Bridge"
    assert normalize_display_name("RG 3-Way Single-Arm Rear Delt Cable Fly").normalized == "3-Way Single-Arm Rear Delt Cable Fly"
    assert normalize_display_name("Dumbbell goblet squat-").normalized == "Dumbbell goblet squat"
    assert normalize_display_name("Arms apart circular toe touch (male)").normalized == "Arms apart circular toe touch"
    assert normalize_display_name("Dumbbell reverse grip row (female)").normalized == "Dumbbell reverse grip row"
    assert normalize_display_name("Sled 45в° leg press (back pov)").normalized == "Sled 45° leg press"


def test_fixes_unambiguous_typos():
    assert normalize_display_name("Barbell revers wrist curl v. 2").normalized == "Barbell reverse wrist curl v. 2"
    assert normalize_display_name("Barbell side bent v. 2").normalized == "Barbell side bend v. 2"
    assert normalize_display_name("Barbell sitted alternate leg raise (female)").normalized == "Barbell seated alternate leg raise"


def test_preserves_synaris_originals_verbatim():
    res = normalize_display_name("Push-up", is_synaris_original=True)
    assert not res.changed
    assert res.category == "skipped_original"
    assert res.normalized == "Push-up"
