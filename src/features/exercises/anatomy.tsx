import Link from "next/link";
import { terms, train, type Exercise, type Muscle } from "./model";
type Region = [Muscle, string];
const shared: Region[] = [
  ["side", "M39 46 Q25 44 23 66 L33 62 Z"],
  ["grip", "M20 88 L28 90 Q27 103 13 121 L8 118 Q15 93 20 88Z"],
  ["abductors", "M37 112L42 128L32 150Q29 128 37 112Z"],
  ["calves", "M37 176Q28 193 41 214L46 211Q52 190 45 177Z"],
];
const anterior: Region[] = [
  ["front", "M39 47Q31 55 33 66L39 63L44 50Z"],
  ["upperPecs", "M41 52Q53 47 59 51L59 58L38 60Z"],
  ["pecs", "M38 61L59 59L59 71L42 71Z"],
  ["lowerPecs", "M42 72L59 72L58 76L47 76Z"],
  ["biceps", "M25 66L34 63Q34 81 28 88L20 86Z"],
  ["serratus", "M39 70L47 78L44 92L39 84Z"],
  ["obliques", "M39 86L48 94L50 116L39 107Z"],
  ["abs", "M49 78L59 78L59 114L51 109Z"],
  ["core", "M51 111L59 116L59 127L54 123Z"],
  ["hipFlexors", "M37 110L50 116L53 127L42 124Z"],
  ["adductors", "M47 126L58 132L54 157Z"],
  ["quads", "M42 126Q29 146 38 169L50 166L53 160L45 126Z"],
];
const posterior: Region[] = [
  ["traps", "M60 35L42 46L59 68Z"],
  ["rear", "M41 48L32 62L47 61Z"],
  ["cuff", "M33 64L46 63L41 72Z"],
  ["triceps", "M24 65L33 66L28 88L20 86Z"],
  ["upperBack", "M43 49L58 69L46 75L42 72L49 62Z"],
  ["midBack", "M47 77L59 70L59 92Z"],
  ["lats", "M36 71L46 77L55 93L46 103Z"],
  ["lowerBack", "M48 104L59 94L59 112L43 114Z"],
  ["glutes", "M37 119Q45 112 59 114L58 135Q48 143 36 132Z"],
  ["hams", "M33 135Q44 143 57 138L50 172L38 170Z"],
];
const backTargets = new Set<Muscle>([
  "lats",
  "upperBack",
  "midBack",
  "lowerBack",
  "glutes",
  "hams",
  "calves",
  "traps",
  "triceps",
  "rear",
  "cuff",
]);
function Figure({
  exercise: e,
  back,
}: {
  exercise: Pick<Exercise, "primary_muscles" | "secondary_muscles">;
  back: boolean;
}) {
  function color(id: Muscle) {
    if (e.primary_muscles.includes(id)) return "#b991ff";
    if (e.secondary_muscles.includes(id)) return "#59ded1";
    return "#555468";
  }
  return (
    <svg viewBox="0 0 120 236" className="h-full w-auto" aria-hidden>
      <defs />
      <ellipse cx="60" cy="19" rx="12" ry="16" fill="#656378" />
      {[false, true].map((mirror) => (
        <g
          key={String(mirror)}
          transform={mirror ? "translate(120 0) scale(-1 1)" : undefined}
        >
          <path
            fill="#414153"
            d="M60 27H54L52 39L30 48L23 58L18 88L7 117L2 127L5 137L10 136L15 124L29 102L34 83L39 104L32 126L31 146L36 172L33 191L42 220L35 228L35 232H51L49 193L51 173L59 139L60 138Z"
          />
          {shared.concat(back ? posterior : anterior).map(([id, d]) => (
            <path
              key={id}
              d={d}
              stroke="#191826"
              strokeWidth=".85"
              strokeLinejoin="round"
              fill={color(id)}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
export function Anatomy({
  exercise: e,
  mini = false,
}: {
  exercise: Pick<Exercise, "primary_muscles" | "secondary_muscles">;
  mini?: boolean;
}) {
  if (mini)
    return (
      <div className="grid h-[78px] w-14 shrink-0 place-items-center rounded-xl bg-[#242334] py-1.5">
        <Figure exercise={e} back={backTargets.has(e.primary_muscles[0]!)} />
      </div>
    );
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-display text-xl font-bold">Muscle map</h2>
      <div className="my-6 flex justify-evenly">
        {[false, true].map((back) => (
          <div
            key={String(back)}
            className="text-center text-xs text-muted-foreground"
          >
            <div className="mb-2 h-48">
              <Figure exercise={e} back={back} />
            </div>
            {back ? "Rear" : "Front"}
          </div>
        ))}
      </div>
      {(["primary_muscles", "secondary_muscles"] as const).map((key, i) => (
        <div key={key} className="mt-3">
          <p
            className="text-sm font-semibold"
            style={{ color: i ? "#59ded1" : "#c6aaff" }}
          >
            {i ? "Secondary" : "Primary"}
          </p>
          {e[key].map((k) => (
            <Link
              key={k}
              href={train({ muscle: k })}
              className="mr-3 inline-block py-2 text-sm underline decoration-border underline-offset-4 hover:text-accent"
            >
              {terms.muscles[k]}
            </Link>
          ))}
          {!e[key].length && (
            <p className="text-sm text-muted-foreground">None specified</p>
          )}
        </div>
      ))}
      <p className="mt-3 text-xs text-muted-foreground">
        Schematic regions, not activation intensity.
      </p>
    </section>
  );
}
