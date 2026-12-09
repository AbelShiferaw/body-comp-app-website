"use client";

// The home page tour: a sticky 3D body over one full-screen section per stop
// (src/lib/tour.ts). Plain page scrolling, no snapping: the camera follows the
// scroll position, one screen of scrolling per stop. Numbers are pinned to the body
// parts they belong to, and light or dark follows the system setting.
import { useEffect, useRef, useState } from "react";

import { screens } from "@/lib/screens";
import {
  frameAt,
  rgbCss,
  CHANGE_TO,
  CHANGE_FROM,
  STOPS,
  totals,
  visibility,
  type Mood,
  type Stop,
} from "@/lib/tour";
import { Phone } from "../phone";
import type { BodyScene } from "./body-scene";

/** Right edge (px) of the caption on desktop: left-10 + 26rem + a gap. */
const CAPTION_RIGHT = 40 + 416 + 16;
const START_FAT = totals(CHANGE_FROM).fatPct;
const LATEST_FAT = totals(CHANGE_TO).fatPct;
const CHANGE_START = STOPS.findIndex((s) => s.id === "change-start");
const LAST = STOPS.length - 1;

function useMedia(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/**
 * How far the page has scrolled through the tour, in stops (0 to LAST): one
 * screen of scrolling is one stop. 0 before the window reports a height
 * (first frame, hidden tabs), never NaN.
 */
function scrollProgress(track: HTMLElement | null) {
  const vh = window.innerHeight;
  if (!track || !(vh > 0)) return 0;
  const p = -track.getBoundingClientRect().top / vh;
  return Number.isFinite(p) ? Math.min(LAST, Math.max(0, p)) : 0;
}

export function Tour() {
  const mood: Mood = useMedia("(prefers-color-scheme: dark)") ? "dark" : "light";
  const narrow = useMedia("(max-width: 767px)");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<BodyScene | null>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pinRefs = useRef<(HTMLDivElement | null)[][]>([]);
  const timelineRef = useRef<HTMLDivElement>(null);
  const timelineFill = useRef<HTMLDivElement>(null);
  const timelineFat = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const narrowRef = useRef(narrow);
  useEffect(() => {
    narrowRef.current = narrow;
  }, [narrow]);
  const redrawRef = useRef(() => {});
  useEffect(() => {
    sceneRef.current?.setMood(mood);
    redrawRef.current();
  }, [mood, status]);

  // Opening /#section directly: smooth scrolling can stop the browser's own
  // jump, so land on the section here.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);

  // Scene setup and the render loop.
  useEffect(() => {
    const canvas = canvasRef.current!;
    let disposed = false;
    let raf = 0;
    let scene: BodyScene | null = null;
    let spin = 0;
    let dragging = false;
    let lastX = 0;
    let shown = 0;
    let lastShown = -1;
    let lastSpin = 0;
    let dirty = true;
    let cardWidths = new WeakMap<HTMLElement, number>();

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      spin += (e.clientX - lastX) * 0.008;
      lastX = e.clientX;
    };
    const onUp = () => (dragging = false);
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    // Room for the caption: the body sits right of centre on desktop.
    const offset = (stop: Stop) => {
      const n = narrowRef.current;
      if (stop.id === "app") return n ? { x: 0, y: -0.18 } : { x: -0.2, y: 0 };
      return n ? { x: 0, y: -0.06 } : { x: 0.12, y: 0 };
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!scene?.loaded) return;
      // Plain scrolling: the camera follows the scroll position directly.
      shown = scrollProgress(trackRef.current);
      if (!dragging && Math.abs(spin) > 0.0005 && shown !== lastShown) spin *= 0.9;

      // Nothing moved: skip the frame entirely.
      if (!dirty && shown === lastShown && spin === lastSpin) return;
      dirty = false;
      lastShown = shown;
      lastSpin = spin;

      const frame = frameAt(shown, scene.centers, offset);
      scene.apply(frame, spin);
      scene.render();

      const w = canvas.clientWidth;
      STOPS.forEach((stop, i) => {
        const v = visibility(shown, i);
        const cap = captionRefs.current[i];
        if (cap) {
          cap.style.opacity = String(v);
          cap.style.transform = `translateY(${(1 - v) * 24}px)`;
          cap.style.visibility = v > 0.01 ? "visible" : "hidden";
        }
        stop.pins.forEach((pin, j) => {
          const el = pinRefs.current[i]?.[j];
          if (!el) return;
          const pos = v > 0.01 ? scene!.project(pin.anchor) : null;
          const pv = pos && pos.front && pos.onScreen ? v : 0;
          el.style.opacity = String(pv);
          el.style.visibility = pv > 0.01 ? "visible" : "hidden";
          if (!pos) return;
          el.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
          // Card on the side of the body with more room, kept on screen.
          const card = el.querySelector<HTMLElement>(".pin-card");
          const line = el.querySelector<HTMLElement>(".pin-line");
          if (!card || !line) return;
          // Measure once: reading layout every frame would stall scrolling.
          let cw = cardWidths.get(card);
          if (cw === undefined) {
            cw = card.offsetWidth;
            cardWidths.set(card, cw);
          }
          const gap = 40;
          let want = pos.x < w / 2 ? pos.x - gap - cw : pos.x + gap;
          // On desktop, keep cards out of the caption on the left.
          if (!narrowRef.current && want < CAPTION_RIGHT)
            want = Math.max(pos.x + gap, CAPTION_RIGHT);
          const cardLeft = Math.min(Math.max(want, 8), w - 8 - cw);
          card.style.left = `${cardLeft - pos.x}px`;
          const onRight = cardLeft >= pos.x;
          const len = onRight ? cardLeft - pos.x : pos.x - (cardLeft + cw);
          line.style.width = `${Math.max(0, len)}px`;
          line.style.left = onRight ? "0px" : `${-Math.max(0, len)}px`;
        });
      });

      const tl = Math.max(visibility(shown, CHANGE_START), visibility(shown, CHANGE_START + 1));
      if (timelineRef.current) {
        timelineRef.current.style.opacity = String(tl);
        timelineRef.current.style.visibility = tl > 0.01 ? "visible" : "hidden";
      }
      if (timelineFill.current) timelineFill.current.style.width = `${frame.scan * 100}%`;
      if (timelineFat.current)
        timelineFat.current.textContent = `${(START_FAT + (LATEST_FAT - START_FAT) * frame.scan).toFixed(1)}%`;
      if (hintRef.current) hintRef.current.style.opacity = String(visibility(shown, 0));
    };

    redrawRef.current = () => (dirty = true);
    const resize = () => {
      cardWidths = new WeakMap();
      scene?.resize(canvas.clientWidth, canvas.clientHeight);
      dirty = true;
    };
    const ro = new ResizeObserver(resize);

    import("./body-scene")
      .then(async ({ BodyScene }) => {
        if (disposed) return;
        scene = new BodyScene(canvas);
        sceneRef.current = scene;
        scene.setMood(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
        resize();
        ro.observe(canvas);
        await scene.load("/models/body.glb");
        if (disposed) return;
        shown = scrollProgress(trackRef.current);
        setStatus("ready");
        raf = requestAnimationFrame(tick);
      })
      .catch(() => !disposed && setStatus("error"));

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  return (
    <div ref={trackRef} className="tour relative">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
          aria-label="3D body with sample DEXA data. Drag to spin it."
        />

        {/* Numbers pinned to the body parts they belong to. */}
        <div className="pointer-events-none absolute inset-0">
          {STOPS.map((stop, i) =>
            stop.pins.map((pin, j) => (
              <div
                key={`${stop.id}-${pin.anchor}`}
                ref={(el) => {
                  (pinRefs.current[i] ??= [])[j] = el;
                }}
                className="absolute top-0 left-0"
                style={{ opacity: 0, visibility: "hidden" }}
              >
                <span className="absolute -top-1.5 -left-1.5 h-3 w-3 rounded-full border-2 border-bg bg-lean shadow-[0_0_0_4px_color-mix(in_srgb,var(--lean)_30%,transparent)]" />
                <span className="pin-line absolute top-0 h-px bg-lean/70" />
                <div className="pin-card absolute top-0 left-10 w-max max-w-[11rem] -translate-y-1/2 rounded-xl border border-outline bg-surface/95 px-3 py-2 shadow-lg sm:max-w-[13rem] sm:px-3.5 sm:py-2.5">
                  <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-3">
                    {pin.label}
                  </p>
                  <p className="font-display text-lg font-extrabold leading-tight text-ink sm:text-2xl">
                    {pin.value}
                  </p>
                  {pin.note && <p className="text-[11px] text-ink-2 sm:text-xs">{pin.note}</p>}
                </div>
              </div>
            )),
          )}
        </div>

        {/* One caption per stop. */}
        {STOPS.map((stop, i) => (
          <div
            key={stop.id}
            ref={(el) => {
              captionRefs.current[i] = el;
            }}
            className={
              stop.id === "app"
                ? "pointer-events-none absolute inset-x-3 bottom-3 md:inset-x-auto md:top-[calc(50%+2rem)] md:right-[5%] md:bottom-auto md:w-[min(42rem,56vw)] md:-translate-y-1/2"
                : "pointer-events-none absolute inset-x-3 bottom-3 md:inset-x-auto md:top-1/2 md:bottom-auto md:left-10 md:w-[26rem] md:-translate-y-1/2"
            }
            style={{ opacity: i === 0 ? 1 : 0 }}
          >
            {stop.id === "app" ? (
              <AppEnding mood={mood} narrow={narrow} />
            ) : (
              <Caption stop={stop} first={i === 0} />
            )}
          </div>
        ))}

        {/* Timeline readout for the change stops. */}
        <div
          ref={timelineRef}
          className="pointer-events-none absolute top-20 left-1/2 w-[min(22rem,88vw)] -translate-x-1/2 rounded-2xl border border-outline bg-surface/95 px-4 py-3 shadow-lg"
          style={{ opacity: 0, visibility: "hidden" }}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-ink-2">
            <span>{CHANGE_FROM.date}</span>
            <span>→ {CHANGE_TO.date}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-high">
            <div ref={timelineFill} className="h-full rounded-full bg-lean" style={{ width: 0 }} />
          </div>
          <p className="mt-2 text-center text-xs text-ink-3">
            Body fat{" "}
            <span ref={timelineFat} className="font-display text-base font-extrabold text-ink" />
          </p>
        </div>

        <div
          ref={hintRef}
          className="pointer-events-none absolute top-20 right-0 left-0 hidden text-center text-xs tracking-wide text-ink-3 md:block"
        >
          Scroll to explore · drag to spin
        </div>

        <p className="pointer-events-none absolute top-[4.5rem] right-4 text-[11px] text-ink-3">
          Sample scan data
        </p>

        {status !== "ready" && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-ink-3">
            {status === "loading" ? "Loading the 3D body…" : "This browser can't show the 3D body."}
          </div>
        )}
      </div>
      {/* The track is one screen per stop: the sticky scene above takes the
          first, this spacer the rest. */}
      <div aria-hidden style={{ height: `${LAST * 100}svh` }} />
      {/* One full-screen section per stop, for links such as /#change-start. */}
      <div className="pointer-events-none absolute inset-x-0 top-0">
        {STOPS.map((stop) => (
          <section key={stop.id} id={stop.id} aria-label={stop.title} className="h-[100svh]" />
        ))}
      </div>
    </div>
  );
}

function Legend({ stop }: { stop: Stop }) {
  if (!stop.legend) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
      {stop.legend.map((l) => (
        <li key={l.label} className="flex items-center gap-1.5 text-xs text-ink-2">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: rgbCss(l.color) }} />
          {l.label}
        </li>
      ))}
    </ul>
  );
}

