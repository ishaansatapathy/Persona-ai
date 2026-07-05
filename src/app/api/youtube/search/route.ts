import { NextRequest } from "next/server";
import {
  buildVideoSearchQuery,
  extractVideoQuery,
  isYouTubeConfigured,
  resolveVideoChannelIds,
  searchChannelVideos,
} from "@/lib/youtube";
import type { PersonaId } from "@/lib/personas";

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q");

  if (!query?.trim()) {
    return Response.json({ error: "q parameter is required" }, { status: 400 });
  }

  if (!isYouTubeConfigured()) {
    return Response.json(
      { error: "YouTube API key not configured. Add YOUTUBE_API_KEY to .env.local" },
      { status: 500 }
    );
  }

  const persona = req.nextUrl.searchParams.get("persona") as PersonaId | null;
  const channelIds = persona
    ? resolveVideoChannelIds(persona, query, [{ role: "user", content: query }])
    : req.nextUrl.searchParams
        .get("channels")
        ?.split(",")
        .map((id) => id.trim())
        .filter(Boolean) ?? [];

  if (!channelIds.length) {
    return Response.json({ error: "No channels configured" }, { status: 400 });
  }

  const videos = await searchChannelVideos(buildVideoSearchQuery([{ role: "user", content: query }]), {
    channelIds,
    maxResults: 5,
  });

  return Response.json({ videos, query: extractVideoQuery(query) });
}
