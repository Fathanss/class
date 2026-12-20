"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookMarked,
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderKanban,
  GraduationCap,
  ListTodo,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Task, TaskStatus } from "@/types/kanban";

interface SimpleOption {
  id: string;
  name: string;
}

const STATUS_META: Record<
  TaskStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "Pending",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  in_progress: {
    label: "In Progress",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  completed: {
    label: "Completed",
    badgeClass: "border-teal-200 bg-teal-50 text-teal-800",
  },
};

function formatDate(iso: string | null) {
  if (!iso) return "No date";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [mapels, setMapels] = useState<SimpleOption[]>([]);
  const [teacher, setTeachers] = useState<SimpleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setErrorMsg(null);

      const [tasksRes, mapelRes, teacherRes] = await Promise.all([
        supabase.from("tasks").select("*"),
        supabase.from("mapel").select("id, name").order("name"),
        supabase.from("teacher").select("id, name").order("name"),
      ]);

      if (tasksRes.error || mapelRes.error || teacherRes.error) {
        setErrorMsg(
          tasksRes.error?.message ||
            mapelRes.error?.message ||
            teacherRes.error?.message ||
            "Gagal memuat data dashboard dari Supabase."
        );
      } else {
        setTasks((tasksRes.data as Task[]) ?? []);
        setMapels((mapelRes.data as SimpleOption[]) ?? []);
        setTeachers((teacherRes.data as SimpleOption[]) ?? []);
      }

      setLoading(false);
    };

    fetchDashboardData();
  }, []);

  const mapelMap = useMemo(
    () => new Map(mapels.map((m) => [m.id, m.name])),
    [mapels]
  );
  const teacherMap = useMemo(
    () => new Map(teacher.map((t) => [t.id, t.name])),
    [teacher]
  );

  const totalCount = tasks.length;
  const pendingCount = tasks.filter((t) => t.status === "pending").length;
  const inProgressCount = tasks.filter(
    (t) => t.status === "in_progress"
  ).length;
  const completedCount = tasks.filter((t) => t.status === "completed").length;

  const kpiCards = [
    {
      label: "Total Homework",
      value: totalCount,
      hint: `Across ${mapels.length} subjects`,
      icon: ListTodo,
      accent: "border-emerald-200 bg-emerald-50 text-emerald-700",
    },
    {
      label: "Pending",
      value: pendingCount,
      hint: "Waiting to start",
      icon: Clock,
      accent: "border-amber-200 bg-amber-50 text-amber-700",
    },
    {
      label: "In Progress",
      value: inProgressCount,
      hint: "Actively working",
      icon: FolderKanban,
      accent: "border-teal-200 bg-teal-50 text-teal-700",
    },
    {
      label: "Completed",
      value: completedCount,
      hint: "Finished tasks",
      icon: CheckCircle2,
      accent: "border-emerald-300 bg-emerald-100/70 text-emerald-800",
    },
  ];

  const upcomingTasks = useMemo(() => {
    return [...tasks]
      .sort((a, b) => {
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return a.due_date.localeCompare(b.due_date);
      })
      .slice(0, 5);
  }, [tasks]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-emerald-100 bg-gradient-to-r from-white via-emerald-50/40 to-teal-50/50 p-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            Dashboard Overview
          </span>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Homework Summary
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track assignment progress, upcoming due dates, and master records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/kanban"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-medium text-emerald-800 transition-colors hover:bg-emerald-50"
          >
            <span>Open Kanban</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/tasksssss"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            <span>Manage Tasks</span>
          </Link>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <section
        aria-label="Task statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-3xl border border-emerald-100 bg-gradient-to-b from-white to-emerald-50/30 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {card.label}
                </span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border ${card.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-semibold text-slate-900">
                {loading ? "—" : card.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{card.hint}</p>
            </div>
          );
        })}
      </section>

      {/* Main Content Grid: Upcoming Deadlines + Master Data Shortcuts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Upcoming Deadlines */}
        <section className="rounded-3xl border border-emerald-100 bg-white p-6 xl:col-span-8">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                <CalendarClock className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Upcoming Deadlines
                </h2>
                <p className="text-xs text-slate-500">
                  Sorted by nearest due date
                </p>
              </div>
            </div>
            <Link
              href="/tasksssss"
              className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              View all {totalCount}
            </Link>
          </div>

          <div className="mt-5 divide-y divide-emerald-100/80">
            {loading ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Loading upcoming tasks...
              </p>
            ) : upcomingTasks.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Belum ada tugas.
              </p>
            ) : (
              upcomingTasks.map((tasks) => {
                const status = STATUS_META[tasks.status];
                const mapelName = tasks.mapel_id
                  ? mapelMap.get(tasks.mapel_id) ?? "Unassigned"
                  : "Unassigned";
                const teacherName = tasks.teacher_id
                  ? teacherMap.get(tasks.teacher_id) ?? "Unassigned"
                  : "Unassigned";

                return (
                  <div
                    key={tasks.id}
                    className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {tasks.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        <span className="font-medium text-emerald-700">
                          {mapelName}
                        </span>{" "}
                        - {teacherName}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${status.badgeClass}`}
                      >
                        {status.label}
                      </span>
                      <span className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600">
                        Due {formatDate(tasks.due_date)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Master Data Summary */}
        <section className="space-y-4 xl:col-span-4">
          <div className="rounded-3xl border border-emerald-100 bg-gradient-to-b from-white to-emerald-50/40 p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                <BookMarked className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold text-emerald-800">
                {loading ? "—" : mapels.length} Records
              </span>
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              Subjects (Mapel)
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Manage course names and descriptions linked to your homework
              tasksssss.
            </p>
            <Link
              href="/mapel"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <span>Manage Mapel</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-3xl border border-emerald-100 bg-gradient-to-b from-white to-teal-50/40 p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-teal-200 bg-teal-50 text-teal-700">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-teal-200 bg-white px-3 py-1 text-xs font-semibold text-teal-800">
                {loading ? "—" : teacher.length} Records
              </span>
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              Teachers
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Keep track of assigning teacher and subject notes in one place.
            </p>
            <Link
              href="/teacher"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              <span>Manage Teachers</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}