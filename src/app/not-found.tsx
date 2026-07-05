import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
      <h1 className="hand-title text-5xl text-ink">404</h1>
      <p className="hand-body mt-4 text-lg text-chalk-muted">
        yeh mentor nahi mila...
      </p>
      <Link
        href="/"
        className="hand-title mt-8 text-xl text-ink underline-sketch"
      >
        wapas jao →
      </Link>
    </main>
  );
}
