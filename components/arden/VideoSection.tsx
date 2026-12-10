"use client";

import { type CSSProperties, useState } from "react";
import Image from "next/image";
import KineticText from "@/components/ui/kinetic-text";
import { clinicVideos, youtubeChannelUrl, type ClinicVideo } from "@/lib/content";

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

function VideoCard({
  video,
  index,
  featured,
  playing,
  onPlay,
}: {
  video: ClinicVideo;
  index: number;
  featured?: boolean;
  playing: boolean;
  onPlay: () => void;
}) {
  return (
    <article
      className={`video-card${featured ? " is-featured" : ""}`}
      data-cinema-reveal="card-3d"
      style={{ "--reveal-delay": `${index * 110}ms` } as CSSProperties}
    >
      <div
        className="video-media"
        data-cinema-reveal={featured ? "curtain" : "wipe-up"}
        style={{ "--reveal-delay": `${index * 110 + 60}ms` } as CSSProperties}
      >
        {playing ? (
          <iframe
            className="video-iframe"
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="video-poster-btn"
            onClick={onPlay}
            aria-label={`Play video: ${video.title}`}
          >
            <Image
              src={video.thumbnail}
              alt={video.title}
              fill
              loading="eager"
              sizes={
                featured
                  ? "(max-width: 991px) 94vw, 720px"
                  : "(max-width: 991px) 94vw, 480px"
              }
              className="video-poster-img"
            />
            <span className="video-poster-scrim" aria-hidden="true" />
            <span className="video-play-pill" aria-hidden="true">
              <span className="video-play-circle">
                <PlayIcon />
              </span>
              <span className="video-play-label">Play video</span>
            </span>
          </button>
        )}
      </div>

      <div className="video-card-body">
        <div className="video-card-meta">
          <span className="video-card-num">
            {String(index + 1).padStart(2, "0")}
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

export default function VideoSection() {
  const [playing, setPlaying] = useState<Record<string, boolean>>({});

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

            <div className="videos-grid">
              {clinicVideos.map((video, i) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  index={i}
                  featured={i === 0}
                  playing={Boolean(playing[video.id])}
                  onPlay={() =>
                    setPlaying((prev) => ({ ...prev, [video.id]: true }))
                  }
                />
              ))}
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
