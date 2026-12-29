from __future__ import annotations

from .normalize import deterministic_id, extract_variation_traits, to_slug
from .schema import CanonicalExercise, RawExerciseRecord, SourceRef


def _dedupe_preserve(items: list[str]) -> list[str]:
    out: list[str] = []
    seen: set[str] = set()
    for item in items:
        key = item.strip().lower()
        if item.strip() and key not in seen:
            seen.add(key)
            out.append(item.strip())
    return out


def merge_cluster(cluster: list[RawExerciseRecord]) -> CanonicalExercise:
    """Conservatively merge a validated duplicate cluster into one canonical exercise."""
    primary_rec = cluster[0]
    synaris_anchor = next((r for r in cluster if r.existing_synaris_id), None)
    permitted_recs = [r for r in cluster if r.license_status == "permitted"]

    # Choose authoritative base: Synaris original > permitted (dataset_2) > unverified (dataset_1)
    anchor = synaris_anchor or (permitted_recs[0] if permitted_recs else primary_rec)

    if synaris_anchor and synaris_anchor.existing_synaris_id:
        ex_id = synaris_anchor.existing_synaris_id
        preserved = True
    else:
        slug_base = to_slug(anchor.original_name)
        ex_id = deterministic_id(slug_base, f"{anchor.dataset}:{anchor.source_id}")
        preserved = False

    slug = to_slug(anchor.original_name)

    # Aliases collected from all members (names & aliases), excluding canonical name itself
    raw_aliases: list[str] = []
    for rec in cluster:
        if rec.original_name.lower() != anchor.original_name.lower():
            raw_aliases.append(rec.original_name)
        raw_aliases.extend(rec.aliases)
    aliases = [a for a in _dedupe_preserve(raw_aliases) if a.lower() != anchor.original_name.lower()]

    # Only merge metadata fields from permitted sources into permitted canonical records!
    merge_sources = permitted_recs if permitted_recs else cluster

    primary_muscles = _dedupe_preserve(list(anchor.primary_muscles))
    secondary_muscles = _dedupe_preserve(list(anchor.secondary_muscles))
    equipment = _dedupe_preserve(list(anchor.equipment))
    description = anchor.description
    steps = list(anchor.steps)
    mistakes = list(anchor.mistakes)
    difficulty = anchor.difficulty
    translations: dict[str, list[str]] = dict(anchor.translations)

    field_provenance: dict[str, str] = {
        "name": f"{anchor.dataset}:{anchor.source_id}",
        "primary_muscles": f"{anchor.dataset}:{anchor.source_id}" if primary_muscles else "none",
        "secondary_muscles": f"{anchor.dataset}:{anchor.source_id}" if secondary_muscles else "none",
        "equipment": f"{anchor.dataset}:{anchor.source_id}" if equipment else "none",
        "description": f"{anchor.dataset}:{anchor.source_id}" if description else "none",
        "steps": f"{anchor.dataset}:{anchor.source_id}" if steps else "none",
        "difficulty": f"{anchor.dataset}:{anchor.source_id}" if difficulty else "none",
        "translations": f"{anchor.dataset}:{anchor.source_id}" if translations else "none",
        "media": f"{anchor.dataset}:{anchor.source_id}" if anchor.media else "excluded_or_none",
    }

    conflicts: list[str] = []
    merge_notes: list[str] = []

    for other in merge_sources:
        if other is anchor:
            continue
        merge_notes.append(f"merged:{other.dataset}:{other.source_id}")
        if other.primary_muscles and set(other.primary_muscles) != set(anchor.primary_muscles):
            if not primary_muscles:
                primary_muscles = list(other.primary_muscles)
                field_provenance["primary_muscles"] = f"{other.dataset}:{other.source_id}"
            else:
                conflicts.append(
                    f"primary_muscles:{anchor.dataset}={anchor.primary_muscles}_vs_{other.dataset}={other.primary_muscles}"
                )
        for m in other.secondary_muscles:
            if m not in primary_muscles and m not in secondary_muscles:
                secondary_muscles.append(m)
                if field_provenance["secondary_muscles"] == "none":
                    field_provenance["secondary_muscles"] = f"{other.dataset}:{other.source_id}"
        if not equipment and other.equipment:
            equipment = list(other.equipment)
            field_provenance["equipment"] = f"{other.dataset}:{other.source_id}"
        elif other.equipment and set(other.equipment) != set(anchor.equipment):
            conflicts.append(
                f"equipment:{anchor.dataset}={anchor.equipment}_vs_{other.dataset}={other.equipment}"
            )
        if not description and other.description:
            description = other.description
            field_provenance["description"] = f"{other.dataset}:{other.source_id}"
        if not steps and other.steps:
            steps = list(other.steps)
            field_provenance["steps"] = f"{other.dataset}:{other.source_id}"
        if not mistakes and other.mistakes:
            mistakes = list(other.mistakes)
        if not difficulty and other.difficulty:
            difficulty = other.difficulty
            field_provenance["difficulty"] = f"{other.dataset}:{other.source_id}"
        for lang, lang_steps in other.translations.items():
            if lang not in translations:
                translations[lang] = lang_steps
                if field_provenance["translations"] == "none":
                    field_provenance["translations"] = f"{other.dataset}:{other.source_id}"

    # Enforce strict disjoint primary/secondary invariant
    secondary_muscles = [m for m in secondary_muscles if m not in primary_muscles]

    traits = extract_variation_traits(anchor.normalized_name)
    source_refs = [
        SourceRef(
            dataset=r.dataset,
            source_id=r.source_id,
            original_name=r.original_name,
            license=r.license,
            license_status=r.license_status,
            attribution=r.attribution,
        )
        for r in cluster
    ]

    # Attribution combines unique permitted sources
    attributions = _dedupe_preserve([r.attribution for r in merge_sources])
    license_status = "permitted" if permitted_recs else primary_rec.license_status
    verification = "approved" if synaris_anchor else "pending"

    return CanonicalExercise(
        id=ex_id,
        slug=slug,
        name=anchor.original_name,
        normalized_name=anchor.normalized_name,
        aliases=aliases,
        primary_muscles=primary_muscles,
        secondary_muscles=secondary_muscles,
        equipment=equipment,
        pattern=anchor.pattern,
        category=anchor.category,
        difficulty=difficulty,
        mechanics=anchor.mechanics,
        laterality=anchor.laterality or traits["laterality"] or "both",
        metrics=anchor.metrics or ["weight", "reps"],
        position=traits["position"],
        grip=traits["grip"],
        stance=traits["stance"],
        bench_angle=traits["bench_angle"],
        resistance_type="bodyweight" if equipment == ["bw"] else ("elastic" if "band" in equipment else "external"),
        description=description,
        steps=steps,
        mistakes=mistakes,
        safety=anchor.safety,
        variations=list(anchor.variations),
        translations=translations,
        media=anchor.media,  # Only Synaris original SVGs ever survive here
        source=anchor.dataset if not synaris_anchor else "Synaris originals v1",
        source_refs=source_refs,
        field_provenance=field_provenance,
        license=anchor.license,
        license_status=license_status,
        attribution=" | ".join(attributions),
        verification=verification,
        conflicts=conflicts,
        merge_notes=merge_notes,
        preserved_existing_id=preserved,
    )
