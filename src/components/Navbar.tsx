'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { motion } from 'framer-motion';
import { LayoutDashboard, Image as ImageIcon, LogOut, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const pathname = usePathname();
  const { isAuthenticated, logout } = useAuth();

  if (!isAuthenticated || pathname === '/login') return null;

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50">
      <nav className="glass-panel rounded-full px-2 py-2 flex items-center gap-1 shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-white/80">
        
        <div className="flex items-center gap-2 px-4 pr-6 border-r border-slate-200">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-electric-violet to-teal-accent flex items-center justify-center text-white shadow-sm">
            <Zap className="w-4 h-4 fill-white" />
          </div>
          <span className="font-extrabold tracking-tight text-slate-800">TaskFlow</span>
        </div>

        <div className="flex items-center gap-1 px-2">
          {[
            { name: 'Tasks', path: '/tasks', icon: LayoutDashboard },
            { name: 'Annotate', path: '/annotate', icon: ImageIcon },
          ].map((item) => {
            const isActive = pathname.startsWith(item.path);
            const Icon = item.icon;
            
            return (
              <Link key={item.path} href={item.path} className="relative group px-4 py-2 rounded-full overflow-hidden">
                <span className={cn("relative z-10 flex items-center gap-2 text-sm font-semibold transition-colors", isActive ? "text-electric-violet" : "text-slate-500 group-hover:text-slate-800")}>
                  <Icon className="w-4 h-4" />
                  {item.name}
                </span>
                
                {isActive && (
                  <motion.div 
                    layoutId="navbar-indicator"
                    className="absolute inset-0 bg-electric-violet/10 rounded-full border border-electric-violet/20"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        <div className="pl-2 pr-2 border-l border-slate-200">
          <button 
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-slate-500 hover:text-rose-500 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </nav>
    </div>
  );
}
