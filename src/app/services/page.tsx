"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { StaggerText } from "@/components/ui/stagger-text";
import { createClient } from "@/lib/supabase/client";

export default function ServicesPage() {
  const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
    },
  };

  const defaultServices = [
    {
      num: "01",
      title: "Architectural Design",
      tag: "Residential · Commercial · Hospitality · Institutional",
      description:
        "We design buildings that respond to their context, climate, and purpose. From initial concepts and planning to detailed drawings, approvals, and construction support, our architectural services are tailored to create spaces that are functional, sustainable, and timeless. Every project is carefully developed to balance aesthetics, performance, and the unique aspirations of each client.",
      image: "/akhil.png",
      href: "/projects",
      linkText: "View Projects",
    },
    {
      num: "02",
      title: "Interior Design",
      tag: "Spaces Designed Around People",
      description:
        "Our interior design approach focuses on creating environments that are elegant, functional, and deeply personal. Through careful attention to materials, lighting, proportions, and detail, we craft interiors that reflect the character of the people who use them while enhancing comfort and everyday living. The result is a cohesive space that feels refined, practical, and enduring.",
      image: "/amal.png",
      href: "/projects",
      linkText: "View Projects",
    },
    {
      num: "03",
      title: "Landscape Design",
      tag: "Bringing Nature Into Everyday Living",
      description:
        "We believe architecture and landscape should work together as one. Our landscape design services include site planning, planting design, outdoor living spaces, hardscape development, and ecological integration. By responding to the site's natural features and climate, we create outdoor environments that enrich the overall experience of a place and strengthen the connection between people and nature.",
      image: "/joseph.png",
      href: "/projects",
      linkText: "View Projects",
    },
    {
      num: "04",
      title: "Project Management & Site Supervision",
      tag: "Seamless Execution From Design to Completion",
      description:
        "A successful project requires more than great design—it demands careful coordination and execution. Our project management and site supervision services ensure that every stage of construction is carried out with accuracy, quality, and efficiency. We oversee consultants, contractors, vendors, budgets, timelines, and quality control, providing clients with a streamlined and transparent process from groundbreaking to final handover.",
      image: "/unnikrishnan.png",
      href: "/projects",
      linkText: "View Projects",
    },
  ];

  const [services, setServices] = useState(defaultServices);

  useEffect(() => {
    const loadServices = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("services")
          .select("title, tag, short_description, full_description, main_image_url, display_order")
          .eq("status", "published")
          .order("display_order", { ascending: true });

        if (data && data.length > 0) {
          setServices(
            data.map((s, idx) => ({
              num: String(idx + 1).padStart(2, "0"),
              title: s.title,
              tag: s.tag || "",
              description: s.short_description || s.full_description || "",
              image: s.main_image_url || "/akhil.png",
              href: "/projects",
              linkText: "View Projects",
            }))
          );
        }
      } catch {
        // Fallback to defaultServices
      }
    };
    loadServices();
  }, []);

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

      <div className="relative z-10 max-w-[1400px] mx-auto flex flex-col pt-12 md:pt-16">
        {/* Header Section */}
        <div className="mb-20 md:mb-28 max-w-4xl">
          <motion.div initial="hidden" animate="visible" variants={fadeUp}>
            <span className="text-sm leading-[1.5] tracking-[0.2em] font-bold uppercase text-[#6A6A6A] mb-4 block">
              What We Do
            </span>
            <StaggerText
              className="font-serif text-4xl sm:text-5xl md:text-7xl leading-none text-[#111111] tracking-tight mb-8"
              text="Our Services"
              direction="bottom"
              stagger={0.08}
            />
            <p className="text-lg md:text-xl text-[#6A6A6A] leading-relaxed max-w-2xl font-light">
              Architecture, interiors, landscapes, and project delivery services crafted to create meaningful, climate-responsive spaces.
            </p>
          </motion.div>
        </div>

        {/* Services List Grid */}
        <div className="flex flex-col gap-12 md:gap-16 mb-24">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeUp}
              className="group w-full bg-white border border-[#111111]/5 rounded-md p-6 sm:p-8 md:p-10 hover:shadow-[0_12px_40px_rgba(0,0,0,0.03)] hover:border-[#111111]/10 transition-all duration-700"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                {/* 1. Title & Tag Block (Left) */}
                <div className="lg:col-span-4 flex items-start space-x-4">
                  <span className="font-mono text-base sm:text-lg md:text-xl text-[#8FA3A6] font-semibold tracking-wider flex-shrink-0 mt-0.5">
                    {service.num}
                  </span>
                  <div className="flex flex-col">
                    <h2 className="font-serif text-xl sm:text-2xl md:text-[28px] lg:text-[32px] text-[#111111] font-medium leading-[1.25] group-hover:text-[#3E2723] transition-colors duration-300">
                      {service.title}
                    </h2>
                    <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.15em] uppercase text-[#8FA3A6] mt-2 block">
                      {service.tag}
                    </span>
                  </div>
                </div>
 
                {/* 2. Description Block (Center) */}
                <div className="lg:col-span-4 flex flex-col justify-center">
                  <p className="font-sans text-xs sm:text-sm md:text-[15px] text-[#6A6A6A] leading-relaxed text-left font-light mb-4">
                    {service.description}
                  </p>
                  <Link
                    href={service.href}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-xs font-bold tracking-[0.18em] uppercase text-[#888888] hover:text-[#3E2723] transition-colors duration-300 w-fit"
                  >
                    <span>{service.linkText}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>

                {/* 3. Image & Redirect Button Block (Right) */}
                <div className="lg:col-span-4 flex items-center justify-end gap-4 w-full">
                  <div className="relative w-full max-w-[240px] h-40 sm:h-38 overflow-hidden rounded-md bg-[#EAE8E4] flex-shrink-0 group/img">
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, 240px"
                    />
                    <Link
                      href={service.href}
                      className="absolute top-3 right-3 sm:hidden z-10 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md border border-[#111111]/10 flex items-center justify-center text-[#111111] shadow-md transition-all duration-300 active:scale-95"
                      title={service.linkText}
                    >
                      <ArrowUpRight size={16} strokeWidth={1.5} />
                    </Link>
                  </div>
                  <Link
                    href={service.href}
                    className="hidden sm:flex flex-shrink-0 w-11 h-11 rounded-full border border-[#111111]/10 items-center justify-center text-[#111111] bg-transparent group-hover:bg-[#111111] group-hover:text-white transition-all duration-500 hover:scale-105 active:scale-95"
                    title={service.linkText}
                  >
                    <ArrowUpRight size={18} strokeWidth={1.5} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA Block */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="w-full bg-[#5A3728] text-white rounded-md p-10 md:p-16 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 shadow-sm"
        >
          <div className="max-w-2xl">
            <h2 className="font-serif text-4xl md:text-6xl font-semibold mb-4 text-[#F7F5F2]">
              Think. Plan.Bē
            </h2>
            <p className="text-[#E5E0D8] leading-relaxed font-light text-lg md:text-xl">
              Whether you're building a home, developing a commercial project, or transforming an existing space, we partner with you to bring your vision to life through thoughtful design and meticulous execution.
            </p>
          </div>
          <Link
            href="/#contact"
            className="flex-shrink-0 bg-[#F7F5F2] hover:bg-white text-[#3E2723] px-8 py-4 rounded-sm transition-all duration-300 font-sans text-sm font-bold tracking-[0.2em] uppercase shadow-md hover:scale-105 active:scale-95"
          >
            Book a Consultation
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
