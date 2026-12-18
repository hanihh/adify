import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bench } from "./app";

type Job = { brand: string; product: string };
type Step = "brand" | "product" | "generating" | "reading";

const ACCOUNT = "adify.account";
const JOB = "adify.job";

const STEPS: { id: Step; label: string; hint: string }[] = [
  { id: "brand", label: "Brand", hint: "You name the page" },
  { id: "product", label: "Product", hint: "You name what it sells" },
  { id: "reading", label: "Reading", hint: "You see what stayed live" },
];

function readAccount() {
  try {
    return sessionStorage.getItem(ACCOUNT) === "google";
  } catch {
    return false;
  }
}

function readJob(): Job | null {
  try {
    const raw = sessionStorage.getItem(JOB);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Job>;
    if (!parsed.brand || !parsed.product) return null;
    return { brand: parsed.brand, product: parsed.product };
  } catch {
    return null;
  }
}

export function App() {
  const [signedIn, setSignedIn] = useState(readAccount);
  const [job, setJob] = useState<Job | null>(readJob);
  const [step, setStep] = useState<Step>(readJob() ? "reading" : "brand");
  const [brand, setBrand] = useState(readJob()?.brand ?? "");
  const [product, setProduct] = useState(readJob()?.product ?? "");

  const signOut = () => {
    sessionStorage.removeItem(ACCOUNT);
    sessionStorage.removeItem(JOB);
    setJob(null);
    setBrand("");
    setProduct("");
    setStep("brand");
    setSignedIn(false);
  };

  if (!signedIn) {
    return (
      <Login
        onContinue={() => {
          sessionStorage.setItem(ACCOUNT, "google");
          setSignedIn(true);
        }}
      />
    );
  }

  const jump = (id: Step) => {
    if (id === "brand") setStep("brand");
    else if (id === "product" && brand.trim().length >= 2) setStep("product");
    else if (id === "reading" && job) setStep("reading");
  };

  return (
    <div className="shell">
      <Rail step={step} job={job} brand={brand} onJump={jump} onSignOut={signOut} />
      <div className="column">
        {step === "brand" ? (
          <BrandStep
            brand={brand}
            onChange={setBrand}
            onContinue={(value) => {
              setBrand(value);
              setStep("product");
            }}
          />
        ) : null}
        {step === "product" ? (
          <ProductStep
            product={product}
            onChange={setProduct}
            onGenerate={(value) => {
              setProduct(value);
              setStep("generating");
            }}
          />
        ) : null}
        {step === "generating" ? (
          <Generating
            onDone={() => {
              const next = { brand: brand.trim(), product: product.trim() };
              sessionStorage.setItem(JOB, JSON.stringify(next));
              setJob(next);
              setStep("reading");
            }}
          />
        ) : null}
        {step === "reading" && job ? (
          <Bench
            readingName={`${job.brand} · ${job.product}`}
            onNew={() => {
              sessionStorage.removeItem(JOB);
              setJob(null);
              setBrand("");
              setProduct("");
              setStep("brand");
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

function Rail({
  step,
  job,
  brand,
  onJump,
  onSignOut,
}: {
  step: Step;
  job: Job | null;
  brand: string;
  onJump: (id: Step) => void;
  onSignOut: () => void;
}) {
  const current = step === "generating" ? "reading" : step;
  return (
    <aside className="rail">
      <p className="word">Adify</p>
      <nav aria-label="Reading steps">
        {STEPS.map((item) => {
          const open = item.id === "brand" || (item.id === "product" && brand.trim().length >= 2) || (item.id === "reading" && Boolean(job));
          const here = item.id === current;
          return (
            <button key={item.id} type="button" disabled={!open} aria-current={here ? "step" : undefined} onClick={() => onJump(item.id)}>
              <span className="rail-name">{item.label}</span>
              <span className="rail-hint">{item.hint}</span>
            </button>
          );
        })}
      </nav>
      <button type="button" className="rail-out" onClick={onSignOut}>
        Sign out
      </button>
    </aside>
  );
}

function Expect({ give, does, get }: { give: string; does: string; get: string }) {
  return (
    <dl className="expect">
      <div>
        <dt>You give</dt>
        <dd>{give}</dd>
      </div>
      <div>
        <dt>This step</dt>
        <dd>{does}</dd>
      </div>
      <div>
        <dt>You get</dt>
        <dd>{get}</dd>
      </div>
    </dl>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.6 9.2c0-.6-.1-1.2-.2-1.8H9v3.4h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5z" />
      <path fill="#34A853" d="M9 18c2.4 0 4.5-.8 6-2.2l-2.9-2.2c-.8.6-1.9.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H.9v2.3A9 9 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.9 10.7A5.4 5.4 0 0 1 3.6 9c0-.6.1-1.2.3-1.7V5H.9a9 9 0 0 0 0 8l3-2.3z" />
      <path fill="#EA4335" d="M9 3.6c1.3 0 2.5.5 3.4 1.3l2.6-2.6A9 9 0 0 0 .9 5l3 2.3C4.6 5.2 6.6 3.6 9 3.6z" />
    </svg>
  );
}

function Login({ onContinue }: { onContinue: () => void }) {
  return (
    <main className="gate">
      <div className="gate-card">
        <p className="word">Adify</p>
        <h1>Sign in</h1>
        <Expect
          give="Your Google account."
          does="Opens a workspace in this browser."
          get="The brand step. No ads are collected."
        />
        <button type="button" className="google" onClick={onContinue}>
          <GoogleMark />
          Continue with Google
        </button>
        <p className="fine">New and returning accounts use the same sign-in.</p>
      </div>
    </main>
  );
}

function BrandStep({ brand, onChange, onContinue }: { brand: string; onChange: (value: string) => void; onContinue: (value: string) => void }) {
  const [error, setError] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = brand.trim();
    if (value.length < 2) {
      setError("Add the brand or page.");
      return;
    }
    onContinue(value);
  };
  return (
    <main className="start">
      <form className="gate-card" onSubmit={submit}>
        <h1>Brand</h1>
        <Expect
          give="The brand or the Facebook page."
          does="Keeps the name. It does not search Meta."
          get="The product step."
        />
        <div className="stack">
          <label className="field">
            Brand or page
            <input value={brand} onChange={(event) => onChange(event.target.value)} autoComplete="organization" maxLength={80} />
            {error ? <span className="miss">{error}</span> : null}
          </label>
          <button type="submit" className="primary block">
            Continue
          </button>
        </div>
      </form>
    </main>
  );
}

function ProductStep({ product, onChange, onGenerate }: { product: string; onChange: (value: string) => void; onGenerate: (value: string) => void }) {
  const [error, setError] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = product.trim();
    if (value.length < 2) {
      setError("Add the product.");
      return;
    }
    onGenerate(value);
  };
  return (
    <main className="start">
      <form className="gate-card" onSubmit={submit}>
        <h1>Product</h1>
        <Expect
          give="What those ads sell."
          does="Starts the reading."
          get="A contact sheet, a 60-day graph, and three patterns. The pictures are the sample set."
        />
        <div className="stack">
          <label className="field">
            Product
            <input value={product} onChange={(event) => onChange(event.target.value)} autoComplete="off" maxLength={80} />
            {error ? <span className="miss">{error}</span> : null}
          </label>
          <button type="submit" className="primary block">
            Generate
          </button>
        </div>
      </form>
    </main>
  );
}

const LINES = ["The ads are in.", "The creatives are read.", "The patterns are ready."];

function Generating({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase(3);
      const timer = window.setTimeout(() => done.current(), 400);
      return () => window.clearTimeout(timer);
    }
    const timers = [700, 1400, 2100].map((ms, index) => window.setTimeout(() => setPhase(index + 1), ms));
    const timer = window.setTimeout(() => done.current(), 2600);
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(timer);
    };
  }, []);
  return (
    <main className="start">
      <div className="gate-card">
        <h1>Laying out the reading</h1>
        <Expect
          give="Nothing else."
          does="Places the sample creatives. Nothing is collected from Meta."
          get="The sheet, then the graph, then the patterns."
        />
        <ol className="status">
          {LINES.map((line, index) => (
            <li key={line} className={index < phase ? "done" : index === phase ? "now" : ""}>
              {line}
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
