"use client";


import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
 BookMarked,
 CheckSquare,
 Columns3,
 GraduationCap,
 LayoutDashboard,
 LogOut,
} from "lucide-react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";


interface NavItem {
 label: string;
 shortLabel: string;
 href: string;
 icon: React.ComponentType<{ className?: string }>;
}


const NAV_ITEMS: NavItem[] = [
 { label: "Dashboard", shortLabel: "Home", href: "/", icon: LayoutDashboard },
 { label: "Kanban Board", shortLabel: "Board", href: "/kanban", icon: Columns3 },
 { label: "Tasks", shortLabel: "Tasks", href: "/tasks", icon: CheckSquare },
 { label: "Mapel", shortLabel: "Mapel", href: "/mapel", icon: BookMarked },
 { label: "Teachers", shortLabel: "Teachers", href: "/teacher", icon: GraduationCap },
];


export default function WorkspaceLayout({
 children,
}: {
 children: React.ReactNode;
}) {
 const pathname = usePathname();
 const router = useRouter();
 const [logoutOpen, setLogoutOpen] = useState(false);


 const isActive = (href: string) => {
   if (href === "/") return pathname === "/";
   return pathname.startsWith(href);
 };


 const handleConfirmLogout = () => {
   setLogoutOpen(false);
   router.push("/login");
 };


 return (
   <div className="min-h-screen bg-linear-to-br from-emerald-50/90 via-white to-teal-50/80 text-slate-800">
     {/* Mobile Top Header */}
     <header className="sticky top-0 z-30 flex items-center justify-between border-b border-emerald-100 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden">
       <Link href="/" className="flex items-center gap-2.5">
         <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-600 text-white">
           <Columns3 className="h-4 w-4" />
         </div>
         <div>
           <span className="block text-sm font-semibold text-slate-900">
             Homework Kanban
           </span>
           <span className="block text-[11px] text-emerald-700">
             Task & Subject Tracker
           </span>
         </div>
       </Link>


       <button
         type="button"
         onClick={() => setLogoutOpen(true)}
         aria-label="Logout"
         className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
       >
         <LogOut className="h-3.5 w-3.5" />
         <span>Logout</span>
       </button>
     </header>


     <div className="mx-auto flex max-w-[1440px] gap-6 px-4 py-5 pb-24 sm:px-6 lg:py-6 lg:pb-6">
       {/* Desktop Sidebar */}
       <aside className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col">
         <div className="sticky top-6 flex h-[calc(100vh-3rem)] flex-col justify-between rounded-3xl border border-emerald-100 bg-gradient-to-b from-white via-white to-emerald-50/50 p-5">
           <div>
             {/* Brand */}
             <Link
               href="/"
               className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3"
             >
               <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                 <Columns3 className="h-5 w-5" />
               </div>
               <div>
                 <p className="text-sm font-semibold text-slate-900">
                   Homework Kanban
                 </p>
                 <p className="text-xs text-emerald-700">Green & White Suite</p>
               </div>
             </Link>


             {/* Navigation Links */}
             <nav aria-label="Main navigation" className="mt-6 space-y-1.5">
               {NAV_ITEMS.map((item) => {
                 const Icon = item.icon;
                 const active = isActive(item.href);


                 return (
                   <Link
                     key={item.href}
                     href={item.href}
                     className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                       active
                         ? "border border-emerald-200 bg-emerald-600 text-white"
                         : "border border-transparent text-slate-600 hover:border-emerald-100 hover:bg-emerald-50/70 hover:text-emerald-900"
                     }`}
                   >
                     <Icon
                       className={`h-4 w-4 ${
                         active ? "text-white" : "text-emerald-600"
                       }`}
                     />
                     <span>{item.label}</span>
                   </Link>
                 );
               })}
             </nav>
           </div>


           {/* Bottom Profile & Logout */}
           <div className="space-y-3 border-t border-emerald-100 pt-4">
             <div className="rounded-2xl border border-emerald-100 bg-white p-3">
               <p className="text-xs font-semibold text-slate-900">
                 Student Workspace
               </p>
               <p className="mt-0.5 truncate text-xs text-slate-500">
                 student@homeworkkanban.app
               </p>
             </div>


             <button
               type="button"
               onClick={() => setLogoutOpen(true)}
               className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
             >
               <LogOut className="h-4 w-4" />
               <span>Logout</span>
             </button>
           </div>
         </div>
       </aside>


       {/* Main Page Content */}
       <main className="min-w-0 flex-1">{children}</main>
     </div>


     {/* Mobile Bottom Navigation */}
     <nav
       aria-label="Mobile navigation"
       className="fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-2xl border border-emerald-200/80 bg-white/95 px-2 py-2 backdrop-blur-md lg:hidden"
     >
       {NAV_ITEMS.map((item) => {
         const Icon = item.icon;
         const active = isActive(item.href);


         return (
           <Link
             key={item.href}
             href={item.href}
             className={`flex flex-col items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
               active
                 ? "bg-emerald-600 text-white"
                 : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-800"
             }`}
           >
             <Icon className="h-4 w-4" />
             <span>{item.shortLabel}</span>
           </Link>
         );
       })}
     </nav>


     {/* Logout Confirmation Modal */}
     <ConfirmModal
       open={logoutOpen}
       onClose={() => setLogoutOpen(false)}
       onConfirm={handleConfirmLogout}
       variant="logout"
       title="Confirm Logout"
       description="Are you sure you want to sign out of your Homework Kanban workspace?"
       confirmLabel="Yes, Logout"
       cancelLabel="Stay Signed In"
     />
   </div>
 );
}

