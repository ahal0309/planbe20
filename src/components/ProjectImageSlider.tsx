"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { X, ZoomIn, ZoomOut, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from "framer-motion";

interface ProjectImageSliderProps {
  images: string[];
  projectTitle: string;
}

export default function ProjectImageSlider({
  images,
  projectTitle,
}: ProjectImageSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxScrollX, setMaxScrollX] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);

  const openImage = (idx: number) => {
    setZoom(1);
    setSelectedIndex(idx);
  };

  const closeImage = () => {
    setSelectedIndex(null);
    setZoom(1);
  };

  const prevLightboxImage = () => {
    setZoom(1);
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + images.length) % images.length
    );
  };

  const nextLightboxImage = () => {
    setZoom(1);
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % images.length
    );
  };

  const zoomIn = () => setZoom((z) => Math.min(3, +(z + 0.5).toFixed(2)));
  const zoomOut = () => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(2)));
  const resetZoom = () => setZoom(1);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeImage();
      if (e.key === "ArrowLeft") prevLightboxImage();
      if (e.key === "ArrowRight") nextLightboxImage();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [images.length]);

  useEffect(() => {
    const updateMeasurements = () => {
      if (!trackRef.current || !containerRef.current) return;
      const trackWidth = trackRef.current.scrollWidth;
      const viewportWidth = containerRef.current.clientWidth;
      const overflow = Math.max(0, trackWidth - viewportWidth);
      setMaxScrollX(overflow);
    };

    updateMeasurements();
    const observer = new ResizeObserver(updateMeasurements);
    if (trackRef.current) observer.observe(trackRef.current);
    if (containerRef.current) observer.observe(containerRef.current);
    window.addEventListener("resize", updateMeasurements);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateMeasurements);
    };
  }, [images]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const rawX = useTransform(scrollYProgress, [0, 1], [0, -maxScrollX]);
  const x = useSpring(rawX, { stiffness: 120, damping: 28, mass: 0.4 });

  if (!images || images.length === 0) return null;

  // Give enough vertical scroll height so the user can smoothly view every image before moving on
  const sectionHeight = maxScrollX > 0 ? `calc(100vh + ${maxScrollX}px)` : "auto";

  return (
    <div
      ref={containerRef}
      style={{ height: sectionHeight }}
      className="relative w-full select-none"
    >
      <div className="sticky top-0 h-screen w-full flex items-center overflow-hidden">
        <motion.div
          ref={trackRef}
          style={{ x }}
          className="flex items-center gap-4 sm:gap-6 px-2 will-change-transform"
        >
          {images.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              onClick={() => openImage(idx)}
              className="relative shrink-0 h-[50vh] sm:h-[60vh] md:h-[68vh] overflow-hidden rounded-sm shadow-sm bg-[#EAE8E4] cursor-zoom-in group"
            >
              <Image
                src={src}
                alt={`${projectTitle} - Architectural Perspective ${idx + 1}`}
                width={1400}
                height={1000}
                priority={idx === 0}
                className="block h-full w-auto object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                sizes="(max-width: 768px) 85vw, 65vw"
              />
            </div>
          ))}
        </motion.div>
      </div>

      {/* Lightbox Modal for Zoomed Image */}
      <AnimatePresence>
        {selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={closeImage}
            onWheel={(e) => {
              e.stopPropagation();
              if (e.deltaY < 0) zoomIn();
              else zoomOut();
            }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 cursor-zoom-out overflow-auto"
          >
            {/* Top-Right Zoom & Close Controls */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="fixed top-5 right-5 z-50 flex items-center gap-2"
            >
              <button
                type="button"
                onClick={zoomOut}
                disabled={zoom <= 1}
                aria-label="Zoom out"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-40 text-white flex items-center justify-center transition-colors"
              >
                <ZoomOut className="w-5 h-5" />
              </button>
              <span className="px-2.5 py-1 rounded-full bg-white/15 text-white text-xs font-mono min-w-[52px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={zoomIn}
                disabled={zoom >= 3}
                aria-label="Zoom in"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-40 text-white flex items-center justify-center transition-colors"
              >
                <ZoomIn className="w-5 h-5" />
              </button>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={resetZoom}
                  aria-label="Reset zoom"
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={closeImage}
                aria-label="Close zoomed image"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors ml-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Left & Right Navigation Arrows */}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    prevLightboxImage();
                  }}
                  aria-label="Previous image"
                  className="fixed left-4 sm:left-6 top-1/2 -translate-y-1/2 z-50 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    nextLightboxImage();
                  }}
                  aria-label="Next image"
                  className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-50 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <motion.div
              key={selectedIndex}
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: zoom, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => {
                e.stopPropagation();
                setZoom((z) => (z === 1 ? 2 : 1));
              }}
              className={`relative max-w-[92vw] max-h-[90vh] flex items-center justify-center ${
                zoom > 1 ? "cursor-zoom-out" : "cursor-zoom-in"
              }`}
            >
              <Image
                src={images[selectedIndex]}
                alt={`${projectTitle} - Zoomed View ${selectedIndex + 1}`}
                width={1800}
                height={1400}
                className="block max-w-[92vw] max-h-[90vh] w-auto h-auto object-contain rounded-sm shadow-2xl"
                sizes="92vw"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
