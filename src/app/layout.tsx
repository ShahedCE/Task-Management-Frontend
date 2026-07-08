import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
// import Navbar from "@/components/Navbar";

// Use Plus Jakarta Sans for a modern, geometric sans look
const plusJakarta = Plus_Jakarta_Sans({ 
  subsets: ["latin"],
  display: 'swap',
  variable: '--font-plus-jakarta',
});

export const metadata: Metadata = {
  title: "TaskFlow | Ultramodern Tasks & Annotations",
  description: "Futuristic light-themed task management and annotation platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className={`${plusJakarta.className} min-h-screen flex flex-col font-sans selection:bg-electric-violet/20 selection:text-electric-violet`}>
        {/* Placeholder for AuthProvider and Navbar once we build them */}
        {/* <AuthProvider> */}
          {/* <Navbar /> */}
          <main className="flex-1 flex flex-col">
            {children}
          </main>
        {/* </AuthProvider> */}
        <Toaster 
          position="top-right" 
          toastOptions={{
            className: 'glass-panel rounded-2xl shadow-lg border-white/60 font-sans',
          }}
        />
      </body>
    </html>
  );
}
