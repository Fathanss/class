import React from "react";
import { TaskStatus } from "@/types/kanban";


const STATUS_STYLES: Record<TaskStatus, { label: string; classes: string }> = {
 pending: {
   label: "Pending",
   classes: "border-amber-200 bg-amber-50 text-amber-800",
 },
 in_progress: {
   label: "In Progress",
   classes: "border-emerald-200 bg-emerald-50 text-emerald-800",
 },
 completed: {
   label: "Completed",
   classes: "border-teal-200 bg-teal-50 text-teal-800",
 },
};


export function StatusBadge({ status }: { status: TaskStatus }) {
 const meta = STATUS_STYLES[status];
 return (
   <span
     className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.classes}`}
   >
     {meta.label}
   </span>
 );
}

