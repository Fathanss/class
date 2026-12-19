import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";



const poppins = Poppins({
 subsets: ["latin"],
 weight: ["400", "500", "600", "700"],
 variable: "--font-poppins",
 display: "swap",
});


export const metadata: Metadata = {
 title: "Homework Kanban",
 description: "Green-and-white assignment and homework tracker.",
};


export default function RootLayout({
 children,
}: Readonly<{
 children: React.ReactNode;
}>) {
 return (
   <html lang="en" className={poppins.variable}>
     <body className="min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-50 font-sans text-slate-800 antialiased selection:bg-emerald-200 selection:text-emerald-950">
       {children}
     </body>
   </html>
 );
}