function Caption({ stop, first }: { stop: Stop; first: boolean }) {
  const Title = first ? "h1" : "h2";
  return (
    <div className="rounded-2xl border border-outline bg-surface/95 p-4 shadow-xl sm:p-5">
      <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.25em] text-lean sm:text-xs">
        {stop.eyebrow}
      </p>
      <Title
        className={`font-display mt-1.5 font-extrabold tracking-tight text-ink ${first ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"}`}
      >
        {stop.title}
      </Title>
      <p className="mt-2 text-sm leading-relaxed text-ink-2">{stop.body}</p>
      {stop.stats && (
        <dl className="mt-3 grid grid-cols-3 gap-2">
          {stop.stats.map((st) => (
            <div key={st.label} className="rounded-xl border border-outline bg-bg/60 px-2.5 py-2">
              <dt className="font-hud text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-3 sm:text-[10px]">
                {st.label}
              </dt>
              <dd className="font-display text-base font-extrabold text-ink sm:text-xl">
                {st.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <Legend stop={stop} />
    </div>
  );
}

function AppEnding({ mood, narrow }: { mood: Mood; narrow: boolean }) {
  const last = STOPS[STOPS.length - 1];
  return (
    <div className="flex items-end gap-3 md:items-center md:gap-8">
      <Phone
        light={mood === "dark" ? screens.home.dark : screens.home.light}
        alt="The app's home screen: level 3, body fat, lean mass and visceral fat, and the 3D body with lean mass pinned to each arm, each leg and the belly"
        sizes="260px"
        priority
        className={narrow ? "w-[34%] shrink-0" : "h-[min(66vh,520px)] w-auto shrink-0"}
      />
      <div className="pointer-events-auto rounded-2xl border border-outline bg-surface/95 p-4 shadow-xl md:p-5">
        <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.25em] text-lean sm:text-xs">
          {last.eyebrow}
        </p>
        <h2 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          {last.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">{last.body}</p>
        <a
          href="#waitlist"
          className="mt-4 inline-block rounded-full bg-lean px-5 py-2.5 text-sm font-semibold text-on-lean hover:opacity-90"
        >
          Join the beta
        </a>
      </div>
    </div>
  );
}
