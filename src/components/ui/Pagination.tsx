"use client";


import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";


interface PaginationProps {
 currentPage: number;
 totalPages: number;
 totalItems: number;
 pageSize: number;
 onPageChange: (page: number) => void;
}


export function Pagination({
 currentPage,
 totalPages,
 totalItems,
 pageSize,
 onPageChange,
}: PaginationProps) {
 const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
 const endItem = Math.min(currentPage * pageSize, totalItems);
 const safeTotalPages = Math.max(1, totalPages);


 return (
   <div className="flex flex-col items-center justify-between gap-3 border-t border-emerald-100 bg-emerald-50/30 px-5 py-3.5 sm:flex-row">
     <p className="text-xs text-slate-600">
       Showing <span className="font-semibold text-slate-900">{startItem}</span>–
       <span className="font-semibold text-slate-900">{endItem}</span> of{" "}
       <span className="font-semibold text-slate-900">{totalItems}</span> records
     </p>


     <div className="flex items-center gap-1.5">
       <button
         type="button"
         onClick={() => onPageChange(Math.max(1, currentPage - 1))}
         disabled={currentPage <= 1}
         aria-label="Previous page"
         className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
       >
         <ChevronLeft className="h-4 w-4" />
       </button>


       {Array.from({ length: safeTotalPages }, (_, idx) => idx + 1).map(
         (page) => {
           const active = page === currentPage;
           return (
             <button
               key={page}
               type="button"
               onClick={() => onPageChange(page)}
               className={`h-8 min-w-8 rounded-xl px-2.5 text-xs font-medium transition-colors ${
                 active
                   ? "bg-emerald-600 text-white"
                   : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
               }`}
             >
               {page}
             </button>
           );
         }
       )}


       <button
         type="button"
         onClick={() =>
           onPageChange(Math.min(safeTotalPages, currentPage + 1))
         }
         disabled={currentPage >= safeTotalPages}
         aria-label="Next page"
         className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
       >
         <ChevronRight className="h-4 w-4" />
       </button>
     </div>
   </div>
 );
}

