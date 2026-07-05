import { PersonaCard } from "@/components/PersonaCard";
import { personas } from "@/lib/personas";

export default function HomePage() {
  const personaList = Object.values(personas);

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-16">
      <div className="mx-auto w-full max-w-4xl text-center">
        <p className="hand-body mb-2 text-sm tracking-wide text-ink-muted uppercase">
          persona ai
        </p>

        <h1 className="hand-title mb-4 text-4xl text-ink md:text-6xl lg:text-7xl">
          Your learning journey starts here.
        </h1>

        <p className="hand-body mx-auto mb-16 max-w-lg text-lg text-chalk-muted md:text-xl">
          Pick a mentor. Ask anything. Get answers in their style, their energy,
          their way of teaching.
        </p>

        <div className="flex flex-col items-center justify-center gap-8 md:flex-row md:items-stretch md:gap-10">
          {personaList.map((persona) => (
            <PersonaCard key={persona.id} persona={persona} />
          ))}
        </div>

        <p className="hand-body mt-20 text-sm text-ink-faint">
          built with love · powered by openai
        </p>
      </div>

      <div
        className="pointer-events-none fixed bottom-8 right-8 hidden opacity-20 md:block"
        aria-hidden
      >
        <svg
          width="80"
          height="80"
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M10 40 Q20 10 40 15 T70 35 Q75 55 50 65 T15 55"
            stroke="#b23b3b"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M25 45 Q35 35 45 40"
            stroke="#b23b3b"
            strokeWidth="1"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </main>
  );
}
