"use client";

import React, { useRef, useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AboutContent } from "@/lib/cms/types";
import { motion } from "framer-motion";
import { StaggerText } from "@/components/ui/stagger-text";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { teamMembers, TeamMember } from "@/data/team";
import TeamMemberModal from "@/components/TeamMemberModal";

export default function AboutPage() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [aboutCms, setAboutCms] = useState<Partial<AboutContent> | null>(null);
  const [aboutLoaded, setAboutLoaded] = useState(false);
  const [team, setTeam] = useState<TeamMember[]>(teamMembers);

  useEffect(() => {
    const loadAbout = async () => {
      try {
        const supabase = createClient();
        const [aboutRes, teamRes] = await Promise.all([
          supabase
            .from("about_content")
            .select("*")
            .eq("singleton_key", "default")
            .maybeSingle(),
          supabase
            .from("team_members")
            .select("*")
            .eq("is_active", true)
            .order("display_order", { ascending: true }),
        ]);
        if (aboutRes.data) setAboutCms(aboutRes.data as AboutContent);
        if (teamRes.data && teamRes.data.length > 0) {
          setTeam(
            teamRes.data.map((m) => ({
              slug: m.slug,
              name: m.full_name,
              role: m.designation,
              company: m.company || "Plan Be Design Studio",
              image: m.photo_url || undefined,
              highlights: Array.isArray(m.highlights) ? m.highlights : [],
              profile:
                Array.isArray(m.profile_paragraphs) && m.profile_paragraphs.length > 0
                  ? m.profile_paragraphs
                  : m.short_bio
                    ? m.short_bio.split(/\n{2,}/).filter(Boolean)
                    : [],
            }))
          );
        }
      } catch {
        // Fallback to static copy if unavailable
      } finally {
        setAboutLoaded(true);
      }
    };
    loadAbout();
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const { scrollLeft, clientWidth } = scrollContainerRef.current;
      const scrollAmount = clientWidth * 0.8;
      scrollContainerRef.current.scrollTo({
        left: direction === "left" ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
    },
  };

  const approachItems = [
    {
      title: "Understanding People",
      description:
        "We believe great architecture begins with understanding people. Every project is shaped around the way our clients live, work, and interact with their environment, creating spaces that are intuitive, functional, and deeply personal.",
    },
    {
      title: "Context & Craftsmanship",
      description:
        "Our design process is guided by context, craftsmanship, and long-term value. Rather than following trends, we focus on creating meaningful spaces with clarity, purpose, and a strong connection to their surroundings—spaces that remain relevant and enriching for years to come.",
    },
  ];

  return (
    <main className="relative min-h-screen bg-[#F9F6F0] w-full font-sans text-[#111111] overflow-hidden pt-32 pb-24 px-6 md:px-margin-desktop">
      {/* Top Right Palm Leaf Shadow Overlay with Gentle Breeze Animation */}
      <motion.div
        animate={{
          x: [0, 8, -4, 6, 0],
          y: [0, -6, 5, -3, 0],
          rotate: [0, 1.2, -0.8, 1, 0],
          scale: [1, 1.02, 0.99, 1.01, 1],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-0 right-0 w-[420px] md:w-[650px] lg:w-[750px] h-[420px] md:h-[650px] lg:h-[750px] pointer-events-none select-none z-0 opacity-45 mix-blend-multiply origin-top-right"
        style={{
          maskImage: "radial-gradient(ellipse at top right, black 55%, transparent 85%)",
          WebkitMaskImage: "radial-gradient(ellipse at top right, black 55%, transparent 85%)",
        }}
      >
        <Image
          src="/leaf-shadow.jpg"
          alt="Tropical leaf shadow"
          fill
          priority
          className="object-cover object-top-right filter contrast-125"
          sizes="(max-width: 768px) 420px, 750px"
        />
      </motion.div>

      {/* 1. Hero Section */}
      <div className="relative z-10 max-w-[1400px] mx-auto flex flex-col pt-12 md:pt-16 mb-16 md:mb-24">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="max-w-4xl">
          <span className="text-sm leading-[1.5] tracking-[0.2em] font-bold uppercase text-[#6A6A6A] mb-4 block min-h-[21px]">
            {aboutLoaded ? aboutCms?.hero_kicker || "Who We Are" : ""}
          </span>
          <div className="min-h-[40px] sm:min-h-[48px] md:min-h-[72px] mb-8">
            {aboutLoaded && (
              <StaggerText
                className="font-serif text-4xl sm:text-5xl md:text-7xl leading-none text-[#111111] tracking-tight"
                text={aboutCms?.hero_heading || "About Us"}
                direction="bottom"
                stagger={0.08}
              />
            )}
          </div>
          <p className="text-lg md:text-xl text-[#6A6A6A] leading-relaxed max-w-2xl font-light">
            A Kochi-based architectural and interior design practice creating spaces that are climate-responsive, contextual, and built to last.
          </p>
        </motion.div>
      </div>

      {/* About Sections Cards Container */}
      <div className="max-w-[1400px] mx-auto flex flex-col gap-10 md:gap-14 mb-24">
        {/* 2. Who We Are Card */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUp}
          className="group w-full bg-white border border-[#111111]/5 rounded-md p-6 sm:p-8 md:p-10 hover:shadow-[0_12px_40px_rgba(0,0,0,0.03)] hover:border-[#111111]/10 transition-all duration-700"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-4 flex flex-col justify-start">
              <h2 className="font-serif text-xl sm:text-2xl md:text-[28px] lg:text-[32px] font-medium text-[#111111] leading-[1.25]">
                Who We Are
              </h2>
              <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.15em] uppercase text-[#8FA3A6] mt-2 block">
                Studio Background & Roots
              </span>
            </div>

            <div className="lg:col-span-8 flex flex-col justify-center">
              <p className="text-lg sm:text-xl md:text-2xl font-light leading-relaxed text-[#111111] mb-5 md:mb-6 text-left font-serif">
                {aboutCms?.intro_lead ||
                  "Plan Be Design Studio is a Kochi-based architectural and interior design practice established in 2018, creating climate-responsive, contextual, and enduring spaces rooted in Kerala’s tropical climate, culture, and landscape."}
              </p>
              <div className="space-y-4">
                {aboutCms?.intro_paragraphs && aboutCms.intro_paragraphs.length > 0 ? (
                  aboutCms.intro_paragraphs.map((p, idx) => (
                    <p key={idx} className="font-sans text-xs sm:text-sm md:text-[15px] text-[#6A6A6A] leading-relaxed text-left font-light">
                      {p}
                    </p>
                  ))
                ) : (
                  <>
                    <p className="font-sans text-xs sm:text-sm md:text-[15px] text-[#6A6A6A] leading-relaxed text-left font-light">
                      With over 100 completed projects across residential, commercial, hospitality, and institutional sectors, including homes, interiors, resorts, commercial developments, community halls, and churches, we offer comprehensive, multidisciplinary design solutions from concept to completion. Our approach balances functionality, sustainability, and timeless aesthetics, ensuring every project responds thoughtfully to its site, environment, and the people who experience it.
                    </p>
                    <p className="font-sans text-xs sm:text-sm md:text-[15px] text-[#6A6A6A] leading-relaxed text-left font-light">
                      Beyond design, we provide integrated project management and site supervision, delivering quality, precision, and seamless execution from the initial concept to final handover. Guided by thoughtful design, honest materials, and a commitment to performance, we create comfortable, efficient, and lasting spaces that truly belong to their place and purpose.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* 3. Our Philosophy Card */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUp}
          className="group w-full bg-white border border-[#111111]/5 rounded-md p-6 sm:p-8 md:p-10 hover:shadow-[0_12px_40px_rgba(0,0,0,0.03)] hover:border-[#111111]/10 transition-all duration-700"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-4 flex flex-col justify-start">
              <h2 className="font-serif text-xl sm:text-2xl md:text-[28px] lg:text-[32px] font-medium text-[#111111] leading-[1.25]">
                Our Philosophy
              </h2>
              <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.15em] uppercase text-[#8FA3A6] mt-2 block">
                Design Approach & Core Beliefs
              </span>
            </div>

            <div className="lg:col-span-8 flex flex-col justify-center">
              <p className="text-lg sm:text-xl md:text-2xl font-light leading-relaxed text-[#111111] mb-5 md:mb-6 text-left font-serif">
                {aboutCms?.philosophy_lead ||
                  "We seek inspiration in simplicity, finding harmony between architecture, nature, and everyday life."}
              </p>
              <div className="space-y-4">
                {aboutCms?.philosophy_paragraphs && aboutCms.philosophy_paragraphs.length > 0
                  ? aboutCms.philosophy_paragraphs.map((p, index) => (
                    <p key={index} className="text-xs sm:text-sm md:text-[15px] text-[#6A6A6A] leading-relaxed text-left font-light">
                      {p}
                    </p>
                  ))
                  : approachItems.map((item, index) => (
                    <p key={index} className="text-xs sm:text-sm md:text-[15px] text-[#6A6A6A] leading-relaxed text-left font-light">
                      {item.description}
                    </p>
                  ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* 4. Our Vision Card */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUp}
          className="group w-full bg-white border border-[#111111]/5 rounded-md p-6 sm:p-8 md:p-10 hover:shadow-[0_12px_40px_rgba(0,0,0,0.03)] hover:border-[#111111]/10 transition-all duration-700"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-4 flex flex-col justify-start">
              <h2 className="font-serif text-xl sm:text-2xl md:text-[28px] lg:text-[32px] font-medium text-[#111111] leading-[1.25]">
                Our Vision
              </h2>
              <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.15em] uppercase text-[#8FA3A6] mt-2 block">
                Future & Community Impact
              </span>
            </div>

            <div className="lg:col-span-8 flex flex-col justify-center">
              <p className="text-lg sm:text-xl md:text-2xl font-light leading-relaxed text-[#111111] mb-5 md:mb-6 text-left font-serif">
                {aboutCms?.vision_lead ||
                  "To shape a built environment where architecture responds intelligently to place, enhances everyday experiences, and contributes positively to the communities it serves."}
              </p>
              <p className="text-xs sm:text-sm md:text-[15px] text-[#6A6A6A] leading-relaxed text-left font-light">
                {aboutCms?.vision_description ||
                  "Through thoughtful design, innovation, and a commitment to quality, we aspire to create timeless spaces that inspire, endure, and leave a lasting impact on people and their surroundings."}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* 5. Our Team Section */}
      <section className="w-full py-24 md:py-32 bg-[#5A3728]">
        <div className="max-w-[1400px] mx-auto px-6 md:px-margin-desktop">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              <span className="text-sm leading-[1.5] tracking-[0.2em] font-bold uppercase text-[#E5E0D8]/80 mb-4 block">
                Our Team
              </span>
              <h2 className="font-serif text-5xl md:text-6xl lg:text-7xl font-semibold leading-tight text-white">
                The Collective
              </h2>
            </motion.div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => scroll("left")}
                className="p-4 rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={() => scroll("right")}
                className="p-4 rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="relative -mx-6 px-6 md:-mx-[var(--margin-desktop)] md:px-[var(--margin-desktop)]">
            <div
              ref={scrollContainerRef}
              className="flex gap-6 md:gap-8 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-12 pt-4"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {team.map((member, index) => (
                <motion.div
                  key={member.slug}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setSelectedMember(member)}
                  className="flex flex-col group min-w-[280px] sm:min-w-[320px] max-w-[320px] snap-start shrink-0 cursor-pointer"
                >
                  {/* Portrait Photograph with Rounded Corners - Blank / Placeholder */}
                  <div className="w-full aspect-[4/5] bg-[#472B20] border border-white/10 flex items-center justify-center relative overflow-hidden mb-5 rounded-2xl md:rounded-3xl shadow-lg transition-transform duration-500 group-hover:-translate-y-1">
                    {member.image ? (
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        className="object-cover object-center grayscale contrast-110 group-hover:scale-105 group-hover:grayscale-0 transition-all duration-700"
                        sizes="320px"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#4D3024] to-[#3B2219] text-white/40 group-hover:text-white/80 transition-colors duration-500">
                        <div className="w-20 h-20 rounded-full border border-white/10 flex items-center justify-center mb-3 bg-white/5">
                          <span className="font-serif text-2xl tracking-widest text-[#E5E0D8]/70">
                            {member.name.replace(/^Ar\.\s*/, '').split(' ').map(n => n[0]).slice(0, 2).join('')}
                          </span>
                        </div>
                        <span className="text-[10px] uppercase tracking-[0.25em] font-medium text-white/30">Plan Bē</span>
                      </div>
                    )}

                    {/* Subtle Hover Overlay with Arrow */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-5">
                      <span className="text-xs font-semibold tracking-[0.2em] uppercase text-white/90">VIEW BIO</span>
                      <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  <h3 className="font-serif text-2xl font-semibold text-white group-hover:text-[#E5E0D8] transition-colors duration-300">
                    {member.name}
                  </h3>
                  <span className="text-xs font-bold tracking-[0.15em] uppercase text-[#E5E0D8]/70 mt-1.5 block">
                    {member.role}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Team Member Bio Modal matching reference screenshot */}
      <TeamMemberModal
        member={selectedMember}
        onClose={() => setSelectedMember(null)}
      />
    </main>
  );
}
