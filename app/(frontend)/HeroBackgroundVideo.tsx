'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';

const VIDEO_SRC = '/video/scene-hero.mp4';

/* The file is ~5MB. Frontline organisations across the region are often on
   mobile data, so small screens and data-saver mode get the poster frame only —
   it carries the hero perfectly well on its own. */
function wantsVideo() {
  if (window.matchMedia('(max-width: 900px)').matches) return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !connection?.saveData;
}

// Autoplay can be refused by the browser; the poster frame stays up, which is fine.
const play = (video: HTMLVideoElement) => void video.play().catch(() => {});

/* Plays once and holds on the last frame. `replayToken` changes each time the
   visitor moves off a Nature/People/Climate word (HeroHome), which rewinds and
   replays it — unless they prefer reduced motion. */
export default function HeroBackgroundVideo({ replayToken = 0 }: { replayToken?: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const shouldPlayRef = useRef(true);

  const subscribe = useCallback((onChange: () => void) => {
    const query = window.matchMedia('(max-width: 900px)');
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // Server renders poster-only; the client attaches the source when it is
  // worth the bytes, and re-evaluates if the window crosses the breakpoint.
  const loadVideo = useSyncExternalStore(subscribe, wantsVideo, () => false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !loadVideo) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncMotionPreference = () => {
      shouldPlayRef.current = !motionPreference.matches;
      if (motionPreference.matches) video.pause();
      else play(video);
    };

    const syncVisibility = () => {
      if (document.hidden) video.pause();
      else if (shouldPlayRef.current && !video.ended) play(video);
    };

    syncMotionPreference();
    motionPreference.addEventListener('change', syncMotionPreference);
    document.addEventListener('visibilitychange', syncVisibility);

    return () => {
      motionPreference.removeEventListener('change', syncMotionPreference);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, [loadVideo]);

  useEffect(() => {
    const video = videoRef.current;
    if (!replayToken || !video || !loadVideo || !shouldPlayRef.current) return;
    video.currentTime = 0;
    play(video);
  }, [replayToken, loadVideo]);

  return <>
    <video
      ref={videoRef}
      className="hero-video"
      muted
      playsInline
      preload="metadata"
      poster="/images/hero-video-poster.jpg"
      aria-hidden="true"
    >
      {loadVideo && <source src={VIDEO_SRC} type="video/mp4" />}
    </video>
    <p className="hero-video-credit">
      Kibongcog (Kibongcog Tigwahanon Ancestral Domain), taken by SCeNe Coalition.
    </p>
  </>;
}
