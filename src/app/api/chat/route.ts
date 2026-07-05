import OpenAI from "openai";
import { getSystemPrompt } from "@/lib/prompts";
import { getPersona } from "@/lib/personas";
import {
  buildVideoSearchQuery,
  isVideoRequest,
  resolveVideoChannelIds,
  searchChannelVideos,
  getChannelLabel,
  type YouTubeVideo,
} from "@/lib/youtube";
import type { PersonaId } from "@/lib/personas";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey || apiKey === "sk-your-key-here") {
      return Response.json(
        { error: "OpenAI API key not configured. Add it to .env.local" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { personaId, messages } = body as {
      personaId: string;
      messages: ChatMessage[];
    };

    if (!personaId || !messages?.length) {
      return Response.json(
        { error: "personaId and messages are required" },
        { status: 400 }
      );
    }

    const persona = getPersona(personaId);
    let systemPrompt = getSystemPrompt(personaId);

    if (!persona || !systemPrompt) {
      return Response.json({ error: "Unknown persona" }, { status: 400 });
    }

    const lastUserMessage = [...messages]
      .reverse()
      .find((m) => m.role === "user");

    let videos: YouTubeVideo[] = [];

    if (
      lastUserMessage &&
      isVideoRequest(lastUserMessage.content, messages)
    ) {
      const channelIds = resolveVideoChannelIds(
        personaId as PersonaId,
        lastUserMessage.content,
        messages
      );

      if (channelIds.length) {
        const query = buildVideoSearchQuery(messages);
        videos = await searchChannelVideos(query, {
          channelIds,
          maxResults: 3,
        });

        if (videos.length) {
          const channelNote = channelIds.map(getChannelLabel).join(", ");
          const videoList = videos
            .map((v, i) => `${i + 1}. "${v.title}" (${v.channelTitle})`)
            .join("\n");

          systemPrompt += `\n\nThe user asked for a video/link. Real videos were found from: ${channelNote}.\n${videoList}\nRecommend these in your style. Video cards with clickable links appear BELOW your message automatically — tell user to check neeche the cards. NEVER say you cannot send links or videos. Say something like "Neeche cards aa gayi hain, wahan se dekh lo ji". Don't paste raw URLs in text.`;
        } else {
          systemPrompt += `\n\nThe user asked for a video but none matched the search. Apologize briefly and suggest a specific topic — do NOT say you cannot send links.`;
        }
      }
    }

    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ],
      temperature: 0.8,
      max_tokens: 800,
    });

    const reply = completion.choices[0]?.message?.content;

    if (!reply) {
      return Response.json(
        { error: "No response from model" },
        { status: 500 }
      );
    }

    return Response.json({ reply, videos });
  } catch (err) {
    console.error("Chat API error:", err);
    return Response.json(
      { error: "Something went wrong. Check your API key and try again." },
      { status: 500 }
    );
  }
}
