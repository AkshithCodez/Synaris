"use client";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import {
  ArrowLeft,
  ArrowRight,
  AtSign,
  Check,
  ChevronDown,
  Dumbbell,
  HeartPulse,
  LockKeyhole,
  Plus,
  Ruler,
  Target,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { checkUsername, save } from "./actions";
import {
  changeUnits,
  diets,
  draftFor,
  equipment,
  goals,
  levels,
  notes,
  validate,
  type Draft,
  type Profile,
} from "./model";

const steps = [
  {
    label: "Identity",
    icon: UserRound,
    title: "Make it yours",
    description: "Choose how you’ll appear in Synaris.",
  },
  {
    label: "Measurements",
    icon: Ruler,
    title: "Your starting point",
    description: "These numbers stay private. You can update them anytime.",
  },
  {
    label: "Goals",
    icon: Target,
    title: "What drives you?",
    description: "Choose one or more goals that fit together.",
  },
  {
    label: "Routine",
    icon: Dumbbell,
    title: "Plan your week",
    description:
      "Pick a rhythm you can sustain. Rest days count as part of the plan.",
  },
  {
    label: "Preferences",
    icon: HeartPulse,
    title: "Food & movement",
    description:
      "Share only what you’re comfortable saving. These details are private.",
  },
] as const;
const field =
  "mt-2 w-full rounded-xl border border-[#595669] bg-background px-4 py-3 text-base font-normal text-foreground placeholder:text-[#938fa7]";
const choice =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#565266] bg-background px-3 min-h-12 text-sm font-medium hover:border-accent aria-pressed:border-accent aria-pressed:bg-[#302049] aria-pressed:text-[#dfcaff]";
function Choices({
  label,
  items,
  selected,
  onPick,
  multi = false,
}: {
  label: string;
  items: readonly string[];
  selected: string[];
  onPick: (item: string) => void;
  multi?: boolean;
}) {
  return (
    <fieldset>
      <legend className="mb-3 font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            type="button"
            key={item}
            className={choice}
            aria-pressed={selected.includes(item)}
            onClick={() => onPick(item)}
          >
            {multi &&
              (selected.includes(item) ? (
                <Check size={16} aria-hidden />
              ) : (
                <Plus size={16} aria-hidden className="text-muted-foreground" />
              ))}
            {item}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function ProfileEditor({
  profile,
  owner,
}: {
  profile: Profile;
  owner: string;
}) {
  const [d, setDraft] = useState(() => draftFor(profile));
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const [availability, setAvailability] = useState<{
    available: boolean | null;
    message: string;
  } | null>(null);
  const [checkingName, setCheckingName] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const edit = !!profile.fitness;
  const current = steps[step]!;
  const metric = d.units === "metric";
  function update(patch: Partial<Draft>) {
    setDraft({ ...d, ...patch });
    setError("");
  }
  function toggle(k: "goals" | "equipment", v: string) {
    const old = d[k];
    update({ [k]: old.includes(v) ? old.filter((a) => a !== v) : [...old, v] });
  }
  function go(index: number, message = "") {
    setStep(index);
    setError(message);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
  function submit() {
    if (busy) return;
    const issue = validate(d);
    if (issue && issue.step <= step) {
      go(issue.step, issue.message);
      return;
    }
    if (step < 4) {
      go(step + 1);
      return;
    }
    start(async () => {
      const result = await save(
        {
          ...d,
          zone:
            d.zone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        },
        profile.revision,
        owner,
      );
      go(result.step, result.message);
    });
  }
  function numberInput(
    k: "age" | "height" | "weight" | "target" | "duration",
    label: string,
    unit: string,
  ) {
    return (
      <label className="block font-medium">
        {label}
        <span className="relative block">
          <input
            className={cn(field, "pr-16")}
            name={k}
            inputMode={k === "age" || k === "duration" ? "numeric" : "decimal"}
            maxLength={7}
            value={d[k]}
            required={k !== "target"}
            onChange={(e) => update({ [k]: e.target.value.replace(",", ".") })}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute right-4 top-1/2 mt-1 text-sm text-muted-foreground -translate-y-1/2"
          >
            {unit}
          </span>
          <span className="sr-only"> ({unit})</span>
        </span>
      </label>
    );
  }
  return (
    <div className="mx-auto max-w-5xl px-5 pb-16 pt-6 lg:grid lg:grid-cols-[17rem_1fr] lg:gap-14 lg:pt-12">
      <aside aria-label="Setup progress">
        <div className="hidden overflow-hidden rounded-2xl border border-secondary bg-card lg:block">
          <div className="h-40 bg-[url(/ascent.svg)] bg-cover bg-position-[center_40%]" />
          <ol className="space-y-1 p-4">
            {steps.map(({ label, icon: Icon }, i) => (
              <li key={label} aria-current={step === i ? "step" : undefined}>
                <button
                  type="button"
                  disabled={busy || (!edit && i >= step)}
                  onClick={() => go(i)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg p-3 text-left text-sm font-medium text-muted-foreground enabled:hover:bg-secondary disabled:cursor-default",
                    step === i && "bg-[#2b2043] text-[#dfcbff]",
                  )}
                >
                  <Icon aria-hidden size={18} />
                  {label}
                  {i < step && (
                    <Check
                      className="ml-auto text-accent"
                      size={16}
                      aria-hidden
                    />
                  )}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </aside>
      <main id="content" className="mx-auto w-full max-w-xl">
        <div className="flex items-center justify-between text-xs font-semibold tracking-[.14em] text-accent uppercase">
          <span>{edit ? "Edit profile" : "Profile setup"}</span>
          <span>Step {step + 1} of 5</span>
        </div>
        <div aria-hidden className="mt-3 mb-7 flex gap-1.5">
          {steps.map(({ label }, i) => (
            <span
              key={label}
              className={cn(
                "h-1 flex-1 rounded-full",
                i <= step ? "bg-accent" : "bg-secondary",
              )}
            />
          ))}
        </div>
        <h1
          ref={heading}
          tabIndex={-1}
          className="font-display text-[clamp(1.85rem,5vw,2.5rem)] leading-tight font-bold tracking-tight focus:outline-none"
        >
          {current.title}
        </h1>
        <p className="mt-2 text-[15px] leading-6 text-muted-foreground">
          {current.description}
        </p>
        <form
          noValidate
          className="mt-7"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <fieldset disabled={busy} className="min-w-0 space-y-6">
            {step === 0 && (
              <>
                <label className="block font-medium">
                  Display name
                  <input
                    autoComplete="nickname"
                    className={field}
                    required
                    maxLength={64}
                    value={d.display_name}
                    placeholder="Your name"
                    onChange={(e) => update({ display_name: e.target.value })}
                  />
                </label>
                <div>
                  <label className="block font-medium">
                    Username
                    <span className="relative block">
                      <AtSign
                        className="absolute top-6 left-4 text-muted-foreground"
                        aria-hidden
                        size={18}
                      />
                      <input
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        className={cn(field, "pl-11")}
                        required
                        maxLength={24}
                        value={d.username}
                        placeholder="your_handle"
                        aria-describedby="handle-tip"
                        onChange={(e) => {
                          update({ username: e.target.value.toLowerCase() });
                          setAvailability(null);
                        }}
                      />
                    </span>
                  </label>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <p
                      id="handle-tip"
                      className="text-sm text-muted-foreground"
                    >
                      3–24 characters. Start with a letter, then use letters,
                      numbers or underscores.
                    </p>
                    <button
                      type="button"
                      disabled={checkingName || !d.username.trim()}
                      onClick={async () => {
                        setCheckingName(true);
                        try {
                          setAvailability(await checkUsername(d.username));
                        } finally {
                          setCheckingName(false);
                        }
                      }}
                      className="min-h-9 shrink-0 rounded-lg border border-border px-3 text-xs font-medium text-accent hover:border-accent disabled:opacity-50"
                    >
                      {checkingName ? "Checking…" : "Check availability"}
                    </button>
                  </div>
                  {availability && (
                    <p
                      aria-live="polite"
                      className={cn(
                        "mt-1.5 text-sm",
                        availability.available === true
                          ? "text-[#62df98]"
                          : availability.available === false
                            ? "text-destructive"
                            : "text-muted-foreground",
                      )}
                    >
                      {availability.message}
                    </p>
                  )}
                </div>
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-card p-4">
                  <UsersRound
                    className="mt-0.5 shrink-0 text-accent"
                    size={20}
                    aria-hidden
                  />
                  <span>
                    <span className="font-semibold">Allow username lookup</span>
                    <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                      Members who know your exact username can see your handle
                      and display name only.
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    role="switch"
                    className="mt-1 size-5 shrink-0 accent-primary"
                    checked={d.discoverable}
                    onChange={(e) => update({ discoverable: e.target.checked })}
                  />
                </label>
              </>
            )}
            {step === 1 && (
              <>
                <Choices
                  label="Measurement units"
                  items={["Metric", "Imperial"]}
                  selected={[metric ? "Metric" : "Imperial"]}
                  onPick={(v) => {
                    if ((v === "Metric") !== metric) update(changeUnits(d));
                  }}
                />
                <div className="grid grid-cols-2 gap-4">
                  {numberInput("age", "Age", "years")}
                  {numberInput("height", "Height", metric ? "cm" : "in")}
                </div>
                {numberInput("weight", "Current weight", metric ? "kg" : "lb")}
                {numberInput(
                  "target",
                  "Target weight (optional)",
                  metric ? "kg" : "lb",
                )}
              </>
            )}
            {step === 2 && (
              <>
                <Choices
                  label="Fitness goals"
                  items={goals}
                  selected={d.goals}
                  onPick={(v) => toggle("goals", v)}
                  multi
                />
                <p className="text-sm text-muted-foreground">
                  Maintenance can be combined with performance goals. Choose it
                  separately from fat loss and muscle gain.
                </p>
                <Choices
                  label="Experience"
                  items={levels}
                  selected={[d.experience]}
                  onPick={(v) => update({ experience: v })}
                />
              </>
            )}
            {step === 3 && (
              <>
                <fieldset>
                  <legend className="mb-3 font-medium">
                    Workout days per week
                  </legend>
                  <div className="grid grid-cols-5 gap-2">
                    {[3, 4, 5, 6, 7].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-label={n + " days"}
                        aria-pressed={d.days === String(n)}
                        onClick={() => update({ days: String(n) })}
                        className={choice}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  {edit && (
                    <p className="mt-3 text-sm text-muted-foreground">
                      This week stays at {profile.current_days} days. Changes
                      start Monday, {profile.next_week} ({d.zone}).
                    </p>
                  )}
                </fieldset>
                {numberInput("duration", "Preferred workout duration", "min")}
                <Choices
                  label="Available equipment"
                  items={equipment}
                  selected={d.equipment}
                  onPick={(v) => toggle("equipment", v)}
                  multi
                />
              </>
            )}
            {step === 4 && (
              <>
                <label className="block font-medium">
                  Dietary preference
                  <span className="relative block">
                    <select
                      className={cn(field, "appearance-none")}
                      value={d.diet}
                      onChange={(e) => update({ diet: e.target.value })}
                    >
                      {diets.map((diet) => (
                        <option key={diet}>{diet}</option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute top-6 right-4"
                      size={18}
                      aria-hidden
                    />
                  </span>
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  {(Object.keys(notes) as (keyof typeof notes)[]).map((k) => (
                    <label key={k} className="font-medium">
                      {notes[k]}
                      <textarea
                        rows={2}
                        className={cn(field, "resize-y")}
                        maxLength={500}
                        placeholder="Optional"
                        value={d[k]}
                        onChange={(e) => update({ [k]: e.target.value })}
                      />
                    </label>
                  ))}
                </div>
                <p className="flex gap-2 text-sm leading-5 text-muted-foreground">
                  <LockKeyhole
                    size={17}
                    className="mt-0.5 shrink-0"
                    aria-hidden
                  />
                  Only you can see your fitness details.{" "}
                  {d.discoverable
                    ? "Your username and display name are discoverable."
                    : "Username lookup is off."}
                </p>
              </>
            )}
          </fieldset>
          {error && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="mt-7 flex items-center gap-2 border-t border-secondary pt-5">
            {step > 0 && (
              <Button
                type="button"
                variant="ghost"
                className="px-2"
                disabled={busy}
                onClick={() => go(step - 1)}
              >
                <ArrowLeft size={17} aria-hidden />
                Back
              </Button>
            )}
            {edit && !busy && (
              <Link
                href="/"
                className="px-1 py-3 text-sm text-muted-foreground hover:text-foreground"
              >
                Cancel
              </Link>
            )}
            <Button
              type="submit"
              disabled={busy}
              className="ml-auto min-w-32 px-3"
            >
              {busy
                ? "Saving…"
                : step < 4
                  ? "Continue"
                  : edit
                    ? "Save changes"
                    : "Finish setup"}
              {step < 4 && <ArrowRight aria-hidden size={18} />}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
