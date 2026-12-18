import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  LABEL_ORDER,
  OLD_DAYS,
  PAGE_SIZE,
  ageDays,
  dimName,
  families,
  graphLayout,
  labelOf,
  loadDemo,
  marksShown,
  nearestPoint,
  openingOf,
  ranLabel,
  readingOrder,
  researchFindings,
  summarize,
  title,
  type Ad,
  type Batch,
  type Finding,
  type Point,
} from "./batch";

const READ_AT = 0.55;
const STEP = 0.36;
const FLIGHT = 0.5;
const DURATION = READ_AT + 35 * STEP + FLIGHT + 0.45;

const readCount = (time: number, total: number) => {
  if (time < READ_AT) return 0;
  return Math.min(total, Math.floor((time - READ_AT) / STEP) + 1);
};

type Flyer = { id: string; src: string; ms: number; x1: number; y1: number; x2: number; y2: number };

function usePrefersReduced() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);
  return reduced;
}

export function Bench({ readingName, onNew }: { readingName: string; onNew: () => void }) {
  const batch = useMemo(loadDemo, []);
  const reduced = usePrefersReduced();
  const still = useState(() => new URLSearchParams(window.location.search).has("still"))[0];
  const [playing, setPlaying] = useState(!still);
  const [time, setTime] = useState(still ? DURATION : 0);
  const [paused, setPaused] = useState(false);
  const [clean, setClean] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [format, setFormat] = useState("");
  const [hook, setHook] = useState("");
  const [pattern, setPattern] = useState<{ dimension: string; key: string } | null>(null);
  const [compareBy, setCompareBy] = useState("format");
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const [saved, setSaved] = useState("");
  const [leaving, setLeaving] = useState(false);
  const newRef = useRef<HTMLButtonElement>(null);
  const pausedRef = useRef(false);
  const flown = useRef(new Set<string>());
  pausedRef.current = paused;

  const settled = reduced || !playing;
  const read = settled ? batch.ads.length : readCount(time, batch.ads.length);

  useEffect(() => {
    if (reduced) {
      setPlaying(false);
      setTime(DURATION);
    }
  }, [reduced]);

  useEffect(() => {
    if (!playing || reduced) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) {
        setTime((prev) => Math.min(DURATION, prev + dt));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, reduced]);

  useEffect(() => {
    if (playing && time >= DURATION) setPlaying(false);
  }, [playing, time]);

  const firstIndex = useMemo(() => {
    const map = new Map<string, number>();
    batch.ads.forEach((ad, index) => {
      if (!map.has(ad.family)) map.set(ad.family, index);
    });
    return map;
  }, [batch.ads]);

  const landed = (family: string) => {
    if (settled) return true;
    const index = firstIndex.get(family) ?? 0;
    return time >= READ_AT + index * STEP + FLIGHT;
  };

  useEffect(() => {
    if (settled || reduced) return;
    for (const [family, index] of firstIndex) {
      if (flown.current.has(family)) continue;
      const launch = READ_AT + index * STEP;
      if (time < launch || time > launch + FLIGHT) continue;
      const ad = batch.ads[index];
      const tile = document.querySelector(`[data-tile="${ad.id}"]`);
      const mark = document.querySelector(`[data-mark="${family}"]`);
      if (!(tile instanceof HTMLElement) || !(mark instanceof HTMLElement)) continue;
      flown.current.add(family);
      const from = tile.getBoundingClientRect();
      const to = mark.getBoundingClientRect();
      const ms = FLIGHT * 1000;
      const flyer: Flyer = {
        id: family,
        src: ad.frame,
        ms,
        x1: from.left + from.width / 2,
        y1: from.top + from.height / 2,
        x2: to.left + to.width / 2,
        y2: to.top + to.height / 2,
      };
      setFlyers((list) => [...list, flyer]);
      window.setTimeout(() => setFlyers((list) => list.filter((item) => item.id !== family)), ms + 60);
    }
  }, [time, settled, reduced, firstIndex, batch.ads]);

  useEffect(() => {
    if (picked) return;
    if (!settled) {
      setPage(Math.floor(Math.max(0, read - 1) / PAGE_SIZE));
      return;
    }
    setPage(0);
  }, [read, picked, settled]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-clean", clean);
    return () => document.documentElement.removeAttribute("data-clean");
  }, [clean]);

  const replay = () => {
    flown.current.clear();
    setFlyers([]);
    setPicked(null);
    setPaused(false);
    if (reduced) {
      setTime(DURATION);
      setPlaying(false);
      return;
    }
    setTime(0);
    setPlaying(true);
  };
  const replayRef = useRef(replay);
  const playingRef = useRef(playing);
  replayRef.current = replay;
  playingRef.current = playing;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, dialog[open]")) return;
      const key = event.key.toLowerCase();
      if (key === "c") setClean((value) => !value);
      if (key === "r") replayRef.current();
      if (event.key === "Escape") setClean(false);
      if (event.code === "Space") {
        event.preventDefault();
        if (playingRef.current) setPaused((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = batch.ads.filter((ad) => {
    if (format && labelOf(ad, "format") !== format) return false;
    if (hook && labelOf(ad, "hook") !== hook) return false;
    if (pattern && labelOf(ad, pattern.dimension) !== pattern.key) return false;
    return true;
  });
  const shown = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const readingId = !settled && read > 0 ? batch.ads[Math.min(read, batch.ads.length) - 1].id : null;
  const selected = batch.ads.find((ad) => ad.id === (picked ?? readingId)) ?? filtered[0] ?? batch.ads[0];
  const readAds = batch.ads.slice(0, read);
  const compareAds = readAds.filter((ad) => filtered.includes(ad) || (!format && !hook && !pattern));
  const scoped = format || hook || pattern ? filtered.filter((ad) => readAds.includes(ad)) : readAds;

  const choose = (id: string) => {
    setPicked(id);
    const index = filtered.findIndex((ad) => ad.id === id);
    if (index >= 0) setPage(Math.floor(index / PAGE_SIZE));
  };

  const options = (key: "format" | "hook") =>
    [...new Set(batch.ads.map((ad) => labelOf(ad, key)))].filter((value) => value !== "unknown").sort();

  return (
    <div className="page" data-state={settled ? "settled" : "playing"} data-batch={batch.id}>
      <header className="bar">
        <div className="batch">
          <span className="batch-name">{readingName}</span>
          <span className="live" role="status">
            {saved || (!settled && paused ? "Paused. Space resumes." : !settled ? "Reading the ads." : "Northwind sample. These pictures are not this brand.")}
          </span>
        </div>
        <div className="bar-actions">
          <button
            type="button"
            className="quiet"
            onClick={() => {
              if (!settled) setPaused((value) => !value);
              else replay();
            }}
          >
            {!settled && paused ? "Resume" : !settled ? "Pause" : "Play again"}
            {settled ? <kbd>R</kbd> : null}
          </button>
          <button
            type="button"
            className="quiet"
            onClick={() => {
              download(batch);
              setSaved("Downloaded northwind-demo.json.");
              window.setTimeout(() => setSaved(""), 2400);
            }}
          >
            Export
          </button>
          <button ref={newRef} type="button" className="primary" onClick={() => setLeaving(true)}>
            New reading
          </button>
        </div>
      </header>

      <div className="bench">
        <a className="skip" href="#longevity">
          Skip to the graph
        </a>
        <a className="skip" href="#patterns">
          Skip to the patterns
        </a>
        <section id="archive" className="panel" aria-label="Ad archive">
          <div className="archive-head">
            <div>
              <h2>Ad archive</h2>
              <p className="chapter">Select an ad to see how long it ran.</p>
            </div>
            <div className="pager">
              <button type="button" aria-label="Previous ads" disabled={page === 0} onClick={() => setPage((value) => value - 1)}>
                <Chevron direction="left" />
              </button>
              <span>
                {filtered.length ? `${page * PAGE_SIZE + 1}–${Math.min(filtered.length, (page + 1) * PAGE_SIZE)}` : "0"} of {filtered.length}
              </span>
              <button type="button" aria-label="Next ads" disabled={page >= pages - 1} onClick={() => setPage((value) => value + 1)}>
                <Chevron direction="right" />
              </button>
            </div>
          </div>
          <div className="filters">
            <label>
              Format
              <select
                value={format}
                onChange={(event) => {
                  setFormat(event.target.value);
                  setPage(0);
                  setPicked(null);
                }}
              >
                <option value="">All formats</option>
                {options("format").map((value) => (
                  <option key={value} value={value}>
                    {title(value)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Hook
              <select
                value={hook}
                onChange={(event) => {
                  setHook(event.target.value);
                  setPage(0);
                  setPicked(null);
                }}
              >
                <option value="">All hooks</option>
                {options("hook").map((value) => (
                  <option key={value} value={value}>
                    {title(value)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {pattern ? (
            <p className="filter-note">
              <span>
                {title(pattern.key)} {filtered.length} of {batch.ads.length}
              </span>
              <button
                type="button"
                className="linkish rest"
                onClick={() => {
                  setPattern(null);
                  setPage(0);
                }}
              >
                Clear
              </button>
            </p>
          ) : null}
          <div className="sheet">
            {shown.map((ad) => {
              const index = batch.ads.indexOf(ad);
              const dealt = settled || time >= 0.5;
              const state = !dealt ? "wait" : settled || index < read - 1 ? "read" : index === read - 1 ? "reading" : "unread";
              return (
                <button
                  key={ad.id}
                  type="button"
                  data-tile={ad.id}
                  className={`tile ${state} ${ad.id === selected.id ? "selected" : ""}`}
                  style={!settled && time < 0.9 ? { transitionDelay: `${index * 8}ms` } : undefined}
                  onClick={() => choose(ad.id)}
                  aria-pressed={ad.id === selected.id}
                  aria-label={`${ad.brand}, ${ranLabel(ad)}`}
                >
                  <img src={ad.frame} alt="" />
                  {state === "read" ? <Check /> : null}
                </button>
              );
            })}
          </div>
          <Selected ad={selected} />
        </section>

        <Graph
          ads={scoped}
          boundsAds={filtered}
          landed={landed}
          selectedFamily={selected.family}
          onSelect={(point) => choose(point.family.ad.id)}
          compareBy={compareBy}
          onCompare={setCompareBy}
          compareAds={compareAds}
          onPattern={(key) => {
            setPattern({ dimension: compareBy, key });
            setPage(0);
            setPicked(null);
          }}
          activePattern={pattern?.dimension === compareBy ? pattern.key : ""}
        />

        <Patterns
          findings={settled || read >= batch.ads.length ? batch.findings : researchFindings(readAds, batch.tense)}
          ads={batch.ads}
          visible={settled || read >= batch.ads.length}
          onSeeAll={(dimension, key) => {
            setPattern({ dimension, key });
            setPage(0);
            setPicked(null);
            document.getElementById("archive")?.scrollIntoView({ block: "start" });
          }}
        />
      </div>
      {leaving ? (
        <Leave
          name={readingName}
          onStay={() => {
            setLeaving(false);
            window.setTimeout(() => newRef.current?.focus(), 0);
          }}
          onLeave={onNew}
        />
      ) : null}

      {flyers.length ? (
        <div className="sky" aria-hidden>
          <svg>
            {flyers.map((flyer) => (
              <Trail key={flyer.id} flyer={flyer} />
            ))}
          </svg>
          {flyers.map((flyer) => (
            <FlyerView key={flyer.id} flyer={flyer} />
          ))}
        </div>
      ) : null}

      {clean ? (
        <button type="button" className="quiet exit-clean" onClick={() => setClean(false)}>
          Show controls
        </button>
      ) : null}

    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d={direction === "left" ? "M10 3.5 5.5 8 10 12.5" : "M6 3.5 10.5 8 6 12.5"} fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function Leave({ name, onStay, onLeave }: { name: string; onStay: () => void; onLeave: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.showModal();
    return () => {
      if (el.open) el.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onStay();
      }}
    >
      <h2>Start a new reading?</h2>
      <p>This drops {name}. Stay keeps it.</p>
      <div className="actions">
        <button type="button" className="quiet" onClick={onStay}>
          Stay
        </button>
        <button type="button" className="primary" onClick={onLeave}>
          Start new
        </button>
      </div>
    </dialog>
  );
}

function Check() {
  return (
    <span className="check" aria-hidden>
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <path d="M2 5.2 4.1 7.3 8 3" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </span>
  );
}

function Selected({ ad }: { ad: Ad }) {
  const [open, setOpen] = useState(false);
  const opening = openingOf(ad);
  const full = (ad.transcript || ad.text).trim();
  return (
    <article className="picked-ad" aria-label="Selected ad">
      <img src={ad.frame} alt="" />
      <div>
        <h3>{ad.brand}</h3>
        <p className="meta">{ranLabel(ad)}</p>
        <p className={open ? "copy" : "copy clamp"}>{open ? full : opening}</p>
        {full.length > opening.length ? (
          <button type="button" className="linkish rest" onClick={() => setOpen((value) => !value)}>
            {open ? "Show less" : "Read the rest"}
          </button>
        ) : null}
      </div>
      <div className="labels">
        {LABEL_ORDER.map((key) => {
          const label = ad.labels[key];
          const confidence = label ? Math.round(label.confidence * 100) : 0;
          return (
            <div key={key}>
              <span className="label-name">{dimName(key)}</span>
              <span className="label-value">
                {title(label?.value)} <span className="conf">{confidence}%</span>
              </span>
              <span className="track" aria-hidden>
                <i style={{ transform: `scaleX(${confidence / 100})` }} />
              </span>
            </div>
          );
        })}
      </div>
    </article>
  );
}

function Graph({
  ads,
  boundsAds,
  landed,
  selectedFamily,
  onSelect,
  compareBy,
  onCompare,
  compareAds,
  onPattern,
  activePattern,
}: {
  ads: Ad[];
  boundsAds: Ad[];
  landed: (family: string) => boolean;
  selectedFamily: string;
  onSelect: (point: Point) => void;
  compareBy: string;
  onCompare: (value: string) => void;
  compareAds: Ad[];
  onPattern: (key: string) => void;
  activePattern: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 640, height: 320 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      setSize({ width: Math.max(80, box.width), height: Math.max(80, box.height) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const groups = families(ads);
  const bounds = families(boundsAds);
  const layout = graphLayout(bounds.length ? bounds : groups, bounds.length ? bounds : groups, size);
  const placed = layout.points.filter((point) => groups.some((group) => group.key === point.key));
  const { shown, under } = marksShown(placed, 28);
  const shownKeys = new Set(shown.map((point) => point.key));
  const oldCount = placed.filter((point) => point.old && landed(point.key)).length;
  const youngCount = placed.filter((point) => !point.old && landed(point.key)).length;
  const rows = summarize(compareAds, compareBy).slice(0, 6);
  const longest = [...placed].sort((a, b) => b.days - a.days || b.ads - a.ads).slice(0, 6);
  const { plot, xAxis, yAxis, xOf } = layout;

  const hit = (event: ReactPointerEvent<HTMLDivElement>) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    const point = nearestPoint(placed, event.clientX - box.left, event.clientY - box.top);
    if (point) onSelect(point);
  };

  const moveMark = (step: number) => {
    const order = readingOrder(placed);
    if (!order.length) return;
    const index = order.findIndex((point) => point.key === selectedFamily);
    const next =
      step === 0 ? 0 : step === 2 ? order.length - 1 : index < 0 ? (step > 0 ? 0 : order.length - 1) : Math.min(order.length - 1, Math.max(0, index + step));
    onSelect(order[next]);
    ref.current?.focus({ preventScroll: true });
  };
  const moveRef = useRef(moveMark);
  moveRef.current = moveMark;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, dialog[open]")) return;
      if (event.key === "Home") {
        event.preventDefault();
        moveRef.current(0);
      } else if (event.key === "End") {
        event.preventDefault();
        moveRef.current(2);
      } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        event.preventDefault();
        moveRef.current(1);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        event.preventDefault();
        moveRef.current(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const yOf = (adsCount: number) => plot.top + plot.height - (Math.min(adsCount, yAxis.max) / yAxis.max) * plot.height;
  const x60 = xOf(OLD_DAYS);

  return (
    <section id="longevity" className="panel" aria-label="What ran the longest">
      <div className="graph-head">
        <h2>What ran the longest</h2>
      </div>
      <p className="counts">
        <span>
          <i className="swatch old" aria-hidden />
          Past 60 days <b>{oldCount}</b>
        </span>
        <span>
          <i className="swatch" aria-hidden />
          Under 60 days <b>{youngCount}</b>
        </span>
      </p>
      <div
        ref={ref}
        className="plot"
        role="application"
        tabIndex={0}
        aria-label="Days an ad ran, increasing to the right. Higher means more ads use that creative. Arrow keys move the mark."
        onPointerMove={hit}
      >
        <svg className="axes" aria-hidden>
          <rect x={x60} y={plot.top} width={Math.max(0, plot.left + plot.width - x60)} height={plot.height} fill="var(--lime-field)" />
          {yAxis.ticks.map((tick) => (
            <g key={tick}>
              <line x1={plot.left} y1={yOf(tick)} x2={plot.left + plot.width} y2={yOf(tick)} stroke="var(--line)" strokeWidth="1" />
              <text className="tick" x={plot.left - 6} y={yOf(tick) + 3} textAnchor="end">
                {tick}
              </text>
            </g>
          ))}
          <line x1={x60} y1={plot.top} x2={x60} y2={plot.top + plot.height} stroke="var(--lime-deep)" strokeWidth="1" />
          <text className="tick" x={x60 + 4} y={plot.top + 12}>
            60 days
          </text>
          {xAxis.ticks.map((tick) => (
            <text key={tick} className="tick" x={xOf(tick)} y={plot.top + plot.height + 16} textAnchor="middle">
              {tick}
            </text>
          ))}
          <text className="axis-name" x={4} y={14}>
            Ads using it
          </text>
        </svg>
        {placed.map((point) => {
          const visible = landed(point.key) && (shownKeys.has(point.key) || point.key === selectedFamily);
          return (
            <button
              key={point.key}
              type="button"
              data-mark={point.key}
              className={`mark ${point.old ? "old" : ""} ${point.key === selectedFamily ? "picked" : ""}`}
              style={{ left: point.x, top: point.y, opacity: visible ? 1 : 0, pointerEvents: visible ? "auto" : "none" }}
              onClick={() => onSelect(point)}
              aria-hidden={visible ? undefined : true}
              aria-label={`${point.days} days, ${point.ads} ${point.ads === 1 ? "ad" : "ads"}`}
              tabIndex={-1}
            >
              <img src={point.family.ad.frame} alt="" />
            </button>
          );
        })}
      </div>
      <p className="caption">Each picture is one creative. Further right, it ran longer. Higher up, more ads use it. The counts are creatives. Days run are a hint, not proof.</p>
      <p className="sr" role="status">
        {(() => {
          const current = placed.find((point) => point.key === selectedFamily);
          return current ? `${current.days} days, ${current.ads} ${current.ads === 1 ? "ad" : "ads"}` : "";
        })()}
      </p>
      {under.length ? <p className="under-note">{under.length} more underneath. Move the pointer or the arrow keys to reach them.</p> : null}
      <div className="longest">
        {longest.map((point) => (
          <button key={point.key} type="button" onClick={() => onSelect(point)}>
            <img src={point.family.ad.frame} alt="" />
            <span>{point.days}d</span>
          </button>
        ))}
      </div>
      <div className="compare">
        <div className="compare-head">
          <label>
            Compare by{" "}
            <select value={compareBy} onChange={(event) => onCompare(event.target.value)}>
              <option value="format">Format</option>
              <option value="hook">Hook</option>
              <option value="offer">Offer</option>
            </select>
          </label>
          <span>60-day share</span>
        </div>
        {rows.map((row) => (
          <button key={row.key} type="button" className="row" aria-pressed={activePattern === row.key} onClick={() => onPattern(row.key)}>
            <span>
              <b>{title(row.key)}</b>
              <small>
                {row.n} {row.n === 1 ? "ad" : "ads"}
              </small>
            </span>
            <span className="share-track" aria-hidden>
              <i style={{ transform: `scaleX(${row.share ?? 0})` }} />
            </span>
            <span className="share">
              {row.share === null ? "—" : `${Math.round(row.share * 100)}%`}
              <small>{row.dated ? `${row.old} of ${row.dated}` : "no dates"}</small>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Patterns({
  findings,
  ads,
  visible,
  onSeeAll,
}: {
  findings: Finding[];
  ads: Ad[];
  visible: boolean;
  onSeeAll: (dimension: string, key: string) => void;
}) {
  const byId = new Map(ads.map((ad) => [ad.id, ad]));
  return (
    <section id="patterns" className="patterns" aria-label="Patterns worth testing">
      <h2>Patterns worth testing</h2>
      <p className="intro">Format, hook, and offer from the ads that ran 60 days or more.</p>
      <div className={`pattern-grid ${visible ? "" : "waiting"}`} aria-hidden={visible ? undefined : true}>
      {findings.map((finding) => (
        <article key={finding.dimension} className="card">
          <p className="dim">{title(finding.dimension)}</p>
          <h3>
            <Typed text={finding.heading} on={visible} />
          </h3>
          <p className="stat">
            <strong>{finding.share === null ? "—" : `${Math.round(finding.share * 100)}%`}</strong>
            <span>ran 60 days or more</span>
            {finding.lift !== null ? <span className="lift">{finding.lift.toFixed(1)}× the average here</span> : null}
          </p>
          <p>
            {finding.observation} {finding.comparisonLine}
          </p>
          {finding.facetLine ? <p>{finding.facetLine}</p> : null}
          <div className="examples">
            {finding.exampleIds.map((id) => {
              const ad = byId.get(id);
              return ad ? <img key={id} src={ad.frame} alt={`${ad.brand}, ${ranLabel(ad)}`} /> : null;
            })}
          </div>
          <p className="try">Try this. {finding.nextTest}</p>
          <button type="button" className="linkish more" onClick={() => onSeeAll(finding.dimension, finding.key)}>
            See all {finding.exampleCount} examples
          </button>
        </article>
      ))}
      </div>
      <p className="footnote">Only groups with at least {findings[0]?.minimumGroupSize ?? 5} dated ads are ranked.</p>
    </section>
  );
}

function Typed({ text, on }: { text: string; on: boolean }) {
  const [count, setCount] = useState(on ? text.length : 0);
  useEffect(() => {
    if (!on) {
      setCount(0);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(text.length);
      return;
    }
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setCount(index);
      if (index >= text.length) window.clearInterval(timer);
    }, 16);
    return () => window.clearInterval(timer);
  }, [on, text]);
  return <>{text.slice(0, count)}</>;
}

function Trail({ flyer }: { flyer: Flyer }) {
  const ref = useRef<SVGPathElement>(null);
  const dx = flyer.x2 - flyer.x1;
  const dy = flyer.y2 - flyer.y1;
  const path = `M ${flyer.x1} ${flyer.y1} Q ${flyer.x1 + dx * 0.45 - dy * 0.2} ${flyer.y1 + dy * 0.45 + dx * 0.2} ${flyer.x2} ${flyer.y2}`;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const length = el.getTotalLength();
    el.style.strokeDasharray = `${length}`;
    const animation = el.animate(
      [
        { strokeDashoffset: length, opacity: 1 },
        { strokeDashoffset: 0, opacity: 1, offset: 0.75 },
        { strokeDashoffset: 0, opacity: 0 },
      ],
      { duration: flyer.ms, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
    );
    return () => animation.cancel();
  }, [flyer]);
  return <path ref={ref} d={path} className="trail" />;
}

function FlyerView({ flyer }: { flyer: Flyer }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const animation = el.animate(
      [
        { transform: `translate(${flyer.x1 - 14}px, ${flyer.y1 - 14}px) scale(2.2)` },
        { transform: `translate(${flyer.x2 - 14}px, ${flyer.y2 - 14}px) scale(1)` },
      ],
      { duration: flyer.ms, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
    );
    return () => animation.cancel();
  }, [flyer]);
  return <img ref={ref} className="flyer" src={flyer.src} alt="" />;
}

function download(batch: Batch) {
  const body = {
    schemaVersion: 1,
    run: { id: batch.id, name: batch.name },
    ads: batch.ads.map((ad) => ({
      id: ad.id,
      brand: ad.brand,
      copy: ad.text,
      headline: ad.headline,
      startDate: ad.startDate,
      endDate: ad.endDate,
      collectedAt: ad.collectedAt,
      active: ad.active,
      family: ad.family,
      days: ageDays(ad),
      labels: ad.labels,
    })),
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(body, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "northwind-demo.json";
  link.click();
  URL.revokeObjectURL(url);
}
