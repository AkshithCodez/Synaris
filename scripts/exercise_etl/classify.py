from __future__ import annotations

import re

from .schema import AnimationMeta, CanonicalExercise


def classify_movement_family(ex: CanonicalExercise) -> AnimationMeta:
    """Assign an extensible movement family for future single-character Blender/Three.js animations."""
    n = ex.normalized_name.lower()
    p = set(ex.primary_muscles)

    family = "unclassified"
    pattern = ex.pattern
    mechanics = ex.mechanics

    if ex.category == "Mobility" or re.search(r"\bstretch\b|\bmobility\b|\bcat cow\b|\bankle circle\w*\b|\btoe touch\b", n):
        family, pattern, mechanics = "stretching", pattern or "stretch", mechanics or "other"
    elif ex.category == "Cardio" or re.search(r"\b(treadmill|cycling|bike|rowing machine|ergometer|elliptical|jump rope|jog|run|sprint|burpee|jumping jack)\b", n):
        family, pattern, mechanics = "cardio", pattern or "aerobic", mechanics or "other"
    elif re.search(r"\b(deadlift|romanian deadlift|stiff leg\w*|good morning|hip thrust|glute bridge|kettlebell swing|hyperextension|back extension|rack pull|pull through|hip lift)\b", n):
        family = "deadlift" if ("deadlift" in n or "rack pull" in n) else "hip_hinge"
        pattern, mechanics = pattern or "hinge", mechanics or "compound"
    elif re.search(r"\b(squat|leg press|hack squat|pistol|wall sit)\b", n):
        family, pattern, mechanics = "squat", pattern or "squat", mechanics or "compound"
    elif re.search(r"\b(lunge|split squat|step up|step back)\b", n):
        family, pattern, mechanics = "lunge", pattern or "lunge", mechanics or "compound"
    elif re.search(r"\b(bench press|chest press|push up|floor press|dip)\b", n) or (
        re.search(r"\bpress\b", n) and bool(p & {"pecs", "upperPecs", "lowerPecs"})
    ):
        family, pattern, mechanics = "horizontal_press", pattern or "push", mechanics or "compound"
    elif re.search(r"\b(shoulder press|overhead press|military press|arnold press|pike push|handstand push)\b", n) or (
        re.search(r"\bpress\b", n) and bool(p & {"front", "side"})
    ):
        family, pattern, mechanics = "vertical_press", pattern or "press", mechanics or "compound"
    elif re.search(r"\b(pullover)\b", n):
        family, pattern, mechanics = "pullover", pattern or "pull", mechanics or "compound"
    elif re.search(r"\b(row|face pull)\b", n):
        family, pattern, mechanics = "horizontal_pull", pattern or "row", mechanics or "compound"
    elif re.search(r"\b(pull up|chin up|pulldown|pull down|lat pull)\b", n):
        family, pattern, mechanics = "vertical_pull", pattern or "pull", mechanics or "compound"
    elif re.search(r"\b(calf raise|heel raise|toe raise|donkey calf)\b", n):
        family, pattern, mechanics = "calf_raise", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\b(leg extension|knee extension)\b", n):
        family, pattern, mechanics = "leg_extension", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\b(leg curl|hamstring curl|nordic curl)\b", n):
        family, pattern, mechanics = "leg_curl", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\b(hip abduction|outer thigh|clamshell)\b", n):
        family, pattern, mechanics = "hip_abduction", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\b(hip adduction|inner thigh)\b", n):
        family, pattern, mechanics = "hip_adduction", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\b(reverse fly|rear delt fly|rear fly|reverse pec deck)\b", n):
        family, pattern, mechanics = "rear_delt_fly", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\b(fly|crossover|pec deck)\b", n):
        family, pattern, mechanics = "chest_fly", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\b(external rotation|internal rotation|rotator cuff)\b", n):
        family, pattern, mechanics = "shoulder_rotation", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\bshrug\b", n):
        family, pattern, mechanics = "shrug", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\b(lateral raise|side raise|y raise)\b", n):
        family, pattern, mechanics = "shoulder_abduction", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\b(front raise|shoulder raise)\b", n):
        family, pattern, mechanics = "shoulder_flexion", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\b(curl)\b", n) and ("biceps" in p or "grip" in p or "curl" in n):
        family, pattern, mechanics = "elbow_flexion", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\b(pushdown|pressdown|triceps extension|skull crusher|kickback)\b", n) or (
        re.search(r"\blying extension\b", n) and "triceps" in p
    ):
        family, pattern, mechanics = "elbow_extension", pattern or "isolate", mechanics or "isolation"
    elif re.search(r"\b(farmer carry|suitcase carry|carry|farmers walk)\b", n):
        family, pattern, mechanics = "carry", pattern or "carry", mechanics or "compound"
    elif re.search(r"\b(pallof)\b", n):
        family, pattern, mechanics = "anti_rotation", pattern or "brace", mechanics or "compound"
    elif re.search(r"\b(plank|hollow hold|dead hang|l sit|isometric hold)\b", n):
        family, pattern, mechanics = "static_hold", pattern or "hold", mechanics or "compound"
    elif re.search(r"\b(russian twist|woodchop|rotation|torso twist|twist|side bend)\b", n):
        family, pattern, mechanics = "trunk_rotation", pattern or "rotate", mechanics or "compound"
    elif re.search(r"\b(crunch|sit up|leg raise|knee raise|heel toucher\w*|v up|ab wheel|rollout|rollerout)\b", n):
        family, pattern, mechanics = "trunk_flexion", pattern or "flex", mechanics or "isolation"
    elif re.search(r"\b(clean and press|power clean|hang clean|snatch)\b", n):
        family, pattern, mechanics = "olympic_lift", pattern or "hinge", mechanics or "compound"

    ex.pattern = pattern or "isolate"
    ex.mechanics = mechanics or "other"

    equip_asset = ex.equipment[0] if ex.equipment else None
    availability = "schematic_only" if ex.media else "unavailable"

    ex.animation = AnimationMeta(
        movement_family=family,
        clip_id=None,  # No Blender clips exist yet — never fabricate URLs or IDs
        equipment_asset_id=equip_asset,
        muscle_highlight_ids=list(ex.primary_muscles),
        parameters={
            "equipment": equip_asset,
            "grip": ex.grip,
            "stance": ex.stance,
            "position": ex.position,
            "bench_angle": ex.bench_angle,
            "unilateral": ex.laterality == "one",
            "resistance_type": ex.resistance_type,
        },
        availability_status=availability,
        validation_status="unvalidated",
    )
    return ex.animation
