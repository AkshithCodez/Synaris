import terms from "./taxonomy.json" with { type: "json" };
import type { Profile } from "@/features/profile/model";
export { terms };
export type Muscle = keyof typeof terms.muscles;
export type Gear = keyof typeof terms.equipment;
export type Media = {
  format: "svg" | "gif" | "webm" | "mp4" | "png" | "jpg" | "webp";
  animated: boolean;
  url: string;
  poster: string;
  source: string;
  license: string;
  attribution: string;
  status: string;
};
export type Exercise = {
  id: string;
  name: string;
  primary_muscles: Muscle[];
  secondary_muscles: Muscle[];
  equipment: Gear[];
  pattern: keyof typeof terms.patterns;
  category: keyof typeof terms.categories;
  difficulty: keyof typeof terms.difficulty;
  mechanics: keyof typeof terms.mechanics;
  favorite: boolean;
  personal: boolean;
  verification?: "approved" | "pending" | "personal";
  instructions_status?: "verified" | "pending_review" | "pending";
};
export type Related = Pick<
  Exercise,
  | "id"
  | "name"
  | "equipment"
  | "pattern"
  | "difficulty"
  | "primary_muscles"
  | "favorite"
> & { variation: boolean };
export type Detail = Exercise & {
  description: string;
  aliases: string[];
  laterality: keyof typeof terms.laterality;
  metrics: (keyof typeof terms.metrics)[];
  steps: string[];
  mistakes: string[];
  safety: string;
  notes: string;
  revision: number;
  related: Related[];
  media: Media | null;
  source: string;
  license: string;
  attribution: string;
};
export type Page = { items: Exercise[]; total: number };
export type Filters = Record<string, string>;
export type CatalogRPC = {
  browse_exercises: { Args: { filters: Filters }; Returns: Page };
  exercise_detail: { Args: { target: string }; Returns: Detail | null };
  mark_exercise: {
    Args: { target: string; kind: "star" | "unstar" | "view" };
    Returns: undefined;
  };
  write_custom_exercise: {
    Args: { payload: Record<string, string | string[] | number | boolean> };
    Returns: string;
  };
};
export const facets = {
  muscle: ["Muscle", terms.muscles],
  gear: ["Equipment", terms.equipment],
  difficulty: ["Difficulty", terms.difficulty],
  pattern: ["Movement", terms.patterns],
  category: ["Category", terms.categories],
  mechanics: ["Mechanics", terms.mechanics],
} as const;
export const scopes = {
  all: "All",
  favorites: "Favorites",
  recent: "Recent",
  mine: "My exercises",
};
export const sorts = {
  name: "Name A–Z",
  difficulty: "Difficulty",
  newest: "Newest",
};
export const exerciseId = (s: string) => /^[a-z0-9-]{1,80}$/.test(s);
export function filtersFor(
  params: Record<string, string | string[] | undefined>,
) {
  const result: Filters = {};
  for (const [key, [, choices]] of Object.entries({
    ...facets,
    scope: ["Scope", scopes] as const,
    sort: ["Sort", sorts] as const,
  })) {
    const v = params[key];
    if (typeof v === "string" && Object.hasOwn(choices, v)) result[key] = v;
  }
  if (typeof params.q === "string" && params.q.trim())
    result.q = params.q.trim().slice(0, 100);
  if (typeof params.page === "string" && /^[1-9]\d{0,3}$/.test(params.page))
    result.page = params.page;
  return result;
}
export function train(filters: Filters, patch: Filters = {}) {
  const params = new URLSearchParams(
    Object.entries({ ...filters, ...patch }).filter(([, v]) => v),
  );
  return "/train" + (params.size ? "?" + params : "");
}
const profileGear: Record<Gear, string> = {
  db: "Dumbbell",
  bar: "Barbell",
  cable: "Cable",
  stack: "Selectorized machine",
  plate: "Plate-loaded machine",
  smith: "Smith machine",
  kb: "Kettlebell",
  band: "Resistance band",
  bw: "Bodyweight",
  cardio: "Cardio equipment",
  bench: "Bench",
  rail: "Pull-up bar",
  assist: "Assisted machine",
  mat: "Mat",
  other: "Other equipment",
};
export function alternatives(
  ex: Detail,
  fitness: Pick<
    NonNullable<Profile["fitness"]>,
    "injuries" | "exercise_restrictions" | "equipment" | "experience"
  > | null,
) {
  if (
    !fitness ||
    fitness.injuries.trim() ||
    fitness.exercise_restrictions.trim()
  )
    return null;
  const difficulty = { easy: 1, mid: 2, hard: 3, unknown: 4 };
  const limit = Math.min(
    difficulty[ex.difficulty] === 4 ? 3 : difficulty[ex.difficulty],
    fitness.experience === "Advanced"
      ? 3
      : fitness.experience === "Intermediate"
        ? 2
        : 1,
  );
  return ex.related
    .flatMap((r) => {
      const shared = r.primary_muscles.find(
        (m) => ex.primary_muscles.includes(m) && m !== "full",
      );
      if (
        !shared ||
        r.pattern !== ex.pattern ||
        difficulty[r.difficulty] > limit ||
        !r.equipment.every(
          (g) =>
            g === "bw" ||
            (!["other"].includes(g) &&
              fitness.equipment.includes(profileGear[g])),
        )
      )
        return [];
      return [
        {
          ...r,
          reason:
            terms.muscles[shared] +
            " · " +
            terms.patterns[r.pattern] +
            " · " +
            terms.difficulty[r.difficulty] +
            (r.favorite ? " · Favorite" : ""),
        },
      ];
    })
    .sort((a, b) => Number(!!b.favorite) - Number(!!a.favorite))
    .slice(0, 3);
}
