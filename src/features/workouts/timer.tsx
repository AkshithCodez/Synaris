import { useEffect, useRef } from "react";
import { clock, adjust, left, timer, times, type Live } from "./model";
export function Timing({
  l,
  now,
  patch,
}: {
  l: Live;
  now: number;
  patch: (p: Partial<Live>) => void;
}) {
  const t = l.timer,
    remaining = t ? left(t, now) : 0,
    duration = times(l, now);
  const audio = useRef<AudioContext | null>(null),
    alerted = useRef<number | null>(null);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  useEffect(() => {
    if (!t?.until || remaining > 0 || alerted.current === t.until) return;
    alerted.current = t.until;
    if (l.vibrate) navigator.vibrate?.(180);
    const ctx = audio.current;
    if (l.sound && ctx?.state === "running") {
      const tone = ctx.createOscillator(),
        gain = ctx.createGain();
      tone.frequency.value = 660;
      gain.gain.value = 0.06;
      tone.connect(gain).connect(ctx.destination);
      tone.start();
      tone.stop(ctx.currentTime + 0.18);
    }
  }, [t, remaining, l.sound, l.vibrate]);
  return (
    <section className="live-clock grid gap-2 rounded-2xl border border-border bg-card p-3">
      <div className="row justify-between text-sm tabular-nums">
        <span>
          Active <strong>{clock(duration.active)}</strong>
        </span>
        <span className="text-muted-foreground">
          Elapsed {clock(duration.elapsed)}
        </span>
      </div>
      <div className="row justify-between">
        <span className="font-semibold text-accent" role="timer">
          Rest {t ? clock(Math.ceil(remaining / 1000) * 1000) : l.rest + "s"}
        </span>
        {t ? (
          <>
            <button
              onClick={() => patch({ timer: adjust(t, Date.now(), "pause") })}
            >
              {t.until === null ? "Resume rest" : "Pause rest"}
            </button>
            <button onClick={() => patch({ timer: null })}>Skip rest</button>
          </>
        ) : (
          <button onClick={() => patch({ timer: timer(l.rest, Date.now()) })}>
            Start rest
          </button>
        )}
      </div>
      {t && (
        <div className="row">
          <button onClick={() => patch({ timer: adjust(t, Date.now(), -15) })}>
            −15s
          </button>
          <button onClick={() => patch({ timer: adjust(t, Date.now(), 15) })}>
            +15s
          </button>
          <button
            onClick={() => patch({ timer: adjust(t, Date.now(), "reset") })}
          >
            Reset
          </button>
          <span role="status">{!remaining ? "Rest finished" : ""}</span>
        </div>
      )}
      <details>
        <summary className="cursor-pointer py-2 text-sm text-muted-foreground">
          Timer settings
        </summary>
        <label>
          Default seconds
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={3600}
            value={l.rest}
            onChange={(e) =>
              patch({
                rest: Math.max(
                  0,
                  Math.min(3600, Math.round(Number(e.target.value))),
                ),
              })
            }
          />
        </label>
        <div className="row py-3">
          <label className="row">
            <input
              type="checkbox"
              checked={l.sound}
              onChange={(e) => {
                if (e.target.checked && window.AudioContext) {
                  audio.current ??= new AudioContext();
                  void audio.current.resume();
                }
                patch({ sound: e.target.checked });
              }}
            />
            Sound
          </label>
          <label className="row">
            <input
              type="checkbox"
              checked={l.vibrate}
              onChange={(e) => patch({ vibrate: e.target.checked })}
            />
            Vibrate
          </label>
        </div>
        <p className="text-sm text-muted-foreground">
          Device support varies. Re-enable sound after reopening. Background
          alerts are not guaranteed.
        </p>
      </details>
    </section>
  );
}
