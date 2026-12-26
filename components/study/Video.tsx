"use client";

import Image from "next/image";
import { useState } from "react";
import type { StoryVideo } from "@/content/types";

/** A YouTube video behind its cover image: nothing loads from YouTube until it is played. */
export function Video({ youtube, title, poster }: StoryVideo) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden border border-line bg-ink">
      {playing ? (
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Play: ${title}`} data-cursor="Play" className="group absolute inset-0 size-full">
          <Image src={poster} alt="" fill sizes="95vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
          <span className="kicker absolute bottom-5 left-5 flex items-center gap-3 bg-accent px-4 py-3 text-ink">
            <span aria-hidden="true">▶</span> Watch the demo
          </span>
        </button>
      )}
    </div>
  );
}
