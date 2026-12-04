import type { CSSProperties } from "react";
import { ArrowRight, Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Container } from "@/components/ui/Section";
import { figures, site } from "@/data/site";
import { formatINR } from "@/lib/utils";

/** Fine square grid, faded out towards the right with a mask. */
const GRID =
  "linear-gradient(rgb(20 33 61 / 0.06) 1px, transparent 1px), linear-gradient(90deg, rgb(20 33 61 / 0.06) 1px, transparent 1px)";
const FADE_RIGHT = "linear-gradient(to right, black 10%, transparent 75%)";

/** SVG children scale/rotate around their own centre. */
const OWN_CENTRE = "[transform-box:fill-box] origin-center";

/**
 * Warm apricot band with a navy pricing card. Sits directly above the footer.
 * A soft, slowly shifting cream-to-saffron gradient keeps it calm. A "network"
 * of member nodes with signals travelling between them, sonar-like ripples and
 * a shine on the button add gentle motion. Every animation is motion-safe only.
 */
export function MembershipCta() {
  const { joiningFee, annualFee, benefits } = site.membership;
  return (
    <section
      aria-labelledby="membership-cta-title"
      className="relative isolate overflow-hidden bg-gradient-to-br from-[#fdf3e2] via-[#f9e0b5] to-[#f2c47f] bg-[length:220%_220%] text-navy motion-safe:animate-gradient-pan"
    >
      {/* Decorations */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{ backgroundImage: GRID, backgroundSize: "48px 48px", maskImage: FADE_RIGHT, WebkitMaskImage: FADE_RIGHT }}
        />
        <div className="absolute -top-40 left-[15%] size-[34rem] rounded-full bg-white/60 blur-3xl motion-safe:animate-drift" />
        <div className="absolute -right-24 -bottom-40 size-[30rem] rounded-full bg-saffron/40 blur-3xl motion-safe:animate-drift-slow" />
        <Ripples className="absolute -top-60 -left-60 size-[32rem] text-navy/[0.12]" />
        <div className="absolute top-1/2 left-[34%] -translate-y-1/2">
          <div className="motion-safe:animate-drift-slow">
            <Network className="h-[44rem] w-auto text-navy/[0.16]" />
          </div>
        </div>
      </div>

      <Container className="grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <Reveal>
          <p className="eyebrow text-saffron-deep">Membership</p>
          <h2 id="membership-cta-title" className="heading-display mt-2 text-5xl sm:text-6xl lg:text-7xl">
            Join My Yuvan
          </h2>
          <div aria-hidden className="mt-5 flex items-center gap-1.5">
            <span className="h-1 w-14 bg-navy" />
            <span className="h-1 w-4 bg-saffron" />
            <span className="h-1 w-2 bg-navy/30" />
          </div>
          <p className="mt-6 max-w-md text-lg leading-relaxed font-medium">
            Join {figures.members} members. One membership opens every door in the network: your chapter, our events
            and all eight verticals.
          </p>
          <div className="mt-8">
            <ButtonLink href="/contact" size="lg" variant="outline" className="bg-white/40 backdrop-blur-sm">
              Talk to us
            </ButtonLink>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative">
            {/* Offset frame behind the card */}
            <div aria-hidden className="absolute inset-0 translate-x-4 translate-y-4 border-2 border-navy/30" />
            <div className="relative overflow-hidden bg-navy p-8 text-white shadow-lift sm:p-10">
              <Ripples className="pointer-events-none absolute -top-28 -right-28 size-72 text-saffron/[0.18]" />
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-saffron via-[#fff1cf] to-saffron bg-[length:200%_100%] motion-safe:animate-sheen"
              />
              <p className="relative text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">Annual membership</p>
              <p className="relative mt-1">
                <span className="font-display text-6xl font-bold text-saffron">{formatINR(annualFee)}</span>
                <span className="ml-1 text-white/80">/ year</span>
              </p>
              <p className="relative mt-1 text-sm text-white/75">+ {formatINR(joiningFee)} one-time joining fee</p>
              <ul className="relative mt-8 space-y-4 border-t border-white/15 pt-8">
                {benefits.map((b) => (
                  <li key={b} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center bg-saffron text-navy">
                      <Check className="size-3.5" strokeWidth={3} aria-hidden />
                    </span>
                    <span className="text-white/95">{b}</span>
                  </li>
                ))}
              </ul>
              <ButtonLink href="/join" size="lg" className="relative mt-8 w-full overflow-hidden">
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/4 -translate-x-[160%] bg-gradient-to-r from-transparent via-white/45 to-transparent motion-safe:animate-shine"
                />
                Join My Yuvan <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/** Concentric rings with sonar-style ripples expanding outwards. */
function Ripples({ className }: { className?: string }) {
  return (
    <svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" aria-hidden className={className}>
      {[98, 82, 66, 50, 34].map((r) => (
        <circle key={r} r={r} strokeWidth="1" />
      ))}
      {[0, 3, 6].map((delay) => (
        <circle
          key={delay}
          r="98"
          strokeWidth="1.6"
          className={`opacity-0 motion-safe:animate-ripple motion-reduce:hidden ${OWN_CENTRE}`}
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </svg>
  );
}

/* A loose constellation of members (nodes) and connections (links). */
const NODES: [number, number, number][] = [
  [60, 90, 5], [190, 40, 4], [300, 130, 7], [440, 70, 4], [540, 170, 5],
  [120, 230, 4], [250, 280, 5], [400, 250, 8], [520, 330, 4], [70, 380, 6],
  [200, 430, 4], [330, 400, 5], [470, 460, 6], [130, 560, 4], [290, 540, 7],
  [430, 600, 4], [560, 560, 5], [60, 680, 5], [230, 680, 4], [380, 720, 6], [520, 690, 4],
];
const LINKS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 2], [2, 6], [2, 7], [3, 7], [4, 7], [4, 8], [7, 8],
  [5, 6], [6, 7], [5, 9], [9, 6], [6, 10], [6, 11], [7, 11], [8, 12], [11, 12], [9, 10], [10, 11],
  [10, 13], [10, 14], [11, 14], [12, 14], [12, 15], [12, 16], [14, 15], [15, 16], [13, 17], [13, 18],
  [14, 18], [14, 19], [15, 19], [16, 20], [19, 20], [17, 18], [18, 19],
];
/** Nodes highlighted in saffron, each with a soft pulse. */
const ACCENTS = [2, 7, 11, 14, 19];
/** Links that carry a flowing saffron dash. */
const FLOWING = LINKS.filter(([a, b]) => ACCENTS.includes(a) || ACCENTS.includes(b));
/** Multi-hop routes that a glowing "signal" travels along. */
const ROUTES = [
  { nodes: [0, 5, 6, 11, 14, 19, 20], dur: 11, begin: 0 },
  { nodes: [3, 7, 11, 12, 16], dur: 8, begin: -3 },
  { nodes: [4, 8, 12, 15, 14, 10, 9], dur: 10, begin: -6 },
  { nodes: [1, 2, 6, 10, 13, 17], dur: 9, begin: -1.5 },
];
const routePath = (ids: number[]) => ids.map((id, i) => `${i ? "L" : "M"}${NODES[id][0]} ${NODES[id][1]}`).join(" ");

function Network({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 620 780" aria-hidden className={className}>
      <g stroke="currentColor" strokeWidth="1.2">
        {LINKS.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} />
        ))}
      </g>

      {/* Flowing dashes along the accent connections */}
      <g stroke="#e89424" strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="6 18" strokeLinecap="round" className="motion-reduce:hidden">
        {FLOWING.map(([a, b], i) => (
          <line
            key={`f${a}-${b}`}
            x1={NODES[a][0]}
            y1={NODES[a][1]}
            x2={NODES[b][0]}
            y2={NODES[b][1]}
            className="motion-safe:animate-flow"
            style={{ animationDelay: `${-(i % 6) * 0.4}s` } as CSSProperties}
          />
        ))}
      </g>

      {NODES.map(([x, y, r], i) =>
        ACCENTS.includes(i) ? (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={r + 6}
              fill="none"
              stroke="#e89424"
              strokeWidth="1.4"
              className={`opacity-0 motion-safe:animate-node-pulse motion-reduce:hidden ${OWN_CENTRE}`}
              style={{ animationDelay: `${-ACCENTS.indexOf(i) * 0.65}s` }}
            />
            <circle cx={x} cy={y} r={r + 7} fill="none" stroke="#e89424" strokeOpacity="0.5" strokeWidth="1.2" />
            <circle cx={x} cy={y} r={r} fill="#e89424" fillOpacity="0.85" />
          </g>
        ) : (
          <circle key={i} cx={x} cy={y} r={r} fill="currentColor" />
        ),
      )}

      {/* Travelling signals */}
      {ROUTES.map(({ nodes, dur, begin }) => (
        <g key={nodes.join("-")} className="motion-reduce:hidden">
          <circle r="11" fill="#e89424" fillOpacity="0.22" />
          <circle r="4.5" fill="#e89424" />
          <animateMotion dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" path={routePath(nodes)} />
        </g>
      ))}
    </svg>
  );
}
