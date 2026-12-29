from __future__ import annotations

import hashlib
import re
import unicodedata
from typing import Any


_NON_ALNUM_SPACE = re.compile(r"[^a-z0-9\s]+")
_MULTI_SPACE = re.compile(r"\s+")
_PUNCT_SPLIT = re.compile(r"[-_/]+")


def clean_text(raw: Any) -> str:
    if raw is None:
        return ""
    text = unicodedata.normalize("NFKC", str(raw))
    text = "".join(ch for ch in text if unicodedata.category(ch) != "Cc" or ch in "\n\t ")
    return _MULTI_SPACE.sub(" ", text).strip()


def normalize_name(raw: str, abbreviations: dict[str, str] | None = None) -> str:
    text = clean_text(raw).lower()
    text = text.replace("’", "'").replace("‘", "'")
    text = _PUNCT_SPLIT.sub(" ", text)
    text = _NON_ALNUM_SPACE.sub("", text)
    text = _MULTI_SPACE.sub(" ", text).strip()
    if abbreviations:
        tokens = [abbreviations.get(tok, tok) for tok in text.split(" ") if tok]
        text = " ".join(tokens)
    # Harmonize common singular/plural words carefully
    text = re.sub(r"\bbicep\b", "biceps", text)
    text = re.sub(r"\btricep\b", "triceps", text)
    text = re.sub(r"\bab\b", "abdominal", text)
    return _MULTI_SPACE.sub(" ", text).strip()


def display_name_clean(raw: str) -> str:
    text = clean_text(raw)
    if not text:
        return ""
    if text == text.lower():
        text = text[:1].upper() + text[1:]
    # Enforce Synaris name length constraint (2..100 chars)
    return text[:100].strip()


def to_slug(raw: str) -> str:
    text = unicodedata.normalize("NFKD", raw).encode("ascii", "ignore").decode("ascii")
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", "-", text).strip("-")
    text = re.sub(r"-{2,}", "-", text)
    return text[:70].strip("-") or "exercise"


def deterministic_id(slug: str, source_key: str) -> str:
    """Generate a stable, collision-resistant Synaris exercise ID (<= 80 chars, ^[a-z0-9-]+$)."""
    base = to_slug(slug)
    if base.startswith("personal-"):
        base = "cat-" + base
    digest = hashlib.sha256(f"{base}|{source_key}".encode("utf-8")).hexdigest()[:8]
    max_base = 80 - 9  # '-' + 8 hex chars
    trimmed = base[:max_base].strip("-") or "ex"
    return f"{trimmed}-{digest}"


