'use client';

import { useEffect, useRef, useState } from 'react';

export default function HeroBackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const shouldPlayRef = useRef(true);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncMotionPreference = () => {
      shouldPlayRef.current = !motionPreference.matches;

      if (motionPreference.matches) {
        video.pause();
        return;
      }

      void video.play().catch(() => setIsPlaying(false));
    };

    const syncVisibility = () => {
      if (document.hidden) {
        video.pause();
      } else if (shouldPlayRef.current && !video.ended) {
        void video.play().catch(() => setIsPlaying(false));
      }
    };

    syncMotionPreference();
    motionPreference.addEventListener('change', syncMotionPreference);
    document.addEventListener('visibilitychange', syncVisibility);

    return () => {
      motionPreference.removeEventListener('change', syncMotionPreference);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    shouldPlayRef.current = !isPlaying;
    if (isPlaying) {
      video.pause();
    } else {
      void video.play().catch(() => setIsPlaying(false));
    }
  };

  return <>
    <video
      ref={videoRef}
      className="hero-video"
      muted
      playsInline
      preload="metadata"
      poster="/images/hero-video-poster.jpg"
      aria-hidden="true"
      onPlay={() => setIsPlaying(true)}
      onPause={() => setIsPlaying(false)}
    >
      <source src="/video/scene-hero.mp4" type="video/mp4" />
    </video>
    <button
      className="hero-motion-toggle"
      type="button"
      onClick={togglePlayback}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Pause hero video' : 'Play hero video'}
    >
      <span aria-hidden="true">{isPlaying ? 'Ⅱ' : '▶'}</span>
      {isPlaying ? 'Pause motion' : 'Play motion'}
    </button>
  </>;
}
