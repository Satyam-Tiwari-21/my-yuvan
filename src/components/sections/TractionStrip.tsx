import { CountUp } from "@/components/ui/CountUp";
import { Container } from "@/components/ui/Section";
import { site } from "@/data/site";

/** Full-width saffron band with the traction figures counting up (navy on saffron = 6.8:1). */
export function TractionStrip() {
  return (
    <section aria-labelledby="traction-title" className="relative bg-saffron text-navy">
      <Container className="py-14 sm:py-16 lg:py-20">
        <h2 id="traction-title" className="sr-only">
          Our journey so far
        </h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {site.stats.map((s) => (
            <div key={s.label} className="relative flex flex-col text-center lg:border-l-2 lg:border-navy/20 lg:first:border-l-0">
              <dt className="order-2 mt-1 font-display text-sm font-bold tracking-[0.14em] uppercase sm:text-base">
                {s.label}
              </dt>
              <dd className="order-1 font-display text-5xl font-bold sm:text-6xl lg:text-7xl">
                <CountUp value={s.value} suffix={s.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
