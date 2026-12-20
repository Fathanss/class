"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Pencil,
  Plus,
  Search,
  User,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Task, TaskStatus } from "@/types/kanban";
import { Offcanvas } from "@/components/ui/Offcanvas";

interface SimpleOption {
  id: string;
  name: string;
}

const COLUMNS: {
  status: TaskStatus;
  title: string;
  subtitle: string;
  headerBg: string;
  countBadge: string;
}[] = [
  {
    status: "pending",
    title: "Pending",
    subtitle: "Queued assignments",
    headerBg: "from-amber-50/70 to-white border-amber-200/80",
    countBadge: "border-amber-200 bg-amber-50 text-amber-800",
  },
  {
    status: "in_progress",
    title: "In Progress",
    subtitle: "Currently active",
    headerBg: "from-emerald-50/80 to-white border-emerald-200",
    countBadge: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  {
    status: "completed",
    title: "Completed",
    subtitle: "Ready for submission",
    headerBg: "from-teal-50/80 to-white border-teal-200",
    countBadge: "border-teal-200 bg-teal-50 text-teal-800",
  },
];

const STATUS_ORDER: TaskStatus[] = ["pending", "in_progress", "completed"];

function toDateInput(iso: string | null) {
  if (!iso) return "";
  return iso.slice(0, 10);
}

function formatShortDate(iso: string | null) {
  if (!iso) return "No due date";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function KanbanPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [mapels, setMapels] = useState<SimpleOption[]>([]);
  const [teacher, setTeachers] = useState<SimpleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [mapelFilter, setMapelFilter] = useState("all");

  // Offcanvas state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formName, setFormName] = useState("");
  const [formMapelId, setFormMapelId] = useState("");
  const [formTeacherId, setFormTeacherId] = useState("");
  const [formStartDate, setFormStartDate] = useState("");
  const [formDueDate, setFormDueDate] = useState("");
  const [formStatus, setFormStatus] = useState<TaskStatus>("pending");
  const [formNotes, setFormNotes] = useState("");

  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      setErrorMsg(null);

      const [tasksRes, mapelRes, teacherRes] = await Promise.all([
        supabase
          .from("tasks")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.from("mapel").select("id, name").order("name"),
        supabase.from("teacher").select("id, name").order("name"),
      ]);

      if (tasksRes.error || mapelRes.error || teacherRes.error) {
        setErrorMsg(
          tasksRes.error?.message ||
            mapelRes.error?.message ||
            teacherRes.error?.message ||
            "Gagal memuat data dari Supabase."
        );
      } else {
        setTasks((tasksRes.data as Task[]) ?? []);
        setMapels((mapelRes.data as SimpleOption[]) ?? []);
        setTeachers((teacherRes.data as SimpleOption[]) ?? []);
      }

      setLoading(false);
    };

    fetchInitialData();
  }, []);

  const mapelMap = useMemo(
    () => new Map(mapels.map((m) => [m.id, m.name])),
    [mapels]
  );
  const teacherMap = useMemo(
    () => new Map(teacher.map((t) => [t.id, t.name])),
    [teacher]
  );

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesMapel =
        mapelFilter === "all" || t.mapel_id === mapelFilter;
      const mapelName = t.mapel_id ? mapelMap.get(t.mapel_id) ?? "" : "";
      const teacherName = t.teacher_id
        ? teacherMap.get(t.teacher_id) ?? ""
        : "";
      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        mapelName.toLowerCase().includes(q) ||
        teacherName.toLowerCase().includes(q) ||
        (t.notes ?? "").toLowerCase().includes(q);
      return matchesMapel && matchesQuery;
    });
  }, [tasks, search, mapelFilter, mapelMap, teacherMap]);

  const openCreateDrawer = (defaultStatus: TaskStatus = "pending") => {
    setEditingTask(null);
    setFormName("");
    setFormMapelId(mapels[0]?.id ?? "");
    setFormTeacherId(teacher[0]?.id ?? "");
    setFormStartDate(new Date().toISOString().slice(0, 10));
    setFormDueDate("");
    setFormStatus(defaultStatus);
    setFormNotes("");
    setDrawerOpen(true);
  };

  const openEditDrawer = (task: Task) => {
    setEditingTask(task);
    setFormName(task.name);
    setFormMapelId(task.mapel_id ?? "");
    setFormTeacherId(task.teacher_id ?? "");
    setFormStartDate(toDateInput(task.start_date));
    setFormDueDate(toDateInput(task.due_date));
    setFormStatus(task.status);
    setFormNotes(task.notes ?? "");
    setDrawerOpen(true);
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    setSaving(true);
    setErrorMsg(null);
    const now = new Date().toISOString();

    const payload = {
      name: formName.trim(),
      mapel_id: formMapelId || null,
      teacher_id: formTeacherId || null,
      start_date: formStartDate ? `${formStartDate}T08:00:00Z` : null,
      due_date: formDueDate ? `${formDueDate}T23:59:00Z` : null,
      status: formStatus,
      notes: formNotes.trim() || null,
      updated_at: now,
    };

    if (editingTask) {
      const { data, error } = await supabase
        .from("tasks")
        .update(payload)
        .eq("id", editingTask.id)
        .select()
        .single();

      if (error) {
        setErrorMsg(error.message);
        setSaving(false);
        return;
      }

      setTasks((prev) =>
        prev.map((t) => (t.id === editingTask.id ? (data as Task) : t))
      );
    } else {
      const { data, error } = await supabase
        .from("tasks")
        .insert({ ...payload, created_at: now })
        .select()
        .single();

      if (error) {
        setErrorMsg(error.message);
        setSaving(false);
        return;
      }

      setTasks((prev) => [data as Task, ...prev]);
    }

    setSaving(false);
    setDrawerOpen(false);
  };

  const shiftStatus = async (taskId: string, direction: -1 | 1) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    const currentIdx = STATUS_ORDER.indexOf(target.status);
    const nextIdx = Math.min(
      STATUS_ORDER.length - 1,
      Math.max(0, currentIdx + direction)
    );
    const nextStatus = STATUS_ORDER[nextIdx];
    if (nextStatus === target.status) return;

    const previousTasks = tasks;
    const now = new Date().toISOString();

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: nextStatus, updated_at: now } : t
      )
    );

    const { error } = await supabase
      .from("tasks")
      .update({ status: nextStatus, updated_at: now })
      .eq("id", taskId);

    if (error) {
      setErrorMsg(error.message);
      setTasks(previousTasks);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-emerald-100 bg-linear-to-r from-white via-emerald-50/40 to-teal-50/50 p-6 lg:flex-row lg:items-center">
        <div>
          <span className="inline-block rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            Visual Workflow
          </span>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">
            Homework Kanban Board
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Move tasks across stages or click any card to update details.
          </p>
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600/70" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search board..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none sm:w-56"
            />
          </div>

          <select
            value={mapelFilter}
            onChange={(e) => setMapelFilter(e.target.value)}
            aria-label="Filter by subject"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Subjects</option>
            {mapels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => openCreateDrawer("pending")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* 3 Kanban Columns */}
      {loading ? (
        <div className="rounded-3xl border border-emerald-100 bg-white/80 p-10 text-center text-sm text-slate-500">
          Loading tasks...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {COLUMNS.map((col) => {
            const columnTasks = filteredTasks.filter(
              (t) => t.status === col.status
            );
            const colIdx = STATUS_ORDER.indexOf(col.status);

            return (
              <section
                key={col.status}
                className="flex flex-col rounded-3xl border border-emerald-100 bg-white/80 p-4"
              >
                <div
                  className={`flex items-center justify-between rounded-2xl border bg-linear-to-r p-3.5 ${col.headerBg}`}
                >
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      {col.title}
                    </h2>
                    <p className="text-xs text-slate-500">{col.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${col.countBadge}`}
                    >
                      {columnTasks.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => openCreateDrawer(col.status)}
                      aria-label={`Add task to ${col.title}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-200 bg-white text-emerald-700 transition-colors hover:bg-emerald-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3.5 flex-1 space-y-3">
                  {columnTasks.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/30 p-6 text-center text-xs text-slate-500">
                      No tasks in {col.title.toLowerCase()}.
                    </div>
                  ) : (
                    columnTasks.map((task) => {
                      const mapelName = task.mapel_id
                        ? mapelMap.get(task.mapel_id) ?? "Unassigned"
                        : "Unassigned";
                      const teacherName = task.teacher_id
                        ? teacherMap.get(task.teacher_id) ?? "Unassigned"
                        : "Unassigned";
                        return (
                        <article
                          key={task.id}
                          className="rounded-2xl border border-emerald-100 bg-linear-to-b from-white to-emerald-50/30 p-4 transition-colors hover:border-emerald-300"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                              {mapelName}
                            </span>
                            <button
                              type="button"
                              onClick={() => openEditDrawer(task)}
                              aria-label={`Edit ${task.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-emerald-200 hover:text-emerald-700"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <h3 className="mt-2.5 text-sm font-semibold text-slate-900">
                            {task.name}
                          </h3>
                          {task.notes && (
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                              {task.notes}
                            </p>
                          )}

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-100/80 pt-3 text-[11px] text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <User className="h-3 w-3 text-emerald-600" />
                              {teacherName}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-0.5">
                              <Calendar className="h-3 w-3 text-emerald-600" />
                              {formatShortDate(task.due_date)}
                            </span>
                          </div>
                          {/* Stage Move Controls */}
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              disabled={colIdx === 0}
                              onClick={() => shiftStatus(task.id, -1)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <ArrowLeft className="h-3 w-3" />
                              <span>Back</span>
                            </button>
                            <button
                              type="button"
                              disabled={colIdx === STATUS_ORDER.length - 1}
                              onClick={() => shiftStatus(task.id, 1)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <span>Advance</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
      {/* Offcanvas Create/Edit Form */}
      <Offcanvas
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingTask ? "Edit Homework Task" : "Create Homework Task"}
        subtitle="Update assignment details, schedule, and Kanban status."
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="kanban-task-form"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingTask
                ? "Save Changes"
                : "Create Task"}
            </button>
          </div>
        }
      >
        <form
          id="kanban-task-form"
          onSubmit={handleSaveTask}
          className="space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Task Name *
            </label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g., Chapter 4 Problem Set"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Subject (Mapel)
              </label>
              <select
                value={formMapelId}
                onChange={(e) => setFormMapelId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Select subject</option>
                {mapels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Teacher
              </label>
              <select
                value={formTeacherId}
                onChange={(e) => setFormTeacherId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Select teacher</option>
                {teacher.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Start Date
              </label>
              <input
                type="date"
                value={formStartDate}
                onChange={(e) => setFormStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Due Date
              </label>
              <input
                type="date"
                value={formDueDate}
                onChange={(e) => setFormDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Status
            </label>
            <select
              value={formStatus}
              onChange={(e) => setFormStatus(e.target.value as TaskStatus)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Notes
            </label>
            <textarea
              rows={4}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Submission instructions, page numbers, or reminders..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </form>
      </Offcanvas>
    </div>
  );
}