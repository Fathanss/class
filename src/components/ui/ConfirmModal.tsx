"use client";


import React, { useEffect } from "react";
import { AlertTriangle, LogOut, X } from "lucide-react";


type ConfirmVariant = "danger" | "logout";


interface ConfirmModalProps {
 open: boolean;
 onClose: () => void;
 onConfirm: () => void;
 title: string;
 description: string;
 confirmLabel?: string;
 cancelLabel?: string;
 variant?: ConfirmVariant;
 loading?: boolean;
}


export function ConfirmModal({
 open,
 onClose,
 onConfirm,
 title,
 description,
 confirmLabel = "Confirm",
 cancelLabel = "Cancel",
 variant = "danger",
 loading = false,
}: ConfirmModalProps) {
 useEffect(() => {
   if (!open) return;


   const handleKeyDown = (e: KeyboardEvent) => {
     if (e.key === "Escape" && !loading) onClose();
   };


   document.addEventListener("keydown", handleKeyDown);
   document.body.style.overflow = "hidden";


   return () => {
     document.removeEventListener("keydown", handleKeyDown);
     document.body.style.overflow = "";
   };
 }, [open, onClose, loading]);


 if (!open) return null;


 const isDanger = variant === "danger";


 return (
   <div
     className="fixed inset-0 z-50 flex items-center justify-center p-4"
     role="dialog"
     aria-modal="true"
     aria-labelledby="confirm-modal-title"
   >
     {/* Backdrop */}
     <button
       type="button"
       aria-label="Close confirmation dialog"
       onClick={() => !loading && onClose()}
       className="fixed inset-0 bg-emerald-950/25 backdrop-blur-[2px]"
     />


     {/* Modal Card */}
     <div
       className={`relative z-10 w-full max-w-md rounded-3xl border bg-linear-to-b from-white to-emerald-50/40 p-6 ${
         isDanger ? "border-rose-200" : "border-emerald-200"
       }`}
     >
       <button
         type="button"
         onClick={onClose}
         disabled={loading}
         aria-label="Close modal"
         className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition-colors hover:border-slate-300 hover:text-slate-700 disabled:opacity-50"
       >
         <X className="h-4 w-4" />
       </button>


       <div
         className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
           isDanger
             ? "border-rose-200 bg-rose-50 text-rose-600"
             : "border-emerald-200 bg-emerald-50 text-emerald-700"
         }`}
       >
         {isDanger ? (
           <AlertTriangle className="h-5 w-5" />
         ) : (
           <LogOut className="h-5 w-5" />
         )}
       </div>


       <h2
         id="confirm-modal-title"
         className="mt-4 text-lg font-semibold text-slate-900"
       >
         {title}
       </h2>
       <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
         {description}
       </p>


       <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
         <button
           type="button"
           onClick={onClose}
           disabled={loading}
           className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
         >
           {cancelLabel}
         </button>
         <button
           type="button"
           onClick={onConfirm}
           disabled={loading}
           className={`rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-50 ${
             isDanger
               ? "bg-rose-600 hover:bg-rose-700"
               : "bg-emerald-600 hover:bg-emerald-700"
           }`}
         >
           {loading ? "Processing..." : confirmLabel}
         </button>
       </div>
     </div>
   </div>
 );
}

