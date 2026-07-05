import type { PersonaId } from "@/lib/personas";

export const YOUTUBE_CHANNELS = {
  CHAICODE: "UCNQ6FEtztATuaVhZKCY28Yw",
  HITESH_CHOUDHARY: "UCXgGY0wkgOzynnHvSEVmE3A",
  PIYUSH_GARG: "UCf9T51_FmMlfhiGpoes0yFA",
} as const;

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  url: string;
  channelTitle: string;
  publishedAt: string;
}

function getApiKey(): string | undefined {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key || key === "your-youtube-api-key-here") return undefined;
  return key;
}

/** Only when user explicitly asks for a video/series — not on normal questions. */
export function isVideoRequest(message: string): boolean {
  const m = message.toLowerCase();

  if (/\bvideo\b/.test(m)) return true;
  if (/\byoutube\b/.test(m)) return true;
  if (/\byt\b/.test(m)) return true;
  if (/\bseries\b/.test(m)) return true;
  if (/\bplaylist\b/.test(m)) return true;
  if (/(acha|accha|koi)\s+(sa\s+)?video/.test(m)) return true;
  if (
    /video\s+(dikhao|dikha do|bhejo|bhej do|dedo|de do|chahiye|milega|do|dena|recommend|suggest|batao|share|link)/.test(
      m
    )
  )
    return true;
  if (
    /(dikhao|dikha do|bhejo|bhej do|dedo|de do|batao|recommend|suggest).{0,30}\b(video|series|playlist)\b/.test(
      m
    )
  )
    return true;
  if (/(series|playlist|video).{0,20}(chahiye|chahiye tha|dedo|bhejo|dikhao)/.test(m))
    return true;
  if (/channel\s+se/.test(m) && /(chahiye|series|video|playlist|yt|youtube)/.test(m))
    return true;

  return false;
}

export function extractVideoQuery(message: string): string {
  const cleaned = message
    .replace(
      /\b(video|videos|youtube|yt|series|playlist|dikhao|dikha do|bhejo|bhej do|link|de do|dedo|chaicode|chai aur code|chahiye|please|plz|sir|ji|mujhe|meko|koi|acha|accha|sa|watch|share karo|hitesh choudhary|hitesh|hinglish|hindi|english|content|recommend|suggest|batao|milega|dena|apke|channel|tha|se|ek|ka|ki|ke|ko)\b/gi,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();

  return cleaned || message.trim();
}

/** Hitesh: Chaicode = Hinglish, Hitesh Choudhary channel = proper English. */
export function resolveVideoChannelIds(
  personaId: PersonaId,
  message: string
): string[] {
  if (personaId === "piyush") {
    return [YOUTUBE_CHANNELS.PIYUSH_GARG];
  }

  if (personaId === "hitesh") {
    const wantsEnglish =
      /\benglish\b|in english|proper english|english content|english mein|angrezi/i.test(
        message
      );
    const wantsHinglish =
      /\bhinglish\b|\bhindi\b|hindi mein|chaicode|chai aur code/i.test(message);

    if (wantsEnglish && !wantsHinglish) {
      return [YOUTUBE_CHANNELS.HITESH_CHOUDHARY];
    }
    if (wantsHinglish) {
      return [YOUTUBE_CHANNELS.CHAICODE];
    }

    const hinglishHints =
      /\b(hai|hain|ho|ka|ki|ke|ko|mein|mujhe|kya|kaise|dikhao|batao|chahiye|nahi|koi|yeh|woh|samjha|seekhna|bataiye|sir|ji|accha|acha)\b/i;
    if (hinglishHints.test(message)) {
      return [YOUTUBE_CHANNELS.CHAICODE];
    }

    return [YOUTUBE_CHANNELS.HITESH_CHOUDHARY];
  }

  return [];
}

async function searchOneChannel(
  query: string,
  channelId: string,
  apiKey: string,
  maxResults: number
): Promise<YouTubeVideo[]> {
  const params = new URLSearchParams({
    part: "snippet",
    channelId,
    q: query,
    type: "video",
    maxResults: String(maxResults),
    order: "relevance",
    key: apiKey,
  });

  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${params}`
  );

  if (!res.ok) {
    const err = await res.text();
    console.error("YouTube API error:", err);
    return [];
  }

  const data = await res.json();

  return (data.items ?? []).map(
    (item: {
      id: { videoId: string };
      snippet: {
        title: string;
        description: string;
        thumbnails: { medium?: { url: string }; default?: { url: string } };
        channelTitle: string;
        publishedAt: string;
      };
    }) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail:
        item.snippet.thumbnails.medium?.url ??
        item.snippet.thumbnails.default?.url ??
        "",
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      channelTitle: item.snippet.channelTitle,
      publishedAt: item.snippet.publishedAt,
    })
  );
}

export async function searchChannelVideos(
  query: string,
  options: { channelIds: string[]; maxResults?: number }
): Promise<YouTubeVideo[]> {
  const apiKey = getApiKey();
  if (!apiKey || !options.channelIds.length) return [];

  const maxResults = options.maxResults ?? 3;

  const results = await Promise.all(
    options.channelIds.map((id) =>
      searchOneChannel(query, id, apiKey, maxResults)
    )
  );

  const merged = results.flat();
  const seen = new Set<string>();

  return merged
    .filter((v) => {
      if (seen.has(v.id)) return false;
      seen.add(v.id);
      return true;
    })
    .slice(0, maxResults);
}

export function isYouTubeConfigured(): boolean {
  return !!getApiKey();
}

export function getChannelLabel(channelId: string): string {
  if (channelId === YOUTUBE_CHANNELS.CHAICODE) return "Chai aur Code (Hinglish)";
  if (channelId === YOUTUBE_CHANNELS.HITESH_CHOUDHARY)
    return "Hitesh Choudhary (English)";
  if (channelId === YOUTUBE_CHANNELS.PIYUSH_GARG) return "Piyush Garg";
  return "YouTube";
}
