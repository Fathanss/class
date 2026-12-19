"use client";


import React, { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { DUMMY_MAPEL } from "@/data/dummyData";
import { Mapel } from "@/types/kanban";
import { Offcanvas } from "@/components/ui/Offcanvas";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pagination } from "@/components/ui/Pagination";


const PAGE_SIZE = 5;


function formatDate(iso: string) {
 return new Date(iso).toLocaleDateString("en-US", {
   month: "short",
   day: "numeric",
   year: "numeric",
 });
}


export default function MapelCrudPage() {
 const [items, setItems] = useState<Mapel[]>(DUMMY_MAPEL);
 const [search, setSearch] = useState("");
 const [currentPage, setCurrentPage] = useState(1);


 // Offcanvas state
 const [drawerOpen, setDrawerOpen] = useState(false);
 const [editingItem, setEditingItem] = useState<Mapel | null>(null);
 const [formName, setFormName] = useState("");
 const [formDescription, setFormDescription] = useState("");


 // Delete modal state
 const [deleteTarget, setDeleteTarget] = useState<Mapel | null>(null);


 const filteredItems = useMemo(() => {
   const q = search.trim().toLowerCase();
   return items.filter(
     (m) =>
       !q ||
       m.name.toLowerCase().includes(q) ||
       (m.description ?? "").toLowerCase().includes(q)
   );
 }, [items, search]);


 const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
 const safePage = Math.min(currentPage, totalPages);
 const paginatedItems = filteredItems.slice(
   (safePage - 1) * PAGE_SIZE,
   safePage * PAGE_SIZE
 );


 const openCreate = () => {
   setEditingItem(null);
   setFormName("");
   setFormDescription("");
   setDrawerOpen(true);
 };


 const openEdit = (item: Mapel) => {
   setEditingItem(item);
   setFormName(item.name);
   setFormDescription(item.description ?? "");
   setDrawerOpen(true);
 };


 const handleSubmit = (e: React.FormEvent) => {
   e.preventDefault();
   if (!formName.trim()) return;


   const now = new Date().toISOString();
   if (editingItem) {
     setItems((prev) =>
       prev.map((m) =>
         m.id === editingItem.id
           ? {
               ...m,
               name: formName.trim(),
               description: formDescription.trim() || null,
               updated_at: now,
             }
           : m
       )
     );
   } else {
     const created: Mapel = {
       id: `m-${Date.now()}`,
       name: formName.trim(),
       description: formDescription.trim() || null,
       created_at: now,
       updated_at: now,
     };
     setItems((prev) => [created, ...prev]);
     setCurrentPage(1);
   }
   setDrawerOpen(false);
 };


 const handleConfirmDelete = () => {
   if (!deleteTarget) return;
   setItems((prev) => prev.filter((m) => m.id !== deleteTarget.id));
   setDeleteTarget(null);
 };


 return (
   <div className="space-y-6">
     <div className="flex flex-col justify-between gap-4 rounded-3xl border border-emerald-100 bg-gradient-to-r from-white via-emerald-50/40 to-teal-50/50 p-6 sm:flex-row sm:items-center">
       <div>
         <span className="inline-block rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
           Master Subjects
         </span>
         <h1 className="mt-2 text-2xl font-semibold text-slate-900">
           Subjects (Mapel)
         </h1>
         <p className="mt-1 text-sm text-slate-600">
           Manage school subjects and syllabus notes attached to tasks.
         </p>
       </div>


       <button
         type="button"
         onClick={openCreate}
         className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
       >
         <Plus className="h-4 w-4" />
         <span>Add Mapel</span>
       </button>
     </div>


     <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white">
       <div className="border-b border-emerald-100 p-5">
         <div className="relative max-w-sm">
           <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600/70" />
           <input
             type="text"
             value={search}
             onChange={(e) => {
               setSearch(e.target.value);
               setCurrentPage(1);
             }}
             placeholder="Search subject name or description..."
             className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
           />
         </div>
       </div>


       <div className="overflow-x-auto">
         <table className="w-full border-collapse text-left">
           <thead>
             <tr className="border-b border-emerald-100 bg-emerald-50/40 text-xs font-semibold uppercase tracking-wider text-slate-500">
               <th className="px-5 py-3.5">Subject Name</th>
               <th className="px-5 py-3.5">Description</th>
               <th className="px-5 py-3.5">Updated</th>
               <th className="px-5 py-3.5 text-right">Actions</th>
             </tr>
           </thead>
           <tbody className="divide-y divide-emerald-100/80 text-sm">
             {paginatedItems.length === 0 ? (
               <tr>
                 <td
                   colSpan={4}
                   className="px-5 py-10 text-center text-sm text-slate-500"
                 >
                   No subjects found matching your search.
                 </td>
               </tr>
             ) : (
               paginatedItems.map((item) => (
                 <tr
                   key={item.id}
                   className="transition-colors hover:bg-emerald-50/30"
                 >
                   <td className="px-5 py-4 font-medium text-slate-900">
                     {item.name}
                   </td>
                   <td className="px-5 py-4 text-slate-600">
                     {item.description || "—"}
                   </td>
                   <td className="px-5 py-4 text-xs text-slate-500">
                     {formatDate(item.updated_at)}
                   </td>
                   <td className="px-5 py-4 text-right">
                     <div className="inline-flex items-center gap-1.5">
                       <button
                         type="button"
                         onClick={() => openEdit(item)}
                         aria-label={`Edit ${item.name}`}
                         className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                       >
                         <Pencil className="h-3.5 w-3.5" />
                       </button>
                       <button
                         type="button"
                         onClick={() => setDeleteTarget(item)}
                         aria-label={`Delete ${item.name}`}
                         className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                       >
                         <Trash2 className="h-3.5 w-3.5" />
                       </button>
                     </div>
                   </td>
                 </tr>
               ))
             )}
           </tbody>
         </table>
       </div>


       <Pagination
         currentPage={safePage}
         totalPages={totalPages}
         totalItems={filteredItems.length}
         pageSize={PAGE_SIZE}
         onPageChange={setCurrentPage}
       />
     </div>


     <Offcanvas
       open={drawerOpen}
       onClose={() => setDrawerOpen(false)}
       title={editingItem ? "Edit Subject (Mapel)" : "Add Subject (Mapel)"}
       subtitle="Define the subject name and short syllabus summary."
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
             form="mapel-crud-form"
             className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
           >
             {editingItem ? "Update Subject" : "Save Subject"}
           </button>
         </div>
       }
     >
       <form id="mapel-crud-form" onSubmit={handleSubmit} className="space-y-4">
         <div>
           <label className="mb-1.5 block text-xs font-medium text-slate-700">
             Subject Name *
           </label>
           <input
             type="text"
             required
             value={formName}
             onChange={(e) => setFormName(e.target.value)}
             placeholder="e.g., Computational Physics"
             className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
           />
         </div>


         <div>
           <label className="mb-1.5 block text-xs font-medium text-slate-700">
             Description
           </label>
           <textarea
             rows={4}
             value={formDescription}
             onChange={(e) => setFormDescription(e.target.value)}
             placeholder="Topics covered, lab notes, or textbook references..."
             className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
           />
         </div>
       </form>
     </Offcanvas>


     <ConfirmModal
       open={Boolean(deleteTarget)}
       onClose={() => setDeleteTarget(null)}
       onConfirm={handleConfirmDelete}
       variant="danger"
       title="Delete Subject"
       description={`Are you sure you want to delete "${deleteTarget?.name}"? Tasks linked to this subject will remain unassigned.`}
       confirmLabel="Delete Subject"
     />
   </div>
 );
}

