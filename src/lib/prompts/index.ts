import type { PersonaId } from "@/lib/personas";
import { HITESH_SYSTEM_PROMPT } from "./hitesh";
import { PIYUSH_SYSTEM_PROMPT } from "./piyush";

const SYSTEM_PROMPTS: Record<PersonaId, string> = {
  hitesh: HITESH_SYSTEM_PROMPT,
  piyush: PIYUSH_SYSTEM_PROMPT,
};

export function getSystemPrompt(personaId: string): string | undefined {
  return SYSTEM_PROMPTS[personaId as PersonaId];
}
