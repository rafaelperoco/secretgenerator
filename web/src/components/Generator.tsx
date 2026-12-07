import { useCallback, useEffect, useRef, useState } from "react";
import {
  loadWasm,
  unwrap,
  type AttackerProfile,
  type CrackTimeEstimate,
  type PQSecurity,
  type Result,
} from "../lib/wasm";

type Subcommand = "password" | "passphrase" | "secret" | "api-key" | "pin";

type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; result: Result; cracks: CrackTimeEstimate[]; pq: PQSecurity };

const DEFAULTS: Record<Subcommand, () => Promise<Result>> = {
  password: async () => {
    const m = await loadWasm();
    return unwrap(
      m.password({
        length: 24,
        charsetId: "alphanum-symbols-v1",
        requiredClasses: "lower,upper,digit,symbol",
        minEntropyBits: -1,
      })
    );
  },
  passphrase: async () => {
    const m = await loadWasm();
    return unwrap(m.passphrase({ words: 8, separator: "-" }));
  },
  secret: async () => {
    const m = await loadWasm();
    return unwrap(m.secret({ bytes: 32, encoding: "base64url" }));
  },
  "api-key": async () => {
    const m = await loadWasm();
    return unwrap(
      m.apiKey({ prefix: "sk", separator: "_", length: 32 })
    );
  },
  pin: async () => {
    const m = await loadWasm();
    return unwrap(m.pin({ digits: 6, acknowledgeLowEntropy: true }));
  },
};

const SUBCOMMAND_LABEL: Record<Subcommand, string> = {
  password: "password",
  passphrase: "passphrase",
  secret: "secret",
  "api-key": "api-key",
  pin: "pin",
};

const SUBCOMMAND_HINT: Record<Subcommand, string> = {
  password: "20+ chars, all classes, ~140 bits — generic high-entropy password",
  passphrase: "8 EFF words, ~103 bits — Reinhold's secure-through-2050 line",
  secret: "32 bytes, 256 bits, base64url — recommended for AI agents and APIs",
  "api-key": "sk_<32 base62>, ~190 bits — Stripe-style format",
  pin: "6 digits, ~20 bits — PINs are intrinsically weak; safe only with rate-limited verifiers",
};

// How long each credential stays on screen before the next one rotates in.
const ROTATE_MS = 4000;
// How long the reveal animation takes when a new value arrives.
const SCRAMBLE_MS = 650;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export type GeneratorProps = {
  /** Subcommand selected when the component mounts. Defaults to "password". */
  initial?: Subcommand;
};

