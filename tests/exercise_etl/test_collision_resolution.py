from __future__ import annotations

from scripts.exercise_etl.collision_resolution import (
    evaluate_biomechanical_decision,
    rank_canonical_pair,
    resolve_collision_pairs,
)
from scripts.exercise_etl.taxonomy import load_taxonomy


def _ex(
    id_: str,
    name: str,
    *,
    source: str = "dataset_1",
    preserved: bool = False,
    equipment: list[str] | None = None,
    steps: list[str] | None = None,
    difficulty: str = "unknown",
    instructions_status: str = "pending",
    aliases: list[str] | None = None,
    description: str = "",
) -> dict:
    return {
        "id": id_,
        "name": name,
        "source": source,
        "preserved_existing_id": preserved,
        "equipment": equipment if equipment is not None else [],
        "steps": steps if steps is not None else [],
        "difficulty": difficulty,
        "instructions_status": instructions_status,
        "aliases": aliases if aliases is not None else [],
        "description": description,
        "primary_muscles": ["chest"],
        "secondary_muscles": [],
        "category": "strength",
        "pattern": None,
        "mechanics": None,
        "position": None,
        "grip": None,
        "stance": None,
        "bench_angle": None,
        "laterality": None,
        "translations": {},
    }


def test_canonical_priority_order():
    # 1. Synaris original always beats dirty/clean external
    orig = _ex("z-orig", "Push-up", source="Synaris originals v1", preserved=True, instructions_status="verified")
    ext = _ex("a-ext", "Push-up", source="dataset_2", steps=["do pushup"], instructions_status="pending_review")
    can, dup = rank_canonical_pair(ext, orig, ext["name"], orig["name"])
    assert can["id"] == "z-orig" and dup["id"] == "a-ext"

    # 2. User references beat clean name / metadata when neither is original
    a_ref = _ex("z-ref", "30 Chest Bench Press", source="dataset_1")
    b_noref = _ex("a-noref", "Bench Press", source="dataset_2", steps=["press"], instructions_status="pending_review")
    can, _ = rank_canonical_pair(a_ref, b_noref, a_ref["name"], b_noref["name"], user_refs={"z-ref": 5})
    assert can["id"] == "z-ref"

    # 3. Clean display name beats dirty prefixed name regardless of ID sort order
    dirty_id_first = _ex("30-arms-curl", "30 Arms Curl", source="dataset_1")
    clean_id_second = _ex("zz-curl", "Curl", source="dataset_1")
    can, _ = rank_canonical_pair(dirty_id_first, clean_id_second, dirty_id_first["name"], clean_id_second["name"])
    assert can["id"] == "zz-curl"

    # 4. Metadata completeness beats sparse record with same clean name
    sparse = _ex("a-sparse", "Bench Press", source="dataset_1")
    rich = _ex("z-rich", "Bench Press", source="dataset_1", steps=["lower", "press"], difficulty="mid", description="desc")
    can, _ = rank_canonical_pair(sparse, rich, sparse["name"], rich["name"])
    assert can["id"] == "z-rich"

    # 5. Lexicographical ID used only as final tie-breaker
    tie_a = _ex("a-tie", "Row", source="dataset_1")
    tie_b = _ex("b-tie", "Row", source="dataset_1")
    can, _ = rank_canonical_pair(tie_b, tie_a, tie_b["name"], tie_a["name"])
    assert can["id"] == "a-tie"


