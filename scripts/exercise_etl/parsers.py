from __future__ import annotations

import csv
import json
from pathlib import Path

from .config import ALLOWED_TRANSLATION_LANGS, LICENSE_INFO, SYNARIS_PSV
from .name_normalize import normalize_display_name
from .normalize import clean_text, display_name_clean, normalize_name
from .schema import RawExerciseRecord
from .taxonomy import Taxonomy, map_equipment, map_muscles


def _split_csv_list(raw: str) -> list[str]:
    return [clean_text(x) for x in raw.split(",") if clean_text(x)]


def _infer_metrics(equipment: list[str], category: str | None, name: str) -> list[str]:
    n = name.lower()
    if category == "Cardio":
        return ["time", "distance"]
    if category == "Mobility":
        return ["time"]
    if "plank" in n or "hold" in n or "wall sit" in n:
        return ["time"]
    if "assist" in equipment:
        return ["assistance", "reps"]
    if "band" in equipment:
        return ["level", "reps"]
    if equipment == ["bw"] or (len(equipment) > 0 and all(g in {"bw", "rail", "mat"} for g in equipment)):
        return ["body", "reps"]
    return ["weight", "reps"]


def _infer_category(primary_muscles: list[str], body_part: str = "", ex_type: str = "") -> str:
    t = ex_type.lower()
    bp = body_part.lower()
    if t == "cardio" or bp == "cardio":
        return "Cardio"
    if t == "stretching":
        return "Mobility"
    p = set(primary_muscles)
    if p & {"abs", "obliques", "core"} or bp == "waist":
        return "Core"
    if p & {"quads", "hams", "glutes", "calves", "abductors", "adductors", "hipFlexors"} or bp in {
        "upper legs",
        "lower legs",
    }:
        return "Legs"
    if p & {"pecs", "upperPecs", "lowerPecs", "front", "side", "triceps", "serratus"} or bp in {
        "chest",
        "shoulders",
    }:
        return "Push"
    if p & {"lats", "upperBack", "midBack", "lowerBack", "traps", "biceps", "grip", "rear", "cuff"} or bp in {
        "back",
        "lower arms",
        "neck",
    }:
        return "Pull"
    return "Full"


def parse_synaris_originals(tax: Taxonomy, psv_path: Path = SYNARIS_PSV) -> list[RawExerciseRecord]:
    lic = LICENSE_INFO["synaris"]
    lines = psv_path.read_text(encoding="utf-8").strip().splitlines()
    if not lines:
        return []
    records: list[RawExerciseRecord] = []
    for line in lines[1:]:
        parts = [clean_text(p) for p in line.split("|")]
        if len(parts) != 16:
            continue
        (
            ex_id,
            name,
            aliases_raw,
            primary_raw,
            secondary_raw,
            gear_raw,
            pattern,
            category,
            difficulty,
            mechanics,
            laterality,
            metrics_raw,
            description,
            steps_raw,
            mistake,
            variations_raw,
        ) = parts
        records.append(
            RawExerciseRecord(
                dataset="synaris",
                source_id=ex_id,
                existing_synaris_id=ex_id,
                original_name=name,
                normalized_name=normalize_name(name, tax.abbreviations),
                aliases=_split_csv_list(aliases_raw),
                primary_muscles=map_muscles(_split_csv_list(primary_raw), tax),
                secondary_muscles=map_muscles(_split_csv_list(secondary_raw), tax),
                equipment=[g for g in (map_equipment(x, tax) for x in _split_csv_list(gear_raw)) if g],
                pattern=pattern,
                category=category,
                difficulty=difficulty,
                mechanics=mechanics,
                laterality=laterality,
                metrics=_split_csv_list(metrics_raw),
                description=description,
                steps=[clean_text(s) for s in steps_raw.split(";") if clean_text(s)],
                mistakes=[mistake] if mistake else [],
                variations=_split_csv_list(variations_raw),
                license=lic["license"],
                license_status=lic["license_status"],
                attribution=lic["attribution"],
            )
        )
    return records


