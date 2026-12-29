from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from .config import MAPPINGS_DIR, SYNARIS_TAXONOMY


@dataclass(frozen=True)
class Taxonomy:
    muscles: dict[str, str]
    equipment: dict[str, str]
    abbreviations: dict[str, str]
    alias_groups: list[list[str]]
    valid_muscles: frozenset[str]
    valid_equipment: frozenset[str]
    valid_patterns: frozenset[str]
    valid_categories: frozenset[str]
    valid_difficulty: frozenset[str]
    valid_mechanics: frozenset[str]
    valid_laterality: frozenset[str]
    valid_metrics: frozenset[str]
    movement_families: list[dict]


def _load_json(path: Path) -> dict:
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def load_taxonomy() -> Taxonomy:
    synaris_tax = _load_json(SYNARIS_TAXONOMY)
    muscle_map = _load_json(MAPPINGS_DIR / "muscle_mapping.json")["mappings"]
    equip_map = _load_json(MAPPINGS_DIR / "equipment_mapping.json")["mappings"]
    alias_doc = _load_json(MAPPINGS_DIR / "exercise_aliases.json")
    families_doc = _load_json(MAPPINGS_DIR / "movement_families.json")
    return Taxonomy(
        muscles={k.lower(): v for k, v in muscle_map.items()},
        equipment={k.lower(): v for k, v in equip_map.items()},
        abbreviations={k.lower(): v.lower() for k, v in alias_doc["abbreviations"].items()},
        alias_groups=alias_doc["manual_alias_groups"],
        valid_muscles=frozenset(synaris_tax["muscles"].keys()),
        valid_equipment=frozenset(synaris_tax["equipment"].keys()),
        valid_patterns=frozenset(synaris_tax["patterns"].keys()),
        valid_categories=frozenset(synaris_tax["categories"].keys()),
        valid_difficulty=frozenset(synaris_tax["difficulty"].keys()),
        valid_mechanics=frozenset(synaris_tax["mechanics"].keys()),
        valid_laterality=frozenset(synaris_tax["laterality"].keys()),
        valid_metrics=frozenset(synaris_tax["metrics"].keys()),
        movement_families=families_doc["families"],
    )


def map_muscle(raw: str, tax: Taxonomy) -> str | None:
    key = raw.strip().lower()
    if not key:
        return None
    if key in tax.muscles:
        return tax.muscles[key]
    if raw.strip() in tax.valid_muscles:
        return raw.strip()
    return None


def map_muscles(values: list[str], tax: Taxonomy) -> list[str]:
    out: list[str] = []
    seen: set[str] = set()
    for val in values:
        code = map_muscle(val, tax)
        if code and code in tax.valid_muscles and code not in seen:
            seen.add(code)
            out.append(code)
    return out


def map_equipment(raw: str, tax: Taxonomy) -> str | None:
    key = raw.strip().lower()
    if not key:
        return None
    if key in tax.equipment:
        return tax.equipment[key]
    if key in tax.valid_equipment:
        return key
    return None
