"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  FolderKanban,
  Briefcase,
  Users,
  MessageSquare,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import type { ProjectRow, ContactEnquiryRow } from "@/lib/cms/types";

interface Stats {
  projects: number;
  services: number;
  team: number;
  enquiries: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    projects: 0,
    services: 0,
    team: 0,
    enquiries: 0,
  });
  const [recentProjects, setRecentProjects] = useState<ProjectRow[]>([]);
  const [recentEnquiries, setRecentEnquiries] = useState<ContactEnquiryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      const supabase = createClient();

      const [
        projectsCount,
        servicesCount,
        teamCount,
        enquiriesCount,
        latestProjects,
        latestEnquiries,
      ] = await Promise.all([
        supabase.from("projects").select("id", { count: "exact", head: true }),
        supabase.from("services").select("id", { count: "exact", head: true }),
        supabase.from("team_members").select("id", { count: "exact", head: true }),
        supabase.from("contact_enquiries").select("id", { count: "exact", head: true }),
        supabase
          .from("projects")
          .select("*")
          .order("updated_at", { ascending: false })
          .limit(5),
        supabase
          .from("contact_enquiries")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      setStats({
        projects: projectsCount.count ?? 0,
        services: servicesCount.count ?? 0,
        team: teamCount.count ?? 0,
        enquiries: enquiriesCount.count ?? 0,
      });
      setRecentProjects((latestProjects.data as ProjectRow[]) || []);
      setRecentEnquiries((latestEnquiries.data as ContactEnquiryRow[]) || []);
      setLoading(false);
    };

    loadDashboard();
  }, []);

  const cards = [
    { label: "Total Projects", value: stats.projects, href: "/admin/projects", icon: FolderKanban },
    { label: "Total Services", value: stats.services, href: "/admin/services", icon: Briefcase },
    { label: "Team Members", value: stats.team, href: "/admin/team", icon: Users },
    { label: "Contact Enquiries", value: stats.enquiries, href: "/admin/enquiries", icon: MessageSquare },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-[#111111] font-medium">
          Dashboard Overview
        </h1>
        <p className="text-sm text-[#6A6A6A] mt-1">
          Welcome to Plan Bē Studio CMS. Manage your portfolio, content, and enquiries.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group bg-white border border-black/10 rounded-xl p-6 hover:border-[#5A3728]/40 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-[#F5F3EF] text-[#5A3728] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#A0A0A0] group-hover:text-[#5A3728] transition" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6A6A6A]">
                {card.label}
              </p>
              <p className="text-3xl font-serif text-[#111111] mt-1">
                {loading ? "—" : card.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Recent Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-black/5 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#111111]">
              Recently Updated Projects
            </h2>
            <Link
              href="/admin/projects"
              className="text-xs font-medium text-[#5A3728] hover:underline"
            >
              Manage all →
            </Link>
          </div>
          <div className="divide-y divide-black/5">
            {loading ? (
              <div className="p-6 text-sm text-[#8A8A8A]">Loading projects...</div>
            ) : recentProjects.length === 0 ? (
              <div className="p-6 text-sm text-[#8A8A8A]">
                No projects yet. Add your first project in the Projects module.
              </div>
            ) : (
              recentProjects.map((project) => (
                <Link
                  key={project.id}
                  href={`/admin/projects`}
                  className="px-6 py-3.5 flex items-center justify-between hover:bg-[#FAF9F7] transition"
                >
                  <div>
                    <p className="text-sm font-medium text-[#111111]">
                      {project.title}
                    </p>
                    <p className="text-xs text-[#7A7A7A]">
                      {project.category} · {project.location || "No location"}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                      project.status === "published"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {project.status}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Recent Enquiries */}
        <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-black/5 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#111111]">
              Recent Contact Enquiries
            </h2>
            <Link
              href="/admin/enquiries"
              className="text-xs font-medium text-[#5A3728] hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="divide-y divide-black/5">
            {loading ? (
              <div className="p-6 text-sm text-[#8A8A8A]">Loading enquiries...</div>
            ) : recentEnquiries.length === 0 ? (
              <div className="p-6 text-sm text-[#8A8A8A]">
                No enquiries received yet.
              </div>
            ) : (
              recentEnquiries.map((enq) => (
                <Link
                  key={enq.id}
                  href="/admin/enquiries"
                  className="px-6 py-3.5 flex items-center justify-between hover:bg-[#FAF9F7] transition"
                >
                  <div className="min-w-0 pr-4">
                    <p className="text-sm font-medium text-[#111111] truncate">
                      {enq.customer_name}
                    </p>
                    <p className="text-xs text-[#7A7A7A] truncate flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      {new Date(enq.created_at).toLocaleDateString()} · {enq.subject || enq.email}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase shrink-0 ${
                      enq.status === "new"
                        ? "bg-blue-50 text-blue-700"
                        : enq.status === "in_progress"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {enq.status.replace("_", " ")}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
