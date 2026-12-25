"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  GALLERY_CATEGORIES,
  getYouTubeEmbedUrl,
  isVideoUrl,
} from "@/lib/cms/media";

interface GalleryItem {
  id: string;
  category: string;
  src: string;
  title: string;
  href: string;
}

const defaultGalleryItems: GalleryItem[] = [
  { id: "1", category: "Residential", src: "/villa-sereno.jpg", title: "Villa Sereno", href: "/projects/villa-sereno" },
  { id: "2", category: "Commercial", src: "/glass-house.jpg", title: "Office Complex", href: "/projects/glass-house" },
  { id: "3", category: "Interior", src: "/3-trees-banner.jpg", title: "Modern Living", href: "/projects/modern-living" },
  { id: "4", category: "3d Visualisation", src: "/entrance-01.jpg", title: "Entrance 3D", href: "/projects/entrance-courtyard" },
  { id: "5", category: "Residential", src: "/ochre-5.jpg", title: "Nature's Edge", href: "/projects/natures-edge" },
  { id: "6", category: "Videos", src: "/sample-video.mp4", title: "Project Overview", href: "/projects" },
  { id: "7", category: "Walkthrough", src: "/projects-hero.jpg", title: "Virtual Tour", href: "/projects" },
];

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(defaultGalleryItems);

  useEffect(() => {
    const loadGallery = async () => {
      try {
        const supabase = createClient();
        const [imgRes, projRes] = await Promise.all([
          supabase.from("project_images").select("*").order("display_order", { ascending: true }),
          supabase.from("projects").select("id, slug"),
        ]);

        if (imgRes.data && imgRes.data.length > 0) {
          const slugMap = new Map<string, string>();
          (projRes.data || []).forEach((p: { id: string; slug: string }) => {
            slugMap.set(p.id, p.slug);
          });

          setGalleryItems(
            imgRes.data.map((item) => {
              const slug = item.project_id ? slugMap.get(item.project_id) : null;
              return {
                id: item.id,
                category: item.category || "Residential",
                src: item.image_url,
                title: item.alt_text || "",
                href: slug ? `/projects/${slug}` : "/projects",
              };
            })
          );
        }
      } catch {
        // Keep defaultGalleryItems fallback
      }
    };
    loadGallery();
  }, []);

  const filteredItems = galleryItems.filter(
    (item) =>
      activeCategory === "All" ||
      item.category.toLowerCase() === activeCategory.toLowerCase()
  );

  return (
    <div className="w-full bg-[#5A3728] text-white min-h-screen pt-32 pb-20">
      <div className="max-w-container-max mx-auto px-6 md:px-margin-desktop">
        {/* Header Section */}
        <div className="mb-16">
          <h1 className="text-5xl md:text-7xl font-serif mb-6 uppercase">Gallery</h1>
          <div className="h-[1px] w-24 bg-white/30"></div>
        </div>

        {/* Categories Filter */}
        <div className="flex flex-wrap gap-4 mb-16">
          {GALLERY_CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-6 py-2 rounded-full text-sm tracking-wider uppercase transition-colors border border-white/20 ${
                activeCategory === category
                  ? "bg-white text-[#5A3728] font-bold"
                  : "bg-transparent text-white hover:bg-white/10"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map((item) => {
            const ytEmbed = getYouTubeEmbedUrl(item.src);
            const isVid = isVideoUrl(item.src);

            // YouTube preview — no heading/title overlay shown
            if (ytEmbed) {
              return (
                <div
                  key={item.id}
                  className="relative aspect-square overflow-hidden bg-[#3E2723] rounded-lg"
                >
                  <iframe
                    src={ytEmbed}
                    title="Gallery video"
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              );
            }

            // Direct MP4 / uploaded video file preview — no heading overlay
            if (isVid) {
              return (
                <div
                  key={item.id}
                  className="relative aspect-square overflow-hidden bg-[#3E2723] rounded-lg"
                >
                  <video
                    src={item.src}
                    controls
                    className="w-full h-full object-cover"
                  />
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                className="group relative aspect-square overflow-hidden bg-[#3E2723] rounded-lg cursor-pointer block"
              >
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                {/* Overlay */}
                {item.title && (
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <span className="text-white text-lg font-serif tracking-widest uppercase text-center px-4">
                      {item.title}
                    </span>
                  </div>
                )}
              </Link>
            );
          })}

          {filteredItems.length === 0 && (
            <div className="col-span-full py-20 text-center text-white/60 text-lg">
              No items found for this category.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
