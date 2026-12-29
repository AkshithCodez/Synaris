"use client";
import { useEffect, useRef, useState } from "react";
import { BookOpen, Play, Pause } from "lucide-react";
import type { Media } from "./model";
import { Button } from "@/components/ui/button";
export function Demonstration({ media }: { media: Media | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  const [loaded, setLoaded] = useState("");
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!motion.matches);
    sync();
    motion.addEventListener("change", sync);
    const observer = new IntersectionObserver((entries) =>
      setVisible(!!entries[0]?.isIntersecting),
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
    };
  }, []);
  const safe = (url: string) =>
    /^\/movement\/[a-z0-9_-]+\/[a-z0-9_-]+\.(svg|webm|mp4|gif|png|webp|jpg)$/i.test(
      url,
    ) && !failed.includes(url);
  const motion = media?.animated && safe(media.url);
  const url = media && (motion && playing ? media.url : media.poster);
  const onError = () => {
    if (url) setFailed((prev) => [...prev, url]);
  };
  return (
    <div ref={ref}>
      {!media || !url || !safe(url) ? (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
          <BookOpen className="shrink-0 text-accent" aria-hidden />
          {failed.length
            ? navigator.onLine
              ? "Demonstration failed to load."
              : "Demonstration not cached offline."
            : "No demonstration available."}{" "}
          See the movement notes below.
        </div>
      ) : (
        <figure className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="relative grid h-64 place-items-center bg-radial from-[#362852] to-card sm:h-80">
            {loaded !== url && (
              <span role="status" className="absolute text-sm">
                Loading illustration…
              </span>
            )}
            {visible &&
              (motion && playing && ["mp4", "webm"].includes(media.format) ? (
                <video
                  key={url}
                  className="h-full max-h-64 sm:max-h-80"
                  src={url}
                  poster={media.poster}
                  muted
                  loop
                  autoPlay
                  playsInline
                  onError={onError}
                  onLoadedData={() => setLoaded(url)}
                  aria-label="Movement illustration"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={url}
                  src={url}
                  loading="lazy"
                  alt="Movement schematic. Text instructions follow."
                  onError={onError}
                  onLoad={() => setLoaded(url)}
                  className="h-64 w-full object-contain sm:h-80"
                />
              ))}
          </div>
          <figcaption className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm text-muted-foreground">
            {motion && playing
              ? "Animated schematic"
              : motion
                ? "Still preview"
                : "Static illustration"}
            {motion && (
              <Button variant="ghost" onClick={() => setPlaying(!playing)}>
                {playing ? (
                  <Pause size={16} aria-hidden />
                ) : (
                  <Play size={16} aria-hidden />
                )}
                {playing ? "Pause" : "Play"}
              </Button>
            )}
            <span className="w-full pb-2 text-xs">
              {media.source} · {media.license} · {media.attribution}
            </span>
          </figcaption>
        </figure>
      )}
    </div>
  );
}