def test_biomechanical_missing_metadata_and_equipment_rules():
    tax = load_taxonomy()

    # Missing position is NOT proof of a distinct position
    a = _ex("a", "Barbell leg raise", equipment=["bar"])
    b = _ex("b", "Seated barbell leg raise", equipment=["bar"])
    decision, reason = evaluate_biomechanical_decision(a, b, a["name"], b["name"], tax)
    assert decision == "soft_archive_duplicate"
    assert "missing_position" in reason

    # Explicit conflicting positions remain distinct
    c = _ex("c", "Standing shoulder press", equipment=["db"])
    d = _ex("d", "Seated shoulder press", equipment=["db"])
    decision, reason = evaluate_biomechanical_decision(c, d, c["name"], d["name"], tax)
    assert decision == "preserve_distinct_variation"
    assert "different_position" in reason

    # Missing equipment is NOT proof of a distinct exercise
    e = _ex("e", "Cable curl", equipment=[])
    f = _ex("f", "Cable curl", equipment=["cable"])
    decision, reason = evaluate_biomechanical_decision(e, f, e["name"], f["name"], tax)
    assert decision == "soft_archive_duplicate"

    # Overlapping/superset equipment routes to manual_review
    g = _ex("g", "Barbell hip thrust", equipment=["bar"])
    h = _ex("h", "Barbell hip thrust", equipment=["bar", "bw"])
    decision, reason = evaluate_biomechanical_decision(g, h, g["name"], h["name"], tax)
    assert decision == "manual_review"
    assert "equipment_taxonomy_inconsistency" in reason

    # Disjoint primary equipment preserves distinct variation
    i = _ex("i", "Leg press", equipment=["plate"])
    j = _ex("j", "Leg press", equipment=["stack"])
    decision, reason = evaluate_biomechanical_decision(i, j, i["name"], j["name"], tax)
    assert decision == "preserve_distinct_variation"
    assert "different_equipment" in reason


def test_transitive_conflict_prevention_and_clean_canonical_aliases():
    tax = load_taxonomy()
    # A has no equipment, B has bar, C has db -> A+B merge, then C must NOT merge into A+B!
    ex_a = _ex("a", "Press", source="dataset_2", steps=["step"], instructions_status="pending_review", equipment=[])
    ex_b = _ex("b", "Press", source="dataset_1", equipment=["bar"])
    ex_c = _ex("c", "Press", source="dataset_1", equipment=["db"])

    res = resolve_collision_pairs(
        [ex_a, ex_b, ex_c],
        [("a", "b", "Press", "test"), ("a", "c", "Press", "test")],
        tax,
    )
    decisions = {r["duplicate_id"]: r["decision"] for r in res["resolutions"]}
    assert decisions["b"] == "soft_archive_duplicate"
    assert decisions["c"] == "preserve_distinct_variation"
    assert res["archived_ids"] == ["b"]

    # Dirty canonical with higher user references keeps ID; when duplicate owns the exact target name,
    # unique-index guard avoids 23505 collision while deduplicating aliases case-insensitively.
    can_dirty = _ex(
        "30-arms-skull",
        "30 Arms Skullcrusher",
        source="dataset_2",
        steps=["lower bar"],
        instructions_status="pending_review",
        aliases=["30 Arms Skullcrusher", "skullcrusher"],
    )
    dup_clean = _ex("dup-skull", "Skullcrusher", source="dataset_1", aliases=["SKULLCRUSHER"])
    res2 = resolve_collision_pairs(
        [can_dirty, dup_clean],
        [("30-arms-skull", "dup-skull", "Skullcrusher", "test")],
        tax,
        user_refs={"30-arms-skull": 3},
    )
    assert res2["archived_ids"] == ["dup-skull"]
    assert res2["proj_name"]["30-arms-skull"] == "30 Arms Skullcrusher"
    lower_aliases = [al.lower() for al in res2["proj_aliases"]["30-arms-skull"]]
    assert len(lower_aliases) == len(set(lower_aliases))
    assert "30 arms skullcrusher" not in lower_aliases
    assert "skullcrusher" in lower_aliases

    # When clean target name is NOT taken by another catalog row, canonical receives clean display name
    can_free = _ex("30-arms-ez", "30 Arms EZ Curl", source="dataset_2", steps=["curl"])
    dup_free = _ex("ez-alt", "EZ-bar curl", source="dataset_1")
    res3 = resolve_collision_pairs(
        [can_free, dup_free],
        [("30-arms-ez", "ez-alt", "EZ Curl", "test")],
        tax,
        user_refs={"30-arms-ez": 3},
    )
    assert res3["archived_ids"] == ["ez-alt"]
    assert res3["proj_name"]["30-arms-ez"] == "EZ Curl"
    assert "30 Arms EZ Curl" in res3["proj_aliases"]["30-arms-ez"]
