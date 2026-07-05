import Link from "next/link";
import type { Persona } from "@/lib/personas";

interface PersonaCardProps {
  persona: Persona;
}

export function PersonaCard({ persona }: PersonaCardProps) {
  return (
    <Link
      href={`/chat/${persona.id}`}
      className="group block w-full max-w-sm wobble-hover"
    >
      <article className="sketch-border bg-surface-raised/60 p-8 backdrop-blur-sm transition-colors group-hover:border-ink-muted group-hover:bg-surface-raised">
        <header className="mb-4">
          <p className="hand-body text-sm text-ink-muted">talk to</p>
          <h2 className="hand-title text-3xl text-ink md:text-4xl">
            {persona.name}
          </h2>
          <p className="hand-title mt-1 text-lg text-ink-muted italic">
            &ldquo;{persona.tagline}&rdquo;
          </p>
        </header>

        <p className="hand-title mt-8 text-right text-lg text-ink opacity-60 transition-opacity group-hover:opacity-100">
          start chatting →
        </p>
      </article>
    </Link>
  );
}