def extract_variation_traits(name: str) -> dict[str, str | None]:
    """Extract biomechanical variation attributes from normalized name to prevent bad merges."""
    n = name.lower()

    angle = None
    if re.search(r"\b(incline|inclined)\b", n):
        angle = "incline"
    elif re.search(r"\b(decline|declined)\b", n):
        angle = "decline"
    elif re.search(r"\bflat\b", n):
        angle = "flat"

    position = None
    if re.search(r"\bseated\b", n):
        position = "seated"
    elif re.search(r"\bstanding\b", n):
        position = "standing"
    elif re.search(r"\b(lying|supine)\b", n):
        position = "lying"
    elif re.search(r"\b(prone)\b", n):
        position = "prone"
    elif re.search(r"\bkneeling\b", n):
        position = "kneeling"
    elif re.search(r"\bhanging\b", n):
        position = "hanging"
    elif re.search(r"\bwall\b", n):
        position = "wall"

    grip = None
    if re.search(r"\b(wide grip|wide)\b", n):
        grip = "wide"
    elif re.search(r"\b(close grip|narrow grip|narrow|diamond)\b", n):
        grip = "close"
    elif re.search(r"\b(neutral grip|hammer)\b", n):
        grip = "neutral"
    elif re.search(r"\b(reverse grip|underhand|supinated|chin up)\b", n):
        grip = "underhand"
    elif re.search(r"\b(overhand|pronated)\b", n):
        grip = "overhand"

    stance = None
    if re.search(r"\b(sumo)\b", n):
        stance = "sumo"
    elif re.search(r"\b(split|bulgarian)\b", n):
        stance = "split"
    elif re.search(r"\b(single leg|one leg)\b", n):
        stance = "single_leg"
    elif re.search(r"\b(staggered)\b", n):
        stance = "staggered"

    variant_subtype = None
    if re.search(r"\bromanian\b|\brdl\b", n):
        variant_subtype = "romanian"
    elif re.search(r"\bstiff leg\w*\b|\bsldl\b", n):
        variant_subtype = "stiff_leg"
    elif re.search(r"\bfront squat\b", n):
        variant_subtype = "front_squat"
    elif re.search(r"\bback squat\b", n):
        variant_subtype = "back_squat"
    elif re.search(r"\bgoblet\b", n):
        variant_subtype = "goblet"
    elif re.search(r"\bhack\b", n):
        variant_subtype = "hack"
    elif re.search(r"\bzercher\b", n):
        variant_subtype = "zercher"
    elif re.search(r"\bhammer\b", n):
        variant_subtype = "hammer"
    elif re.search(r"\bpreacher\b", n):
        variant_subtype = "preacher"
    elif re.search(r"\bconcentration\b", n):
        variant_subtype = "concentration"
    elif re.search(r"\bassisted\b", n):
        variant_subtype = "assisted"
    elif re.search(r"\bweighted\b", n):
        variant_subtype = "weighted"
    elif re.search(r"\breverse\b", n):
        variant_subtype = "reverse"
    elif re.search(r"\blateral\b", n):
        variant_subtype = "lateral"
    elif re.search(r"\brear\b", n):
        variant_subtype = "rear"
    elif re.search(r"\bfront raise\b", n):
        variant_subtype = "front_raise"
    elif re.search(r"\bside plank\b", n):
        variant_subtype = "side_plank"
    elif re.search(r"\bdrag\b", n):
        variant_subtype = "drag"
    elif re.search(r"\bwaiter\b", n):
        variant_subtype = "waiter"
    elif re.search(r"\bmuscle up\b", n):
        variant_subtype = "muscle_up"
    elif re.search(r"\bl pull up\b", n):
        variant_subtype = "l_pull_up"
    elif re.search(r"\bchair\b", n):
        variant_subtype = "chair"
    elif re.search(r"\binner\b", n):
        variant_subtype = "inner"
    elif re.search(r"\bskull\b", n):
        variant_subtype = "skull"
    elif re.search(r"\bv 2\b", n):
        variant_subtype = "v2"
    elif re.search(r"\bcurl\b", n) and re.search(r"\bsquat\b", n):
        variant_subtype = "curl_squat_combo"

    laterality = None
    if re.search(r"\b(single arm|one arm|single leg|one leg|unilateral)\b", n):
        laterality = "one"
    elif re.search(r"\b(alternating|alt)\b", n):
        laterality = "alternating"

    return {
        "bench_angle": angle,
        "position": position,
        "grip": grip,
        "stance": stance,
        "variant_subtype": variant_subtype,
        "laterality": laterality,
    }


def extract_equipment_signature(equipment: list[str], name: str) -> set[str]:
    """Identify distinct primary loading equipment to avoid merging DB vs BB vs BW."""
    primary = set(equipment) - {"bench", "mat", "rail"}
    if not primary:
        primary = set(equipment)
    n = name.lower()
    if "dumbbell" in n or re.search(r"\bdb\b", n):
        primary.add("db")
    if "barbell" in n or re.search(r"\bbb\b", n):
        primary.add("bar")
    if "kettlebell" in n or re.search(r"\bkb\b", n):
        primary.add("kb")
    if "smith" in n:
        primary.add("smith")
    if "cable" in n:
        primary.add("cable")
    if "band" in n:
        primary.add("band")
    return primary
