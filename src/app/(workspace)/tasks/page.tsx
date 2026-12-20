"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Mapel, Task, TaskStatus, Teacher } from "@/types/kanban";
import { Offcanvas } from "@/components/ui/Offcanvas";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/StatusBadge";

const PAGE_SIZE = 5;

function toDateInput(iso: string | null) {
  if (!iso) return "";
  return iso.slice(0, 10);
}

function formatDisplayDate(iso: string | null) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function TasksCrudPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [mapelList, setMapelList] = useState<Mapel[]>([]);
  const [teacherList, setTeacherList] = useState<Teacher[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TaskStatus>("all");
  const [currentPage, setCurrentPage] = useState(1);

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

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  // Load data dari Supabase (pengganti DUMMY_TASKS, DUMMY_MAPEL, DUMMY_TEACHER)
  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      setLoading(true);
      setErrorMsg(null);

      const [tasksRes, mapelRes, teacherRes] = await Promise.all([
        supabase
          .from("tasks")
          .select("*")
          .order("updated_at", { ascending: false }),
        supabase.from("mapel").select("*").order("name", { ascending: true }),
        supabase.from("teacher").select("*").order("name", { ascending: true }),
      ]);

      if (!isMounted) return;

      const errors: string[] = [];
      if (tasksRes.error) errors.push(`tasks: ${tasksRes.error.message}`);
      else setTasks((tasksRes.data ?? []) as Task[]);

      if (mapelRes.error) errors.push(`mapel: ${mapelRes.error.message}`);
      else setMapelList((mapelRes.data ?? []) as Mapel[]);

      if (teacherRes.error) errors.push(`teacher: ${teacherRes.error.message}`);
      else setTeacherList((teacherRes.data ?? []) as Teacher[]);

      if (errors.length > 0) {
        setErrorMsg(`Error fetching data (${errors.join(" | ")})`);
      }

      setLoading(false);
    }

    fetchData();
    return () => {
      isMounted = false;
    };
  }, []);

  const mapelMap = useMemo(
    () => new Map(mapelList.map((m) => [m.id, m.name])),
    [mapelList]
  );
  const teacherMap = useMemo(
    () => new Map(teacherList.map((t) => [t.id, t.name])),
    [teacherList]
  );

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesStatus =
        statusFilter === "all" || t.status === statusFilter;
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
      return matchesStatus && matchesQuery;
    });
  }, [tasks, search, statusFilter, mapelMap, teacherMap]);

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTasks = filteredTasks.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openCreate = () => {
    setEditingTask(null);
    setFormName("");
    setFormMapelId(mapelList[0]?.id ?? "");
    setFormTeacherId(teacherList[0]?.id ?? "");
    setFormStartDate(new Date().toISOString().slice(0, 10));
    setFormDueDate("");
    setFormStatus("pending");
    setFormNotes("");
    setFormError(null);
    setDrawerOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setFormName(task.name);
    setFormMapelId(task.mapel_id ?? "");
    setFormTeacherId(task.teacher_id ?? "");
    setFormStartDate(toDateInput(task.start_date));
    setFormDueDate(toDateInput(task.due_date));
    setFormStatus(task.status);
    setFormNotes(task.notes ?? "");
    setFormError(null);
    setDrawerOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formName.trim();
    if (!trimmedName || saving) return;

    setSaving(true);
    setFormError(null);
    setErrorMsg(null);

    const payload = {
      name: trimmedName,
      mapel_id: formMapelId || null,
      teacher_id: formTeacherId || null,
      start_date: formStartDate ? `${formStartDate}T08:00:00Z` : null,
      due_date: formDueDate ? `${formDueDate}T23:59:00Z` : null,
      status: formStatus,
      notes: formNotes.trim() || null,
    };

    if (editingTask) {
      const { data, error } = await supabase
        .from("tasks")
        .update({
          ...payload,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingTask.id)
        .select()
        .single();

      if (error) {
        setFormError(`Error updating task: ${error.message}`);
        setSaving(false);
        return;
      }

      const updated = data as Task;
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } else {
      const { data, error } = await supabase
        .from("tasks")
        .insert(payload)
        .select()
        .single();

      if (error) {
        setFormError(`Error creating task: ${error.message}`);
        setSaving(false);
        return;
      }

      const created = data as Task;
      setTasks((prev) => [created, ...prev]);
      setCurrentPage(1);
    }

    setSaving(false);
    setDrawerOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;

    const target = deleteTarget;
    setDeleting(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", target.id)
      .select("id");

    setDeleting(false);

    if (error) {
      setErrorMsg(`Error deleting task: ${error.message}`);
      setDeleteTarget(null);
      return;
    }

    if (!data || data.length === 0) {
      setErrorMsg("Error deleting task: No data returned.");
      setDeleteTarget(null);
      return;
    }

    setTasks((prev) => prev.filter((t) => t.id !== target.id));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-emerald-100 bg-gradient-to-r from-white via-emerald-50/40 to-teal-50/50 p-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            Task Management
          </span>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">
            Homework Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, search, edit, and organize assignments across subjects and
            teachers.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Task</span>
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Table Card */}
      <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white">
        {/* Search & Filter Toolbar */}
        <div className="flex flex-col justify-between gap-3 border-b border-emerald-100 p-5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600/70" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search task, subject, teacher, or notes..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "all" | TaskStatus);
              setCurrentPage(1);
            }}
            aria-label="Filter by status"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/40 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Task & Notes</th>
                <th className="px-5 py-3.5">Mapel</th>
                <th className="px-5 py-3.5">Teacher</th>
                <th className="px-5 py-3.5">Schedule</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-100/80 text-sm">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    Loading tasks...
                  </td>
                </tr>
              ) : paginatedTasks.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No tasks match your current search or filter.
                  </td>
                </tr>
              ) : (
                paginatedTasks.map((task) => {
                  const mapelName = task.mapel_id
                    ? mapelMap.get(task.mapel_id) ?? "Unassigned"
                    : "Unassigned";
                  const teacherName = task.teacher_id
                    ? teacherMap.get(task.teacher_id) ?? "Unassigned"
                    : "Unassigned";

                  return (
                    <tr
                      key={task.id}
                      className="transition-colors hover:bg-emerald-50/30"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-900">
                          {task.name}
                        </p>
                        {task.notes && (
                          <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">
                            {task.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                          {mapelName}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {teacherName}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <div>Start: {formatDisplayDate(task.start_date)}</div>
                        <div className="mt-0.5 font-medium text-slate-800">
                          Due: {formatDisplayDate(task.due_date)}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={task.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(task)}
                            aria-label={`Edit ${task.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(task)}
                            aria-label={`Delete ${task.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filteredTasks.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Offcanvas Create/Edit Drawer */}
      <Offcanvas
        open={drawerOpen}
        onClose={() => {
          if (!saving) setDrawerOpen(false);
        }}
        title={editingTask ? "Edit Task" : "Create New Task"}
        subtitle="Fill in the task title, subject, teacher, dates, and status."
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              disabled={saving}
              onClick={() => setDrawerOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="task-crud-form"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingTask
                ? "Update Task"
                : "Save Task"}
            </button>
          </div>
        }
      >
        <form id="task-crud-form" onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Task Name *
            </label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g., Kinematics Lab Report"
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
                {mapelList.map((m) => (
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
                {teacherList.map((t) => (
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
              placeholder="Write instructions, rubric notes, or links..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </form>
      </Offcanvas>

      {/* Delete Confirmation Popup */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
        variant="danger"
        title="Delete Homework Task"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel={deleting ? "Deleting..." : "Delete Task"}
      />
    </div>
  );
}