from __future__ import annotations

import re

from .schema import CanonicalExercise
from .taxonomy import Taxonomy


_ID_RE = re.compile(r"^[a-z0-9-]{1,80}$")
_BRAND_PREFIX_RE = re.compile(r"^(AM|HM|UN|UP|FYR|FYR2|Taylor)\s+", re.IGNORECASE)


def validate_exercises(
    exercises: list[CanonicalExercise], tax: Taxonomy
) -> list[CanonicalExercise]:
    seen_ids: set[str] = set()
    seen_names: set[str] = set()

    for ex in exercises:
        errors: list[str] = []
        missing: list[str] = []

        if not _ID_RE.match(ex.id) or ex.id.startswith("personal-"):
            errors.append("invalid_id")
        if ex.id in seen_ids:
            errors.append("duplicate_id")
        seen_ids.add(ex.id)

        name_key = ex.name.strip().lower()
        if not name_key or len(ex.name) < 2 or len(ex.name) > 100:
            errors.append("invalid_name")
        if name_key in seen_names:
            errors.append("duplicate_name")
        seen_names.add(name_key)

        if not ex.primary_muscles:
            errors.append("missing_primary_muscles")
        elif any(m not in tax.valid_muscles for m in ex.primary_muscles):
            errors.append("invalid_primary_muscles")

        if any(m not in tax.valid_muscles for m in ex.secondary_muscles):
            errors.append("invalid_secondary_muscles")

        if set(ex.primary_muscles) & set(ex.secondary_muscles):
            errors.append("overlapping_primary_secondary_muscles")

        if not ex.equipment:
            errors.append("missing_equipment")
        elif any(g not in tax.valid_equipment for g in ex.equipment):
            errors.append("invalid_equipment")

        if ex.pattern not in tax.valid_patterns:
            errors.append("invalid_pattern")
        if ex.category not in tax.valid_categories:
            errors.append("invalid_category")
        if ex.difficulty is None:
            missing.append("difficulty")
        elif ex.difficulty not in tax.valid_difficulty:
            errors.append("invalid_difficulty")
        if ex.mechanics not in tax.valid_mechanics:
            errors.append("invalid_mechanics")
        if ex.laterality not in tax.valid_laterality:
            errors.append("invalid_laterality")
        if not ex.metrics or any(m not in tax.valid_metrics for m in ex.metrics):
            errors.append("invalid_metrics")
        if "assistance" in ex.metrics and any(m in ex.metrics for m in ("weight", "added")):
            errors.append("ambiguous_assistance_metric")

        if not ex.steps:
            missing.append("steps")
        if not ex.description:
            missing.append("description")
        if not ex.source_refs:
            errors.append("missing_provenance")

        if ex.animation.movement_family == "unclassified":
            missing.append("movement_family")

        ex.missing_fields = sorted(set(missing))
        ex.validation_errors = errors

        # Set explicit instructions_status (never fabricate or misrepresent unreviewed text)
        if ex.preserved_existing_id:
            ex.instructions_status = "verified"
        elif ex.steps:
            ex.instructions_status = "pending_review"
        else:
            ex.instructions_status = "pending"

        # Strict bucket assignment (licensing > validation errors > preserved Synaris > conflicts > branded dupes > import_ready)
        if ex.license_status != "permitted":
            ex.review_bucket = "requires_licensing_review"
            ex.review_status = "license_unverified"
        elif errors:
            ex.review_bucket = "rejected"
            ex.review_status = "validation_failed"
        elif ex.preserved_existing_id:
            ex.review_bucket = "import_ready"
            ex.review_status = (
                "preserved_synaris_original_with_conflict"
                if ex.conflicts
                else "preserved_synaris_original"
            )
        elif ex.conflicts:
            ex.review_bucket = "requires_duplicate_review"
            ex.review_status = "conflict_detected"
        elif ex.source == "dataset_1" and _BRAND_PREFIX_RE.match(ex.name):
            # Quarantine third-party branded program duplicates (AM/HM/UN/UP/FYR/Taylor) rather than deleting or polluting catalog
            ex.review_bucket = "requires_duplicate_review"
            ex.review_status = "branded_program_duplicate_quarantined"
        elif ex.primary_muscles and ex.equipment:
            ex.review_bucket = "import_ready"
            if ex.source == "dataset_2":
                ex.review_status = "mit_metadata_ready_unreviewed"
            elif ex.source == "dataset_1":
                ex.review_status = (
                    "cc0_metadata_with_mit_steps_unreviewed"
                    if ex.steps
                    else "cc0_factual_only_instructions_pending"
                )
            else:
                ex.review_status = "permitted_metadata_ready_unreviewed"
        else:
            ex.review_bucket = "requires_metadata_review"
            ex.review_status = "incomplete_metadata"

    return exercises