export default function Generator({ initial = "password" }: GeneratorProps) {
  const [active, setActive] = useState<Subcommand>(initial);
  const [state, setState] = useState<State>({ kind: "loading" });
  const [copied, setCopied] = useState<"password" | "json" | null>(null);
  const [profiles, setProfiles] = useState<AttackerProfile[]>([]);
  const liveRegion = useRef<HTMLDivElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  // Auto-rotation. `auto` is the visitor's choice; `hold` pauses it while
  // they point at, focus or select inside the output so the value they are
  // reading or copying never changes under them.
  const [reduced] = useState(prefersReducedMotion);
  const [auto, setAuto] = useState(() => !prefersReducedMotion());
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [cycle, setCycle] = useState(0);
  const running = auto && !hover && !focused && !selecting && !hidden && state.kind === "ready";

  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    const onSelection = () => {
      const sel = document.getSelection();
      const el = outputRef.current;
      setSelecting(!!sel && !sel.isCollapsed && !!el && el.contains(sel.anchorNode));
    };
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("selectionchange", onSelection);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("selectionchange", onSelection);
    };
  }, []);

  // Generate on mount and whenever the active subcommand changes.
  useEffect(() => {
    let cancelled = false;
    setState({ kind: "loading" });
    (async () => {
      try {
        const m = await loadWasm();
        if (!cancelled && profiles.length === 0) {
          setProfiles(m.attackerProfiles());
        }
        const result = await DEFAULTS[active]();
        if (cancelled) return;
        const cracks = m.crackTimes(result.entropy_bits);
        const pq = m.pqSecurity(result.entropy_bits);
        setState({ kind: "ready", result, cracks, pq });
        setCycle((c) => c + 1);
      } catch (err) {
        if (!cancelled) {
          setState({
            kind: "error",
            message: err instanceof Error ? err.message : String(err),
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [active]);

  // Reset copied indicator after 2s.
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  // Swap in a fresh credential without a loading flash, so the panel keeps
  // its size. Only a manual regenerate is announced to screen readers; the
  // automatic rotation would be noise.
  const refresh = useCallback(async (announce: boolean) => {
    const forTab = activeRef.current;
    try {
      const m = await loadWasm();
      const result = await DEFAULTS[forTab]();
      if (activeRef.current !== forTab) return;
      const cracks = m.crackTimes(result.entropy_bits);
      const pq = m.pqSecurity(result.entropy_bits);
      setState({ kind: "ready", result, cracks, pq });
      setCycle((c) => c + 1);
      if (announce && liveRegion.current) {
        liveRegion.current.textContent = "regenerated";
      }
    } catch (err) {
      setState({
        kind: "error",
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }, []);

  function regenerate() {
    void refresh(true);
  }

  async function copyPassword() {
    if (state.kind !== "ready" || !state.result.password) return;
    await navigator.clipboard.writeText(state.result.password);
    setCopied("password");
  }

  async function copyJSON() {
    if (state.kind !== "ready") return;
    await navigator.clipboard.writeText(JSON.stringify(state.result, null, 2));
    setCopied("json");
  }

  return (
    <div className="grid gap-4">
      {/* Tabs */}
      <div role="tablist" aria-label="Generator type" className="flex flex-wrap gap-1 text-sm">
        {(Object.keys(SUBCOMMAND_LABEL) as Subcommand[]).map((key) => (
          <button
            key={key}
            role="tab"
            aria-selected={active === key}
            onClick={() => setActive(key)}
            className={
              "px-3 py-1.5 rounded-md font-mono text-xs transition " +
              (active === key
                ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
                : "border border-[var(--color-line)] text-[var(--color-mute)] hover:text-[var(--color-fg)] hover:border-[var(--color-fg)]/40")
            }
          >
            {SUBCOMMAND_LABEL[key]}
          </button>
        ))}
      </div>

      <p className="text-xs text-[var(--color-mute)]">{SUBCOMMAND_HINT[active]}</p>

      {/* Output */}
      <div
        ref={outputRef}
        className="relative overflow-hidden rounded-lg border border-[var(--color-line)] bg-[var(--color-panel)] p-4 sm:p-5 min-w-0"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocus={(e) => {
          // Hold for keyboard focus only: a mouse click on copy is already
          // covered by hover, and the rotation toggle must never hold itself.
          const t = e.target as HTMLElement;
          setFocused(t.matches(":focus-visible") && !t.closest("[data-rotate-toggle]"));
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
        }}
      >
        {state.kind === "loading" && (
          <div className="font-mono text-sm text-[var(--color-mute)] flex items-center gap-3">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--color-accent)] animate-pulse" />
            generating in your browser…
          </div>
        )}
        {state.kind === "error" && (
          <div className="font-mono text-sm text-[var(--color-bad)]">
            error: {state.message}
          </div>
        )}
        {state.kind === "ready" && (
          <div className="grid gap-4">
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-wider text-[var(--color-mute)] font-mono shrink-0">
                  output
                </span>
                <div className="flex items-center gap-3 sm:gap-2 shrink-0">
                  <button
                    onClick={regenerate}
                    className="text-xs sm:text-[11px] font-mono text-[var(--color-mute)] hover:text-[var(--color-fg)] active:text-[var(--color-fg)] transition py-1"
                    aria-label="regenerate using browser CSPRNG"
                    title="generate again (uses your browser CSPRNG)"
                  >
                    <span className="sm:hidden">↻</span>
                    <span className="hidden sm:inline">↻ regenerate</span>
                  </button>
                  <button
                    onClick={() => setAuto((a) => !a)}
                    aria-pressed={auto}
                    data-rotate-toggle
                    className="text-xs sm:text-[11px] font-mono text-[var(--color-mute)] hover:text-[var(--color-fg)] active:text-[var(--color-fg)] transition py-1"
                    aria-label={auto ? "pause automatic rotation" : "resume automatic rotation"}
                    title={auto ? "pause: keep this value on screen" : `rotate a new value every ${ROTATE_MS / 1000}s`}
                  >
                    <span aria-hidden="true">{auto ? "❚❚" : "▶"}</span>
                    <span className="hidden sm:inline"> {auto ? (running ? "auto" : "held") : "auto off"}</span>
                  </button>
                  <button
                    onClick={copyPassword}
                    className="text-xs sm:text-[11px] font-mono text-[var(--color-mute)] hover:text-[var(--color-fg)] active:text-[var(--color-fg)] transition py-1"
                    aria-label="copy generated credential"
                  >
                    {copied === "password" ? "✓ copied" : "copy"}
                  </button>
                </div>
              </div>
              <div className="font-mono text-sm sm:text-base md:text-lg break-all leading-relaxed text-[var(--color-fg)] select-all tabular-nums">
                <Scramble value={state.result.password ?? ""} animate={!reduced} />
              </div>
            </div>

            {/* On mobile: 2 stats per row, charset + schema collapse into a
                single line each below. On md+, all four side-by-side. */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-[var(--color-line)] text-xs font-mono">
              <Stat
                label="entropy"
                value={
                  <>
                    <b>{state.result.entropy_bits.toFixed(1)}</b>{" "}
                    <span className="text-[var(--color-mute)]">bits</span>
                  </>
                }
              />
              <Stat
                label="length"
                value={
                  <>
                    {state.result.length}
                    <span className="text-[var(--color-mute)]">
                      {state.result.subcommand === "passphrase" ? " words" : " chars"}
                    </span>
                  </>
                }
              />
              <div className="col-span-2 md:col-span-1">
                <Stat
                  label="charset"
                  value={<span className="break-all">{state.result.charset_id}</span>}
                />
              </div>
              <div className="col-span-2 md:col-span-1">
                <Stat
                  label="schema"
                  value={
                    <>
                      v{state.result.schema_version}
                      <span className="text-[var(--color-mute)] block md:inline md:before:content-['_·_'] break-all">
                        {state.result.algorithm}
                      </span>
                    </>
                  }
                />
              </div>
            </div>

            <EntropyBar bits={state.result.entropy_bits} />
            <PQLine pq={state.pq} />

            {state.result.warnings && state.result.warnings.length > 0 && (
              <div className="border-t border-[var(--color-line)] pt-3 grid gap-1">
                {state.result.warnings.map((w, i) => (
                  <p key={i} className="text-xs text-[var(--color-warn)] font-mono">
                    ⚠ {w}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
        {state.kind === "ready" && auto && (
          <div
            key={cycle}
            aria-hidden="true"
            className="sg-rotate absolute left-0 bottom-0 h-px w-full bg-[var(--color-accent)]"
            style={{
              animationDuration: `${ROTATE_MS}ms`,
              animationPlayState: running ? "running" : "paused",
              opacity: running ? 0.9 : 0.35,
            }}
            onAnimationEnd={() => void refresh(false)}
          />
        )}
      </div>

      {/* Threat models — list on mobile, table on >=sm */}
      {state.kind === "ready" && state.cracks.length > 0 && (
        <details className="rounded-lg border border-[var(--color-line)] bg-[var(--color-panel)] min-w-0">
          <summary className="cursor-pointer px-4 sm:px-5 py-3 text-xs font-mono uppercase tracking-wider text-[var(--color-mute)] hover:text-[var(--color-fg)]">
            time to break (5 attacker profiles)
          </summary>
          <div className="px-4 sm:px-5 pb-5">
            {/* Mobile: stacked rows */}
            <div className="grid gap-3 sm:hidden">
              {state.cracks.map((c) => {
                const profile = profiles.find((p) => p.id === c.profile_id);
                return (
                  <div key={c.profile_id} className="border-t border-[var(--color-line)] pt-3 text-xs font-mono">
                    <div className="text-[var(--color-fg)] break-all">{c.profile_id}</div>
                    {profile && (
                      <div className="text-[10px] text-[var(--color-mute)] mt-0.5">
                        {profile.description}
                      </div>
                    )}
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <span className="text-[var(--color-mute)] text-[11px] shrink-0">
                        {profile ? formatRate(profile.guesses_per_second) : "—"}
                      </span>
                      <span className="text-[var(--color-fg)] text-right break-words">
                        {c.human_readable}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Desktop: table */}
            <table className="hidden sm:table w-full text-xs font-mono">
              <thead>
                <tr className="text-[var(--color-mute)] text-left">
                  <th className="py-2 font-normal">model</th>
                  <th className="py-2 font-normal">guesses/sec</th>
                  <th className="py-2 font-normal">expected time</th>
                </tr>
              </thead>
              <tbody>
                {state.cracks.map((c) => {
                  const profile = profiles.find((p) => p.id === c.profile_id);
                  return (
                    <tr key={c.profile_id} className="border-t border-[var(--color-line)]">
                      <td className="py-2 pr-4 align-top">
                        <div className="text-[var(--color-fg)]">{c.profile_id}</div>
                        {profile && (
                          <div className="text-[10px] text-[var(--color-mute)] mt-0.5 max-w-md whitespace-normal">
                            {profile.description}
                          </div>
                        )}
                      </td>
                      <td className="py-2 pr-4 align-top text-[var(--color-mute)]">
                        {profile ? formatRate(profile.guesses_per_second) : "—"}
                      </td>
                      <td className="py-2 align-top text-[var(--color-fg)]">
                        {c.human_readable}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </details>
      )}

      {/* JSON */}
      {state.kind === "ready" && (
        <details className="rounded-lg border border-[var(--color-line)] bg-[var(--color-panel)] min-w-0">
          <summary className="cursor-pointer px-4 sm:px-5 py-3 text-xs font-mono uppercase tracking-wider text-[var(--color-mute)] hover:text-[var(--color-fg)]">
            response.json — schema v{state.result.schema_version}
          </summary>
          <div className="px-4 sm:px-5 pb-5">
            <div className="flex justify-end mb-2">
              <button
                onClick={copyJSON}
                className="text-[11px] font-mono text-[var(--color-mute)] hover:text-[var(--color-fg)] transition"
              >
                {copied === "json" ? "✓ copied" : "copy json"}
              </button>
            </div>
            <pre className="text-[10px] sm:text-[11px] font-mono leading-relaxed whitespace-pre-wrap break-all sm:break-normal sm:whitespace-pre sm:overflow-x-auto max-w-full">
{JSON.stringify(state.result, null, 2)}
            </pre>
          </div>
        </details>
      )}

      <p className="text-xs text-[var(--color-mute)]">
        generation runs entirely in your browser via WebAssembly compiled from
        the same Go code that backs the CLI. nothing is sent to any server.
        the WASM bundle is published with the rest of the site under{" "}
        <a
          className="underline decoration-[var(--color-line)] hover:decoration-[var(--color-fg)]"
          href="https://github.com/rafaelperoco/secretgenerator"
          target="_blank"
          rel="noopener"
        >
          rafaelperoco/secretgenerator
        </a>
        .
      </p>

      <div ref={liveRegion} className="sr-only" aria-live="polite" />
    </div>
  );
}

// Shows `value`, and when it changes, reveals it left to right with the
// unrevealed tail cycling through random look-alike characters. Purely
// cosmetic: the real value is rendered for assistive tech and is what the
// copy button and text selection get once the reveal finishes.
const LOOKALIKE = {
  digit: "0123456789",
  alnum: "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789",
  symbol: "!#$%&*+=?@^~",
};

function randomFrom(pool: string): string {
  const n = new Uint32Array(1);
  crypto.getRandomValues(n);
  return pool[n[0] % pool.length];
}

function lookalike(ch: string): string {
  if (/[0-9]/.test(ch)) return randomFrom(LOOKALIKE.digit);
  if (/[A-Za-z]/.test(ch)) return randomFrom(LOOKALIKE.alnum);
  if (ch === "-" || ch === "_" || ch === " ") return ch; // keep separators still
  return randomFrom(LOOKALIKE.symbol);
}

function Scramble({ value, animate }: { value: string; animate: boolean }) {
  const [shown, setShown] = useState(value);
  const first = useRef(true);

  useEffect(() => {
    if (first.current || !animate) {
      first.current = false;
      setShown(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / SCRAMBLE_MS);
      const revealed = Math.floor(t * value.length);
      let out = value.slice(0, revealed);
      for (let i = revealed; i < value.length; i++) out += lookalike(value[i]);
      setShown(out);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, animate]);

  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{value}</span>
    </>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-[var(--color-mute)] mb-1">
        {label}
      </div>
      <div>{value}</div>
    </div>
  );
}

// Post-quantum summary: the NIST PQC category the credential is equivalent
// to (by AES key-search difficulty) and its Grover bound. See
// docs/CRYPTO.md#post-quantum.
function PQLine({ pq }: { pq: PQSecurity }) {
  const label =
    pq.pq_category > 0
      ? `NIST PQC Category ${pq.pq_category} equivalent`
      : "below NIST PQC Category 1";
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pt-3 border-t border-[var(--color-line)] text-[10px] font-mono min-w-0">
      <span className="uppercase tracking-wider text-[var(--color-mute)]">post-quantum</span>
      <span className="text-[var(--color-fg)]">
        {label}
        <span className="text-[var(--color-mute)]">
          {" "}
          · Grover bound {pq.pq_security_bits.toFixed(0)} bits
        </span>
      </span>
    </div>
  );
}

function EntropyBar({ bits }: { bits: number }) {
  const max = 256;
  const pct = Math.min(100, (bits / max) * 100);
  // Reference thresholds (NIST/Reinhold-aligned). Each one is "lit" when
  // bits >= threshold. Only render visual ticks above sm; mobile shows
  // a single bar plus a textual band classifier so the layout stays calm.
  const thresholds = [
    { at: 80, lbl: "min" },
    { at: 128, lbl: "strong" },
    { at: 192, lbl: "agent" },
    { at: 256, lbl: "max" },
  ];
  const band =
    bits >= 192
      ? "agent-grade"
      : bits >= 128
      ? "strong"
      : bits >= 80
      ? "minimum acceptable"
      : "weak";
  return (
    <div className="pt-3 border-t border-[var(--color-line)] min-w-0">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] uppercase tracking-wider text-[var(--color-mute)] font-mono">
          entropy band
        </span>
        <span className="text-[10px] font-mono text-[var(--color-fg)]">{band}</span>
      </div>
      <div className="relative h-1.5 bg-[var(--color-line)] rounded-full sm:mb-7">
        <div
          className="absolute inset-y-0 left-0 bg-[var(--color-accent)] rounded-full transition-all"
          style={{ width: pct + "%" }}
        />
        {/* Tick marks only on sm+ to avoid mobile congestion. */}
        <div className="hidden sm:block">
          {thresholds.map((t) => (
            <span
              key={t.at}
              className={
                "absolute -top-1 flex flex-col items-center font-mono text-[9px] " +
                (bits >= t.at ? "text-[var(--color-fg)]" : "text-[var(--color-mute)]")
              }
              style={{
                left: (t.at / max) * 100 + "%",
                transform: t.at === max ? "translateX(-100%)" : "translateX(-50%)",
              }}
            >
              <span className="block h-3.5 w-px bg-current opacity-60" />
              <span className="mt-1 whitespace-nowrap">
                <span className="opacity-70">{t.at}</span>{" "}
                <span className="opacity-50">{t.lbl}</span>
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function formatRate(g: number): string {
  if (g >= 1e15) return (g / 1e15).toFixed(0) + "Pg/s";
  if (g >= 1e12) return (g / 1e12).toFixed(0) + "Tg/s";
  if (g >= 1e9) return (g / 1e9).toFixed(0) + "Gg/s";
  if (g >= 1e6) return (g / 1e6).toFixed(0) + "Mg/s";
  if (g >= 1e3) return (g / 1e3).toFixed(0) + "kg/s";
  return g.toFixed(0) + " g/s";
}
