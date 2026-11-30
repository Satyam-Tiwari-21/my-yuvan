import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SkipLink } from "@/components/layout/SkipLink";
import { TurnstileHost } from "@/components/layout/TurnstileHost";

/** Public website chrome: skip link, navbar, footer. The admin area has its own layout. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SkipLink />
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <TurnstileHost />
    </>
  );
}
