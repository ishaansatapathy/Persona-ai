import { notFound } from "next/navigation";
import { ChatWindow } from "@/components/ChatWindow";
import { getPersona } from "@/lib/personas";

interface ChatPageProps {
  params: Promise<{ persona: string }>;
}

export default async function ChatPage({ params }: ChatPageProps) {
  const { persona: personaId } = await params;
  const persona = getPersona(personaId);

  if (!persona) {
    notFound();
  }

  return <ChatWindow persona={persona} />;
}
