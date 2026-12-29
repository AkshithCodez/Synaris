import { isReservedUsername } from "@/lib/auth-validation";

export const goals = [
  "Fat loss",
  "Muscle gain",
  "Body recomposition",
  "Strength",
  "Endurance",
  "Maintenance",
  "General fitness",
] as const;
export const equipment = [
  "Bodyweight",
  "Dumbbell",
  "Barbell",
  "Cable",
  "Machine",
  "Smith machine",
  "Kettlebell",
  "Resistance band",
  "Mat",
  "Pull-up bar",
  "Cardio equipment",
  "Other",
] as const;
export const levels = ["Beginner", "Intermediate", "Advanced"] as const;
export const diets = [
  "No preference",
  "Vegetarian",
  "Vegan",
  "Eggetarian",
  "Non-vegetarian",
  "Other",
] as const;
export const notes = {
  food_restrictions: "Food restrictions",
  allergies: "Food allergies",
  exercise_restrictions: "Exercise restrictions",
  injuries: "Injuries or limitations",
};
type Notes = Record<keyof typeof notes, string>;
type Fitness = Notes & {
  age: number;
  height_cm: number;
  weight_kg: number;
  target_kg: number | null;
  units: "metric" | "imperial";
  experience: string;
  goals: string[];
  equipment: string[];
  duration_min: number;
  diet: string;
  zone: string;
  completed_at: string;
};
export type Profile = {
  username: string | null;
  display_name: string | null;
  discoverable: boolean;
  revision: number;
  fitness: Fitness | null;
  current_days: number | null;
  next_days: number | null;
  next_week: string | null;
};
export type Draft = Notes & {
  username: string;
  display_name: string;
  discoverable: boolean;
  age: string;
  height: string;
  weight: string;
  target: string;
  units: Fitness["units"];
  experience: string;
  goals: string[];
  equipment: string[];
  days: string;
  duration: string;
  diet: string;
  zone: string;
};
export type Issue = { step: number; message: string };
const rounded = (n: number) => Math.round(n * 100) / 100;
export function changeUnits(d: Draft): Draft {
  const factor = d.units === "metric" ? -1 : 1;
  const scale = (s: string, r: number) =>
    s ? String(rounded(Number(s) * r ** factor)) : "";
  return {
    ...d,
    units: d.units === "metric" ? "imperial" : "metric",
    height: scale(d.height, 2.54),
    weight: scale(d.weight, 0.45359237),
    target: scale(d.target, 0.45359237),
  };
}
export function draftFor(p: Profile): Draft {
  const f = p.fitness;
  const d: Draft = {
    username: p.username ?? "",
    display_name: p.display_name ?? "",
    discoverable: p.discoverable,
    age: String(f?.age ?? ""),
    height: String(f?.height_cm ?? ""),
    weight: String(f?.weight_kg ?? ""),
    target: String(f?.target_kg ?? ""),
    units: "metric",
    experience: f?.experience ?? "",
    goals: f?.goals ?? [],
    equipment: f?.equipment ?? [],
    days: String(p.next_days ?? p.current_days ?? ""),
    duration: String(f?.duration_min ?? ""),
    diet: f?.diet ?? "No preference",
    food_restrictions: f?.food_restrictions ?? "",
    allergies: f?.allergies ?? "",
    exercise_restrictions: f?.exercise_restrictions ?? "",
    injuries: f?.injuries ?? "",
    zone: f?.zone ?? "",
  };
  return f?.units === "imperial" ? changeUnits(d) : d;
}
export function toPayload(d: Draft) {
  const metric = d.units === "imperial" ? changeUnits(d) : d;
  return {
    username: d.username.trim().toLowerCase(),
    display_name: d.display_name.trim(),
    discoverable: d.discoverable,
    age: Number(d.age),
    height_cm: rounded(Number(metric.height)),
    weight_kg: rounded(Number(metric.weight)),
    target_kg: metric.target ? rounded(Number(metric.target)) : null,
    units: d.units,
    experience: d.experience,
    goals: d.goals,
    equipment: d.equipment,
    days: Number(d.days),
    duration_min: Number(d.duration),
    diet: d.diet,
    food_restrictions: d.food_restrictions.trim(),
    allergies: d.allergies.trim(),
    exercise_restrictions: d.exercise_restrictions.trim(),
    injuries: d.injuries.trim(),
    zone: d.zone,
  };
}
export function validate(d: Draft): Issue | null {
  if (
    !d ||
    typeof d !== "object" ||
    typeof d.discoverable !== "boolean" ||
    ![
      "username",
      "display_name",
      "age",
      "height",
      "weight",
      "target",
      "units",
      "experience",
      "days",
      "duration",
      "diet",
      "zone",
      ...Object.keys(notes),
    ].every(
      (k) =>
        typeof d[k as keyof Draft] === "string" &&
        String(d[k as keyof Draft]).length <= 500,
    )
  )
    return { step: 0, message: "Check the form and try again." };
  if (!/^[a-z][a-z0-9_]{2,23}$/i.test(d.username.trim()))
    return {
      step: 0,
      message:
        "Start your username with a letter. Use 3–24 letters, digits or underscores.",
    };
  if (isReservedUsername(d.username))
    return {
      step: 0,
      message: "That username is reserved. Please choose another.",
    };
  if (
    !d.display_name.trim() ||
    d.display_name.trim().length > 64 ||
    /\p{Cc}/u.test(d.display_name)
  )
    return { step: 0, message: "Enter a display name of up to 64 characters." };
  const between = (s: string, min: number, max: number) =>
    /^\d+$/.test(s) && +s >= min && +s <= max;
  if (!between(d.age, 13, 120))
    return {
      step: 1,
      message: "Enter an age between 13 and 120 in whole years.",
    };
  if (
    !["metric", "imperial"].includes(d.units) ||
    ![d.height, d.weight, ...(d.target ? [d.target] : [])].every((v) =>
      /^\d+(\.\d{1,2})?$/.test(v),
    )
  )
    return {
      step: 1,
      message: "Enter height and weight with at most two decimal places.",
    };
  const p = toPayload(d);
  if (p.height_cm < 50 || p.height_cm > 300)
    return {
      step: 1,
      message:
        "Check your height and selected units (50–300 cm or equivalent).",
    };
  if ([p.weight_kg, p.target_kg].some((w) => w !== null && (w < 10 || w > 700)))
    return {
      step: 1,
      message: "Check your weights and units (10–700 kg or equivalent).",
    };
  const validList = (items: string[], all: readonly string[]) =>
    Array.isArray(items) &&
    items.length > 0 &&
    items.length <= all.length &&
    new Set(items).size === items.length &&
    items.every((v) => all.includes(v));
  if (!validList(d.goals, goals))
    return { step: 2, message: "Choose at least one fitness goal." };
  if (
    d.goals.includes("Maintenance") &&
    (d.goals.includes("Fat loss") || d.goals.includes("Muscle gain"))
  )
    return {
      step: 2,
      message: "Choose maintenance separately from fat loss or muscle gain.",
    };
  if (!levels.some((v) => v === d.experience))
    return { step: 2, message: "Choose your experience level." };
  if (!between(d.days, 3, 7) || !between(d.duration, 5, 300))
    return {
      step: 3,
      message: "Select 3–7 days and enter 5–300 minutes per session.",
    };
  if (!validList(d.equipment, equipment))
    return { step: 3, message: "Choose available equipment or Bodyweight." };
  if (!diets.some((v) => v === d.diet))
    return { step: 4, message: "Choose a dietary preference." };
  return null;
}
