"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, Calculator, Sparkles } from "lucide-react";
import NewScenarioButton from "@/components/ui/NewScenarioButton";

const VIDEO_PLAYBACK_RATE = 0.6;

export default function HeroVideoSection() {
  const videoRef = useRef(null);

  function applySlowPlayback(video = videoRef.current) {
    if (!video) {
      return;
    }
    if (video.defaultPlaybackRate !== VIDEO_PLAYBACK_RATE) {
      video.defaultPlaybackRate = VIDEO_PLAYBACK_RATE;
    }
    if (video.playbackRate !== VIDEO_PLAYBACK_RATE) {
      video.playbackRate = VIDEO_PLAYBACK_RATE;
    }
  }

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    const syncRate = () => applySlowPlayback(video);

    syncRate();
    video.addEventListener("loadedmetadata", syncRate);
    video.addEventListener("loadeddata", syncRate);
    video.addEventListener("canplay", syncRate);
    video.addEventListener("playing", syncRate);
    video.addEventListener("ratechange", syncRate);

    if (video.paused) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise.then(syncRate).catch(() => {});
      }
    }

    return () => {
      video.removeEventListener("loadedmetadata", syncRate);
      video.removeEventListener("loadeddata", syncRate);
      video.removeEventListener("canplay", syncRate);
      video.removeEventListener("playing", syncRate);
      video.removeEventListener("ratechange", syncRate);
    };
  }, []);

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background pt-24 pb-16">
      {/* Background Video looping at 0.7x speed */}
      <video
        ref={videoRef}
        src="/Bg_Vid.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={(e) => applySlowPlayback(e.currentTarget)}
        onLoadedData={(e) => applySlowPlayback(e.currentTarget)}
        onCanPlay={(e) => applySlowPlayback(e.currentTarget)}
        onPlaying={(e) => applySlowPlayback(e.currentTarget)}
        onRateChange={(e) => applySlowPlayback(e.currentTarget)}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-85"
      />

      {/* Atmospheric vignette overlay preserving the liquid glass wave */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(6,7,9,0.16)_0%,rgba(6,7,9,0.68)_72%,#060709_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent to-[#060709]"
      />

      {/* Hero Foreground Content */}
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
        <div className="liquid-glass-btn mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-accent-light">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Cloud Cost Intelligence & Architecture Planning</span>
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-foreground drop-shadow-sm sm:text-5xl lg:text-6xl">
          Smart Cloud Planning,{" "}
          <span className="bg-gradient-to-r from-white via-white/90 to-white/60 bg-clip-text text-transparent">
            Simplified.
          </span>
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-relaxed text-foreground/80 sm:text-lg">
          Analyze your workload requirements, compare monthly costs across
          cloud hosting models, and simulate 24-hour elastic scaling with clear,
          transparent reasoning.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <NewScenarioButton label="Create New Scenario" variant="liquid" />

          <Link
            href="/estimator"
            className="liquid-glass-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-foreground"
          >
            <Calculator className="h-4 w-4 text-accent-light" />
            <span>Open Cost Estimator</span>
            <ArrowRight className="h-4 w-4 text-accent-light" />
          </Link>

          <a
            href="#overview"
            className="liquid-glass-btn inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-foreground/85 hover:text-foreground"
          >
            <span>Explore Overview</span>
            <ArrowDown className="h-4 w-4 text-accent-light" />
          </a>
        </div>
      </div>
    </section>
  );
}
