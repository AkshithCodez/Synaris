import Image from "next/image";
import { useState } from "react";
import { erase, upload, gallery } from "./photo-actions";
export function Photos({ owner, today }: { owner: string; today: string }) {
  const [all, list] = useState<string[]>([]),
    [pair, select] = useState<string[]>([]),
    [busy, wait] = useState(false),
    [msg, say] = useState(""),
    [more, next] = useState(true);
  async function refresh(form?: FormData, name?: string, append = false) {
    wait(true);
    say("");
    try {
      if (form) await upload(owner, form);
      if (name) {
        await erase(owner, name);
        select(pair.filter((n) => n !== name));
      }
      const rows = await gallery(owner, append ? all.length : 0);
      list(append ? [...all, ...rows] : rows);
      next(rows.length === 20);
      say(
        rows.length
          ? form
            ? "Saved privately."
            : "Gallery loaded."
          : append
            ? "End of results."
            : "No photographs saved.",
      );
    } catch {
      say(
        "Unable to complete the request. Check file type, size and storage configuration.",
      );
    } finally {
      wait(false);
    }
  }
  function photo(n: string) {
    return (
      <figure key={n}>
        <Image
          unoptimized
          src={"/progress/photo/" + n}
          width={480}
          height={600}
          className="aspect-[4/5] w-full rounded-xl object-contain"
          alt={n.slice(0, 10) + " " + n.split("_")[1] + " view"}
        />
        <figcaption>
          {n.slice(0, 10)} · {n.split("_")[1]}
        </figcaption>
      </figure>
    );
  }
  return (
    <section className="box">
      <h2>Private photographs</h2>
      <p>
        Only you can view these here. No sharing or image analysis. JPEG, PNG or
        WebP up to 750 KB and 16 megapixels.
      </p>
      <form
        className="grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          if (!form.reportValidity()) return;
          const data = new FormData(form);
          form.reset();
          void refresh(data);
        }}
      >
        <label>
          Measurement date
          <input
            name="day"
            type="date"
            required
            max={today}
            defaultValue={today}
          />
        </label>
        <label>
          View
          <select name="pose">
            {["front", "side", "rear", "other"].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          Photograph
          <input
            name="image"
            type="file"
            required
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) =>
              e.target.setCustomValidity(
                (e.target.files?.[0]?.size || 0) > 750000
                  ? "Choose a smaller file."
                  : "",
              )
            }
          />
        </label>
        <label className="flex gap-3">
          <input name="consent" required type="checkbox" />I choose to store
          this photograph privately.
        </label>
        <button disabled={busy}>Upload privately</button>
      </form>
      <button disabled={busy} onClick={() => refresh()}>
        Open private gallery
      </button>
      <span role="status">{msg}</span>
      {pair.length === 2 && (
        <div className="grid grid-cols-2 gap-2">{pair.map(photo)}</div>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        {all.map((n) => (
          <div key={n}>
            {photo(n)}
            <button
              disabled={busy}
              aria-pressed={pair.includes(n)}
              onClick={() =>
                select(
                  pair.includes(n)
                    ? pair.filter((k) => k !== n)
                    : [...pair.slice(-1), n],
                )
              }
            >
              Compare
            </button>
            <button
              disabled={busy}
              onClick={() => {
                if (confirm("Permanently delete this photograph?"))
                  refresh(undefined, n);
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
      {all.length > 0 && more && (
        <button
          disabled={busy}
          onClick={() => refresh(undefined, undefined, true)}
        >
          Load more
        </button>
      )}
    </section>
  );
}
