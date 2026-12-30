from __future__ import annotations

import re
from dataclasses import dataclass

# Explicit, reviewed workout-program prefixes from Kaggle megaGymDataset (Bodybuilding.com).
# Ordered longest-first so "30 Day Back " matches before "30 ".
_PROGRAM_PREFIX_RULES: tuple[tuple[str, re.Pattern[str], str], ...] = (
    (
        "strip_30_day_program_prefix",
        re.compile(r"^30\s+Day\s+(?:Arms|Back|Chest|Legs|Shoulders|Abs|Core)\s+", re.IGNORECASE),
        "Bodybuilding.com 30-Day workout program label",
    ),
    (
        "strip_30_split_program_prefix",
        re.compile(r"^30\s+(?:Arms|Back|Chest|Legs|Shoulders)\s+", re.IGNORECASE),
        "Bodybuilding.com 30-Day program split prefix (preserves later numeric angles like 30-Degree)",
    ),
    (
        "strip_30_duration_prefix",
        re.compile(r"^30\s+(?!Degree\b|°)", re.IGNORECASE),
        "Bodybuilding.com 30-second/30-Day challenge prefix (not a distinct exercise mechanic)",
    ),
    (
        "strip_branded_program_prefix",
        re.compile(r"^(?:TBS|UNS|ACFT|KV|RG|CM|AA|LD)\s+"),
        "Branded workout-program acronym prefix from Kaggle megaGymDataset",
    ),
)

# Meaningful numerical patterns that MUST be preserved intact.
_PRESERVED_NUMERIC_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("1.5-rep technique", re.compile(r"^1\.5-rep\b", re.IGNORECASE)),
    ("fraction ROM (e.g. 3/4)", re.compile(r"^\d+/\d+\b")),
    ("angle (degree/°)", re.compile(r"^\d+(?:\s*-?\s*degree|°)", re.IGNORECASE)),
    ("multi-plane/3D", re.compile(r"^3D\b", re.IGNORECASE)),
    ("multi-way raise", re.compile(r"^\d+[\s-]Way\b", re.IGNORECASE)),
    ("21s repetition technique", re.compile(r"\b21s?\b", re.IGNORECASE)),
    ("90/90 position", re.compile(r"^90/90\b")),
)

_GENDER_POV_RE = re.compile(r"\s*\((?:male|female|back pov)\)\s*$", re.IGNORECASE)
_TRAILING_HYPHEN_RE = re.compile(r"\s*-+\s*$")
_MULTI_SPACE_RE = re.compile(r"\s+")

_TYPO_REPLACEMENTS: tuple[tuple[re.Pattern[str], str, str], ...] = (
    (re.compile(r"45в°"), "45°", "fix_mojibake_degree"),
    (re.compile(r"\bsitted\b", re.IGNORECASE), "seated", "fix_typo_sitted"),
    (re.compile(r"\brevers\b", re.IGNORECASE), "reverse", "fix_typo_revers"),
    (re.compile(r"\bside bent\b", re.IGNORECASE), "side bend", "fix_typo_side_bent"),
)


@dataclass(frozen=True)
class NameNormalizationResult:
    original: str
    normalized: str
    changed: bool
    category: str  # cleaned | preserved_numeric | unchanged | skipped_original
    rules_applied: tuple[str, ...]
    note: str


def normalize_display_name(
    raw: str,
    *,
    is_synaris_original: bool = False,
) -> NameNormalizationResult:
    """Deterministically normalize an exercise display name without blindly stripping digits."""
    original = raw.strip()
    if is_synaris_original:
        return NameNormalizationResult(
            original=original,
            normalized=original,
            changed=False,
            category="skipped_original",
            rules_applied=(),
            note="Synaris original exercise name preserved verbatim",
        )

    text = _MULTI_SPACE_RE.sub(" ", original)
    rules: list[str] = []
    notes: list[str] = []

    # 1. Fix encoding mojibake and unambiguous typos
    for pattern, repl, rule_name in _TYPO_REPLACEMENTS:
        if pattern.search(text):
            text = pattern.sub(repl, text)
            rules.append(rule_name)
            notes.append(f"Applied {rule_name}")

    # 2. Strip confirmed workout-program prefixes (longest match first, once)
    for rule_name, pattern, reason in _PROGRAM_PREFIX_RULES:
        if pattern.match(text):
            candidate = pattern.sub("", text, count=1).strip()
            if len(candidate) >= 2:
                text = candidate
                rules.append(rule_name)
                notes.append(reason)
                break

    # 3. Strip trailing stray hyphens (e.g. "Dumbbell goblet squat-")
    if _TRAILING_HYPHEN_RE.search(text):
        text = _TRAILING_HYPHEN_RE.sub("", text).strip()
        rules.append("strip_trailing_hyphen")
        notes.append("Removed stray trailing hyphen")

    # 4. Strip gender/POV tags irrelevant to single male 3D rig
    if _GENDER_POV_RE.search(text):
        text = _GENDER_POV_RE.sub("", text).strip()
        rules.append("strip_gender_or_pov_tag")
        notes.append("Removed (male)/(female)/(back pov) suffix")

    text = _MULTI_SPACE_RE.sub(" ", text).strip()
    if text and text[0].islower():
        text = text[0].upper() + text[1:]

    # Truncate defensively to Synaris DB check (<= 100 chars)
    text = text[:100].strip()

    # Classify whether meaningful numeric notation was preserved
    preserved_label = next(
        (label for label, pat in _PRESERVED_NUMERIC_PATTERNS if pat.search(text)),
        None,
    )

    if text != original:
        return NameNormalizationResult(
            original=original,
            normalized=text,
            changed=True,
            category="cleaned",
            rules_applied=tuple(rules),
            note="; ".join(notes) if notes else "Normalized formatting",
        )
    if preserved_label:
        return NameNormalizationResult(
            original=original,
            normalized=text,
            changed=False,
            category="preserved_numeric",
            rules_applied=(),
            note=f"Preserved meaningful numeric variation: {preserved_label}",
        )
    return NameNormalizationResult(
        original=original,
        normalized=text,
        changed=False,
        category="unchanged",
        rules_applied=(),
        note="",
    )
