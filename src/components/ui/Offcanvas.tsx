"use client";


import React, { useEffect } from "react";
import { X } from "lucide-react";


interface OffcanvasProps {
 open: boolean;
 onClose: () => void;
 title: string;
 subtitle?: string;
 children: React.ReactNode;
 footer?: React.ReactNode;
}


export function Offcanvas({
 open,
 onClose,
 title,
 subtitle,
 children,
 footer,
}: OffcanvasProps) {
 useEffect(() => {
   if (!open) return;


   const handleKeyDown = (e: KeyboardEvent) => {
     if (e.key === "Escape") onClose();
   };


   document.addEventListener("keydown", handleKeyDown);
   document.body.style.overflow = "hidden";


   return () => {
     document.removeEventListener("keydown", handleKeyDown);
     document.body.style.overflow = "";
   };
 }, [open, onClose]);


 if (!open) return null;


 return (
   <div
     className="fixed inset-0 z-50 flex justify-end"
     role="dialog"
     aria-modal="true"
     aria-labelledby="offcanvas-title"
   >
     {/* Backdrop */}
     <button
       type="button"
       aria-label="Close panel"
       onClick={onClose}
       className="fixed inset-0 bg-emerald-950/25 backdrop-blur-[2px] transition-opacity"
     />


     {/* Drawer Panel */}
     <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-emerald-100 bg-linear-to-b from-white via-white to-emerald-50/40 transition-transform duration-200 sm:rounded-l-3xl">
       {/* Header */}
       <div className="flex items-start justify-between gap-4 border-b border-emerald-100 px-6 py-5">
         <div>
           <h2
             id="offcanvas-title"
             className="text-lg font-semibold text-slate-900"
           >
             {title}
           </h2>
           {subtitle && (
             <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
           )}
         </div>
         <button
           type="button"
           onClick={onClose}
           aria-label="Close drawer"
           className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
         >
           <X className="h-4 w-4" />
         </button>
       </div>


       {/* Scrollable Body */}
       <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>


       {/* Optional Footer */}
       {footer && (
         <div className="border-t border-emerald-100 bg-white/90 px-6 py-4 sm:rounded-bl-3xl">
           {footer}
         </div>
       )}
     </aside>
   </div>
 );
}

