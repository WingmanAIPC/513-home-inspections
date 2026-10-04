import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center px-6 py-32 text-center">
      <div>
        <p className="text-8xl font-bold tracking-tight text-brand">404</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink">We could not find that page.</h1>
        <p className="mt-3 text-muted">It may have moved. The links below will get you back on track.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white">
            Home
          </Link>
          <Link href="/services" className="rounded-full border border-line bg-white px-6 py-3 text-sm font-semibold text-ink">
            Services
          </Link>
        </div>
      </div>
    </main>
  );
}
