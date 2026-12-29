# Recommendation and ML plan

Start with explainable rules and compare models to those baselines on permissioned, held-out users. Use the same consent, version and review envelope for all suggestions. Record model or rule version, allowed inputs, limitations, reasons, corrections and user choice. No direct writes to fitness or economy. Do not send health data to a provider by default.

| Module | Method and user contract | Evaluation gate |
|---|---|---|
| Workout generator | Filter reviewed movements by limitations, experience, goals, equipment, duration, commitment and preferences. Use history and optional recovery to propose editable days. Explain exclusions. | Constraint violations block release. Compare edit rate and feasibility to templates. |
| Overload | Compare like-for-like load, reps, RPE, RIR and recent trend. Offer hold, reduce or small reviewed progression with reason. | Expert review, abstain on sparse or conflicting data. No XP link. |
| Plateau | Require repeated comparable sessions over reviewed window. Exclude interruptions and plan changes. | Compare false alerts against labelled fluctuations and a no-change baseline. |
| Recovery | Optional sleep, soreness, energy, fatigue, stress and workload inform conservative continue, substitute, ease, rest or deload options. | Test missing fields and pause overrides. No diagnosis. |
| Indian meal planner | Reviewed BMR/TDEE and macro estimates only after population and safety review. Apply allergies, restrictions, regional tastes, budget, availability and preferences before ranking. Recalculate shopping list after edits. | Block unknown allergens and unsafe targets. Compare cost, coverage and substitutions with reviewed plans. |
| Natural language and voice | Parse movement, count, units, load and reps to a draft. Confirm ambiguous and voice records before save. | Per-field accuracy across accents, units and mixed languages, measure corrections. |
| Food photo | Detect, classify, estimate portion and nutrients, ask about hidden ingredients and let user correct. | Evaluate regional mixed dishes and portion error, display uncertainty and offer manual entry. |
| Form feedback | Benchmark on-device MediaPipe Pose or MoveNet with appropriate runtime. Use landmarks, angles, range, phases and consistency to count squats, push-ups, curls and lunges. | Validate each movement, body diversity, camera positions, occlusion, latency, rep error and false cues before expanding. Abstain on low confidence. No safety guarantee. |

Prefer ephemeral on-device processing. Require separate explicit consent for upload and storage. Never store camera footage by default. Consider FastAPI only for measured Python inference needs after model license, retention and service review. Provide manual alternatives and a kill switch. No model can certify activity or clear injury.
