import type { YouTubeVideo } from "@/lib/youtube";

interface VideoCardsProps {
  videos: YouTubeVideo[];
}

export function VideoCards({ videos }: VideoCardsProps) {
  if (!videos.length) return null;

  return (
    <div className="mt-3 flex flex-col gap-3">
      {videos.map((video) => (
        <a
          key={video.id}
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="sketch-border-muted group flex gap-3 bg-black/40 p-2 transition-colors hover:border-ink-muted"
        >
          {video.thumbnail && (
            <img
              src={video.thumbnail}
              alt=""
              className="h-16 w-28 shrink-0 object-cover opacity-80 group-hover:opacity-100"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="hand-title line-clamp-2 text-sm text-ink group-hover:text-chalk">
              {video.title}
            </p>
            <p className="hand-body mt-1 text-xs text-ink-faint">
              {video.channelTitle}
            </p>
          </div>
        </a>
      ))}
    </div>
  );
}
