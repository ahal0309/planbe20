"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { X } from "lucide-react";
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
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedImage(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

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
              onClick={() => setSelectedImage(src)}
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
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 cursor-zoom-out"
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label="Close zoomed image"
              className="absolute top-5 right-5 z-50 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-[92vw] max-h-[90vh] flex items-center justify-center cursor-default"
            >
              <Image
                src={selectedImage}
                alt={`${projectTitle} - Zoomed View`}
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
