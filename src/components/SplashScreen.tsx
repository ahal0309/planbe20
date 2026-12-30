"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

export default function SplashScreen() {
  const [isVisible, setIsVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Preload all hero videos immediately while the splash screen is shown
    const videoSources = [
      "/hero-video-1.mp4",
      "/hero-video-2.mp4",
      "/hero-video-3.mp4",
      "/hero-video-4.mp4",
    ];
    const preloadLinks: HTMLLinkElement[] = videoSources.map((src) => {
      const link = document.createElement("link");
      link.rel = "preload";
      link.as = "video";
      link.href = src;
      link.type = "video/mp4";
      document.head.appendChild(link);
      return link;
    });

    let minTimeReached = false;
    let videoReady = false;
    let closed = false;

    const tryClose = () => {
      if (closed) return;
      if (minTimeReached && videoReady) {
        closed = true;
        setProgress(100);
        // Tell Hero to restart slide 1 from frame 0 right as the splash fades out
        window.dispatchEvent(new Event("splash-screen-done"));
        setTimeout(() => {
          setIsVisible(false);
        }, 450);
      }
    };

    const handleVideoReady = () => {
      videoReady = true;
      tryClose();
    };

    window.addEventListener("hero-video-ready", handleVideoReady);

    // Safety fallback: never keep the splash screen stuck longer than 7 seconds
    const maxTimeout = setTimeout(() => {
      videoReady = true;
      minTimeReached = true;
      tryClose();
    }, 7000);

    // Smooth, unhurried loading progress bar (reaches ~92% over 2.6s, completes to 100% once video is ready)
    const duration = 2600;
    const intervalTime = 20;
    const steps = duration / intervalTime;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const simulated = Math.min((currentStep / steps) * 90, 90);
      setProgress((prev) => (videoReady ? 100 : Math.max(prev, simulated)));

      if (currentStep >= steps) {
        clearInterval(timer);
        minTimeReached = true;
        tryClose();
      }
    }, intervalTime);

    return () => {
      clearInterval(timer);
      clearTimeout(maxTimeout);
      window.removeEventListener("hero-video-ready", handleVideoReady);
      preloadLinks.forEach((link) => link.remove());
    };
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="splash-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#FAFAFA]"
        >
          {/* Logo container */}
          <div className="relative mb-8 flex justify-center items-center">
            <Image
              src="/logo_base.png"
              alt="PLAN Bë Architectural Design Studio Base"
              width={300}
              height={135}
              priority
              className="w-48 sm:w-56 md:w-64 h-auto object-contain drop-shadow-sm filter contrast-125"
            />
            <motion.div
              className="absolute inset-0 w-full h-full flex justify-center items-center"
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            >
              <Image
                src="/logo_e.png"
                alt="e"
                width={300}
                height={135}
                priority
                className="w-48 sm:w-56 md:w-64 h-auto object-contain drop-shadow-sm filter contrast-125"
              />
            </motion.div>
          </div>

          {/* Loading Bar */}
          <div className="w-48 sm:w-56 md:w-64 h-[2px] bg-black/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-black"
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1, ease: "linear" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
