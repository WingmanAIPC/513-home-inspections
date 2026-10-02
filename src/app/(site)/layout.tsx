import { CtaBand, Footer } from "@/components/site/footer";
import { Header, MobileCta } from "@/components/site/header";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      {/* Without JavaScript nothing can trigger the scroll reveal, so show everything. */}
      <noscript>
        <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <CtaBand />
      <Footer />
      <MobileCta />
    </>
  );
}
