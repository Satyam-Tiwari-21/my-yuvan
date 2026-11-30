import { CountUp } from "@/components/ui/CountUp";
import { Curve } from "@/components/ui/Curve";
import { Media } from "@/components/ui/Media";
import { Container } from "@/components/ui/Section";
import { site } from "@/data/site";

/** Full-width curved image band with the traction figures counting up. */
export function TractionStrip({
  curveColor = "text-cream",
  curveTop,
  curveBottom,
}: {
  curveColor?: string;
  /** Colour classes of the neighbouring sections (default: curveColor). */
  curveTop?: string;
  curveBottom?: string;
}) {
  return (
    <section aria-labelledby="traction-title" className="relative isolate overflow-hidden bg-teal-deep text-cream">
      <Curve position="top" className={curveTop ?? curveColor} />
      <Media image="about-band" sizes="100vw" className="-z-20" decorative showLabel={false} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-teal-deep/85" />
      <Container className="py-24 sm:py-28 lg:py-36">
        <div className="text-center">
          <p className="font-script text-3xl text-saffron sm:text-4xl">Growing Together</p>
          <h2 id="traction-title" className="heading-display mt-3 text-2xl text-cream sm:text-3xl">
            Our journey so far
          </h2>
        </div>
        <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {site.stats.map((s) => (
            <div key={s.label} className="relative flex flex-col text-center lg:border-l lg:border-cream/15 lg:first:border-l-0">
              <dt className="order-2 mt-2 text-sm tracking-wide text-cream/80 sm:text-base">{s.label}</dt>
              <dd className="order-1 font-display text-5xl text-saffron sm:text-6xl lg:text-7xl">
                <CountUp value={s.value} suffix={s.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </Container>
      <Curve position="bottom" className={curveBottom ?? curveColor} />
    </section>
  );
}
