"use client";


import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpenCheck, Lock, Mail } from "lucide-react";


export default function LoginPage() {
 const router = useRouter();
 const [email, setEmail] = useState("student@homeworkkanban.app");
 const [password, setPassword] = useState("••••••••••••");
 const [submitting, setSubmitting] = useState(false);


 const handleSubmit = (e: React.FormEvent) => {
   e.preventDefault();
   setSubmitting(true);
   setTimeout(() => {
     router.push("/");
   }, 250);
 };


 return (
   <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-100/70 via-white to-teal-100/70 p-4 sm:p-6">
     <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-emerald-200/80 bg-white lg:grid-cols-12">
       {/* Left Brand Panel */}
       <div className="flex flex-col justify-between border-b border-emerald-100 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-8 text-white lg:col-span-6 lg:border-b-0 lg:border-r lg:p-10">
         <div>
           <div className="inline-flex items-center gap-2.5 rounded-2xl border border-white/20 bg-white/10 px-3.5 py-2 text-sm font-medium">
             <BookOpenCheck className="h-4 w-4 text-emerald-200" />
             <span>Homework Kanban</span>
           </div>


           <h1 className="mt-8 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
             Stay ahead of every assignment, calmly.
           </h1>
           <p className="mt-3 text-sm leading-relaxed text-emerald-100 sm:text-base">
             Organize homework by subject (mapel) and teacher, track start and
             due dates, and move tasks smoothly across your board.
           </p>
         </div>


         <div className="mt-10 grid grid-cols-3 gap-3">
           <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5">
             <p className="text-xl font-semibold">10+</p>
             <p className="mt-0.5 text-xs text-emerald-100">Subjects</p>
           </div>
           <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5">
             <p className="text-xl font-semibold">3 Stages</p>
             <p className="mt-0.5 text-xs text-emerald-100">Kanban Flow</p>
           </div>
           <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5">
             <p className="text-xl font-semibold">Supabase</p>
             <p className="mt-0.5 text-xs text-emerald-100">Synced DB</p>
           </div>
         </div>
       </div>


       {/* Right Login Form */}
       <div className="flex flex-col justify-center bg-gradient-to-b from-white to-emerald-50/30 p-8 lg:col-span-6 lg:p-10">
         <div className="mx-auto w-full max-w-sm">
           <span className="inline-block rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
             Student & Teacher Workspace
           </span>
           <h2 className="mt-3 text-2xl font-semibold text-slate-900">
             Welcome back
           </h2>
           <p className="mt-1 text-sm text-slate-500">
             Sign in to manage your homework tasks, subjects, and teachers.
           </p>


           <form onSubmit={handleSubmit} className="mt-7 space-y-4">
             <div>
               <label
                 htmlFor="email"
                 className="mb-1.5 block text-xs font-medium text-slate-700"
               >
                 Email Address
               </label>
               <div className="relative">
                 <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600/70" />
                 <input
                   id="email"
                   type="email"
                   required
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   placeholder="name@school.edu"
                   className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                 />
               </div>
             </div>


             <div>
               <label
                 htmlFor="password"
                 className="mb-1.5 block text-xs font-medium text-slate-700"
               >
                 Password
               </label>
               <div className="relative">
                 <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600/70" />
                 <input
                   id="password"
                   type="password"
                   required
                   value={password}
                   onChange={(e) => setPassword(e.target.value)}
                   placeholder="Enter your password"
                   className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                 />
               </div>
             </div>


             <button
               type="submit"
               disabled={submitting}
               className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
             >
               <span>{submitting ? "Signing in..." : "Sign In"}</span>
               <ArrowRight className="h-4 w-4" />
             </button>
           </form>
         </div>
       </div>
     </div>
   </main>
 );
}

