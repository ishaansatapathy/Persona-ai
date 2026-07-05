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

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const TECH_PATTERN =
  /\b(express\.?js|express|nodejs|node\.?js|react|javascript|python|mongodb|docker|dsa|css|html|backend|frontend|nextjs|next\.?js|typescript|tailwind|mongodb|mysql|postgres|git|github|saas|api)\b/gi;

const VAGUE_QUERY =
  /^(jo|useful|thoda|woh|yeh|kuch|koi|hi|haan|please|plz|link|bhej|dedo|dijiye|aap|apke|channel|se|useful ho|thoda sa)$/i;

/** User wants the link/video sent — often a follow-up. */
export function isVideoSendRequest(message: string): boolean {
  return /bhej\s*dijiye|bhej\s*do|bhejdo|bhej\s*dena|link\s*bhej|send\s*kar|de\s*dijiye|dedo|bhej\s*do/i.test(
    message.toLowerCase()
  );
}

function conversationMentionsVideo(messages: ChatMessage[]): boolean {
  return messages.some(
    (m) =>
      /\b(video|videos|series|playlist|youtube|yt)\b/i.test(m.content) ||
      (/channel\s+se/i.test(m.content) && /(video|series|chahiye|useful)/i.test(m.content))
  );
}

/** Only when user explicitly asks for a video/series — not on normal questions. */
export function isVideoRequest(
  message: string,
  messages?: ChatMessage[]
): boolean {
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
  if (/channel\s+se/.test(m) && /(chahiye|series|video|playlist|yt|youtube|useful)/.test(m))
    return true;
  if (isVideoSendRequest(message) && messages && conversationMentionsVideo(messages))
    return true;

  return false;
}

export function extractVideoQuery(message: string): string {
  const cleaned = message
    .replace(
      /\b(video|videos|youtube|yt|series|playlist|dikhao|dikha do|bhejo|bhej do|bhejdijiye|bhej dijiye|link|de do|dedo|chaicode|chai aur code|chahiye|please|plz|sir|ji|mujhe|meko|koi|acha|accha|sa|watch|share karo|hitesh choudhary|hitesh|hinglish|hindi|english|content|recommend|suggest|batao|milega|dena|apke|aapke|aap|channel|tha|se|ek|ka|ki|ke|ko|useful|thoda|jo|hi|na|bhi|from|your)\b/gi,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();

  return cleaned || message.trim();
}

function extractTopicFromConversation(messages: ChatMessage[]): string {
  const allText = messages.map((m) => m.content).join(" ");

  const quoted = allText.match(/['"]([^'"]{3,60})['"]/);
  if (quoted?.[1]) return quoted[1];

  const techMatches = [...allText.matchAll(TECH_PATTERN)].map((m) => m[0]);
  if (techMatches.length) {
    const unique = [...new Set(techMatches.map((t) => t.toLowerCase()))];
    return unique.slice(0, 2).join(" ");
  }

  return "";
}

export function buildVideoSearchQuery(messages: ChatMessage[]): string {
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  if (!lastUser) return "programming tutorial";

  let query = extractVideoQuery(lastUser.content);

  const topic = extractTopicFromConversation(messages);
  const isVague =
    !query ||
    query.length < 3 ||
    VAGUE_QUERY.test(query) ||
    query.split(" ").every((w) => VAGUE_QUERY.test(w));

  if (isVague && topic) {
    query = topic;
  } else if (topic && !query.includes(topic.split(" ")[0])) {
    query = `${topic} ${query}`.trim();
  }

  return query || topic || "programming tutorial";
}

/** Hitesh: Chaicode = Hinglish, Hitesh Choudhary channel = proper English. */
export function resolveVideoChannelIds(
  personaId: PersonaId,
  message: string,
  messages?: ChatMessage[]
): string[] {
  const context = messages?.map((m) => m.content).join(" ") ?? message;

  if (personaId === "piyush") {
    return [YOUTUBE_CHANNELS.PIYUSH_GARG];
  }

  if (personaId === "hitesh") {
    const wantsEnglish =
      /\benglish\b|in english|proper english|english content|english mein|angrezi/i.test(
        context
      );
    const wantsHinglish =
      /\bhinglish\b|\bhindi\b|hindi mein|chaicode|chai aur code/i.test(context);

    if (wantsEnglish && !wantsHinglish) {
      return [YOUTUBE_CHANNELS.HITESH_CHOUDHARY];
    }
    if (wantsHinglish) {
      return [YOUTUBE_CHANNELS.CHAICODE];
    }

    const hinglishHints =
      /\b(hai|hain|ho|ka|ki|ke|ko|mein|mujhe|kya|kaise|dikhao|batao|chahiye|nahi|koi|yeh|woh|samjha|seekhna|bataiye|sir|ji|accha|acha|aapke|apke|aap|thoda|bhej|dijiye|useful)\b/i;
    if (hinglishHints.test(context)) {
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
