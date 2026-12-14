"use client";

import { type CSSProperties, useRef, useState } from "react";
import Image from "next/image";
import KineticText from "@/components/ui/kinetic-text";
import { youtubeChannelUrl } from "@/lib/content";
import type { PublicVideo } from "@/lib/public/site";

function PlayIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M8.5 6.4v11.2c0 .7.8 1.1 1.4.7l8.9-5.6c.5-.3.5-1.1 0-1.4L9.9 5.7c-.6-.4-1.4 0-1.4.7z" />
    </svg>
  );
}

function YoutubeBadgeIcon() {
  return (
    <svg
      className="video-yt-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10.2 9.4l5 2.6-5 2.6z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Poster({
  video,
  onPlay,
  sizes,
  label,
  actionLabel,
}: {
  video: PublicVideo;
  onPlay: () => void;
  sizes: string;
  label: boolean;
  actionLabel: string;
}) {
  return (
    <button
      type="button"
      className="video-poster-btn"
      onClick={onPlay}
      aria-label={actionLabel}
    >
      <Image
        src={video.thumbnail}
        alt={video.title}
        fill
        loading="eager"
        sizes={sizes}
        className="video-poster-img"
      />
      <span className="video-poster-scrim" aria-hidden="true" />
      <span className="video-play-pill" aria-hidden="true">
        <span className="video-play-circle">
          <PlayIcon />
        </span>
        {label ? <span className="video-play-label">Play video</span> : null}
      </span>
    </button>
  );
}

function FeaturedVideo({
  video,
  playing,
  onPlay,
}: {
  video: PublicVideo;
  playing: boolean;
  onPlay: () => void;
}) {
  return (
    <article
      className={`video-feature${playing ? " is-playing" : ""}`}
      data-cinema-reveal="curtain"
    >
      <div className="video-media">
        {playing ? (
          <iframe
            key={video.id}
            className="video-iframe"
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <Poster
            video={video}
            onPlay={onPlay}
            sizes="(max-width: 900px) 94vw, 760px"
            label
            actionLabel={`Play video: ${video.title}`}
          />
        )}
      </div>
      <div className="video-feature-body">
        <div className="video-card-meta">
          <span className="video-card-tag is-on-dark">
            {playing ? "Now playing" : "Featured"}
          </span>
          <span className="video-card-tag is-on-dark">{video.tag}</span>
        </div>
        <h3 className="video-feature-title">{video.title}</h3>
        <a
          href={video.href}
          target="_blank"
          rel="noopener noreferrer"
          className="video-feature-link"
        >
          Watch on YouTube <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  );
}

function CompactVideo({
  video,
  index,
  onSelect,
}: {
  video: PublicVideo;
  index: number;
  onSelect: () => void;
}) {
  return (
    <article
      className="video-card is-compact"
      data-cinema-reveal="card-3d"
      style={{ "--reveal-delay": `${120 + index * 90}ms` } as CSSProperties}
    >
      <div className="video-media">
        <Poster
          video={video}
          onPlay={onSelect}
          sizes="(max-width: 900px) 40vw, 240px"
          label={false}
          actionLabel={`Play ${video.title} in the main panel`}
        />
      </div>
      <div className="video-card-body">
        <div className="video-card-meta">
          <span className="video-card-num">
            {String(index + 2).padStart(2, "0")}
          </span>
          <span className="video-card-tag">{video.tag}</span>
        </div>
        <h3 className="video-card-title">{video.title}</h3>
        <a
          href={video.href}
          target="_blank"
          rel="noopener noreferrer"
          className="video-card-link"
        >
          Open on YouTube <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  );
}

export default function VideoSection({ videos: source }: { videos: PublicVideo[] }) {
  // The array order is the layout: index 0 is the big panel, 1–3 the rail.
  const [videos, setVideos] = useState<PublicVideo[]>(() => source.slice(0, 4));
  const [playing, setPlaying] = useState(false);
  const featureRef = useRef<HTMLDivElement>(null);

  const featured = videos[0];
  const sideVideos = videos.slice(1);

  if (!featured) return null;

  /** Swap the picked video into the big panel; the old one takes its slot. */
  const select = (index: number) => {
    if (index === 0) {
      setPlaying(true);
      return;
    }
    setVideos((prev) => {
      const next = [...prev];
      [next[0], next[index]] = [next[index], next[0]];
      return next;
    });
    setPlaying(true);

    // On a phone the panel is above the card that was tapped: bring it back
    // into view so the viewer sees the swap happen.
    const box = featureRef.current?.getBoundingClientRect();
    if (box && (box.top < 80 || box.bottom > window.innerHeight)) {
      featureRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <section className="videos-section" id="videos" aria-labelledby="videos-heading">
      <div className="container">
        <div className="page-vertical-padding">
          <div className="videos-shell">
            <div className="videos-head section-top-block-gsap-animation">
              <div className="section-caption">
                <div className="label-text-l2" data-cinema-reveal="caption">
                  Video library
                </div>
              </div>
              <h2 className="videos-heading" id="videos-heading">
                <KineticText
                  text="Watch Dr. Amit explain recovery, surgery, and injury care."
                  mode="cinema"
                />
              </h2>
            </div>

            <div className="videos-layout">
              <div className="video-feature-slot" ref={featureRef}>
                <FeaturedVideo
                  video={featured}
                  playing={playing}
                  onPlay={() => setPlaying(true)}
                />
              </div>
              <div className="video-rail">
                {sideVideos.map((video, i) => (
                  <CompactVideo
                    key={video.id}
                    video={video}
                    index={i}
                    onSelect={() => select(i + 1)}
                  />
                ))}
              </div>
            </div>

            <div className="videos-footer" data-cinema-reveal="float">
              <a
                href={youtubeChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="videos-yt-btn"
              >
                <YoutubeBadgeIcon />
                <span>Watch more on YouTube</span>
                <span className="videos-yt-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