def parse_dataset_1(csv_path: Path, tax: Taxonomy) -> list[RawExerciseRecord]:
    lic = LICENSE_INFO["dataset_1"]
    diff_map = {"beginner": "easy", "intermediate": "mid", "expert": "hard", "advanced": "hard"}
    records: list[RawExerciseRecord] = []
    with csv_path.open("r", encoding="utf-8", errors="replace", newline="") as fh:
        reader = csv.DictReader(fh)
        for idx, row in enumerate(reader):
            raw_id = clean_text(row.get("") or str(idx))
            raw_title = display_name_clean(row.get("Title", ""))
            title = normalize_display_name(raw_title).normalized
            # Phase 1H.1C: Exclude unverified third-party descriptive prose (upstream Bodybuilding.com scrape).
            # Retain only factual metadata (title, primary muscle, equipment, category, difficulty).
            desc = ""
            ex_type = clean_text(row.get("Type", ""))
            body_part = clean_text(row.get("BodyPart", ""))
            equip_raw = clean_text(row.get("Equipment", ""))
            level_raw = clean_text(row.get("Level", "")).lower()

            primary = map_muscles([body_part], tax)
            gear_code = map_equipment(equip_raw, tax)
            equipment = [gear_code] if gear_code else []
            category = _infer_category(primary, body_part, ex_type)
            difficulty = diff_map.get(level_raw)

            missing: list[str] = ["description_excluded_unverified_prose", "steps"]
            if not primary:
                missing.append("primary_muscles")
            if not equipment:
                missing.append("equipment")
            if not difficulty:
                missing.append("difficulty")

            records.append(
                RawExerciseRecord(
                    dataset="dataset_1",
                    source_id=raw_id,
                    original_name=title,
                    normalized_name=normalize_name(title, tax.abbreviations),
                    primary_muscles=primary,
                    equipment=equipment,
                    category=category,
                    difficulty=difficulty,
                    metrics=_infer_metrics(equipment, category, title),
                    description=desc,
                    license=lic["license"],
                    license_status=lic["license_status"],
                    attribution=lic["attribution"],
                    missing_fields=missing,
                    raw_metadata={
                        "type": ex_type,
                        "body_part": body_part,
                        "equipment": equip_raw,
                        "level": level_raw,
                        "rating": clean_text(row.get("Rating", "")),
                    },
                )
            )
    return records


def parse_dataset_2(json_path: Path, tax: Taxonomy) -> list[RawExerciseRecord]:
    lic = LICENSE_INFO["dataset_2"]
    raw_items = json.loads(json_path.read_text(encoding="utf-8"))
    records: list[RawExerciseRecord] = []
    for item in raw_items:
        source_id = clean_text(item.get("id", ""))
        raw_name = display_name_clean(item.get("name", ""))
        name = normalize_display_name(raw_name).normalized
        body_part = clean_text(item.get("body_part", ""))
        equip_raw = clean_text(item.get("equipment", ""))
        target_raw = clean_text(item.get("target", ""))
        group_raw = clean_text(item.get("muscle_group", ""))
        sec_raw = [clean_text(x) for x in (item.get("secondary_muscles") or []) if clean_text(x)]

        primary = map_muscles([target_raw], tax)
        secondary_candidates = map_muscles([group_raw, *sec_raw], tax)
        # Keep primary and secondary strictly disjoint per Synaris DB CHECK constraint
        secondary = [m for m in secondary_candidates if m not in primary]

        gear_code = map_equipment(equip_raw, tax)
        equipment = [gear_code] if gear_code else []
        category = _infer_category(primary, body_part)

        # Extract MIT-licensed instruction steps (English + permitted translations)
        raw_steps_map = item.get("instruction_steps") or {}
        translations: dict[str, list[str]] = {}
        for lang in ALLOWED_TRANSLATION_LANGS:
            lang_steps = raw_steps_map.get(lang)
            if isinstance(lang_steps, list):
                cleaned_steps = [clean_text(s) for s in lang_steps if clean_text(s)]
                if cleaned_steps:
                    translations[lang] = cleaned_steps
        en_steps = translations.get("en", [])

        # Strip ALL Gym visual media references — MIT license does NOT cover images/ or videos/
        missing: list[str] = ["difficulty"]
        if not en_steps:
            missing.append("steps")
        if not primary:
            missing.append("primary_muscles")
        if not equipment:
            missing.append("equipment")

        records.append(
            RawExerciseRecord(
                dataset="dataset_2",
                source_id=source_id,
                original_name=name,
                normalized_name=normalize_name(name, tax.abbreviations),
                primary_muscles=primary,
                secondary_muscles=secondary,
                equipment=equipment,
                category=category,
                difficulty=None,  # Not provided by dataset_2 — never fabricate
                metrics=_infer_metrics(equipment, category, name),
                steps=en_steps,
                translations=translations,
                media=None,  # Excluded: © Gym visual
                license=lic["license"],
                license_status=lic["license_status"],
                attribution=lic["attribution"],
                missing_fields=missing,
                raw_metadata={
                    "body_part": body_part,
                    "equipment": equip_raw,
                    "target": target_raw,
                    "muscle_group": group_raw,
                    "media_excluded": True,
                },
            )
        )
    return records
