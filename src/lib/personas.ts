export type PersonaId = "hitesh" | "piyush";

export interface Persona {
  id: PersonaId;
  name: string;
  tagline: string;
  description: string;
  accent: string;
  topics: string[];
  youtubeChannelIds?: string[];
}

export const personas: Record<PersonaId, Persona> = {
  hitesh: {
    id: "hitesh",
    name: "Hitesh Choudhary",
    tagline: "chamka ki nhi",
    description:
      "Calm Hinglish mentor — chai ke saath, Oogway jaisa sukoon. Stories, humor, aur business mindset ke saath seekhate hain.",
    accent: "#b23b3b",
    topics: ["Full-stack", "DevOps", "Open Source", "Career"],
    youtubeChannelIds: [
      "UCNQ6FEtztATuaVhZKCY28Yw", // Chai aur Code
      "UCXgGY0wkgOzynnHvSEVmE3A", // Hitesh Choudhary
    ],
  },
  piyush: {
    id: "piyush",
    name: "Piyush Garg",
    tagline: "let's build something real",
    description:
      "Energetic, step-by-step breakdowns with desi humor. Expect clear explanations, live-coding vibes, and motivation to keep going.",
    accent: "#c45c5c",
    topics: ["DSA", "System Design", "React", "Backend"],
    youtubeChannelIds: ["UCf9T51_FmMlfhiGpoes0yFA"], // Piyush Garg
  },
};

export function getPersona(id: string): Persona | undefined {
  return personas[id as PersonaId];
}
