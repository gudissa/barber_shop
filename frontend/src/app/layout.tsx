"use client";

import "./globals.css";
import {
  LayoutDashboard,
  Scissors,
  Users,
  Settings,
  CreditCard,
  TrendingUp,
  LogOut,
  User,
  Zap,
  Bell,
  Search,
  ShieldAlert,
  Calendar
} from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import { AuthProvider, useAuth } from "@/context/AuthContext";
import { LanguageProvider, useLanguage } from "@/context/LanguageContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        <AuthProvider>
          <LanguageProvider>
            <LayoutContent>{children}</LayoutContent>
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>

  );
}

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const { t, language, setLanguage } = useLanguage();

  const isLoginPage = pathname === '/login';

  const navItems = [
    { name: t('common.dashboard'), href: "/", icon: <LayoutDashboard size={22} />, roles: ['admin', 'cashier', 'barber'] },
    { name: t('common.pos'), href: "/sales", icon: <Zap size={22} />, roles: ['admin', 'cashier'] },
    { name: t('common.team'), href: "/employees", icon: <Users size={22} />, roles: ['admin'] },
    { name: t('common.users'), href: "/users", icon: <ShieldAlert size={22} />, roles: ['admin'] },
    { name: t('common.services'), href: "/services", icon: <Scissors size={22} />, roles: ['admin', 'cashier'] },
    { name: t('common.expenses'), href: "/expenses", icon: <CreditCard size={22} />, roles: ['admin', 'cashier'] },
    { name: t('common.work_log'), href: "/work-log", icon: <Calendar size={22} />, roles: ['admin', 'barber'] },
    { name: t('common.payroll'), href: "/payments", icon: <Settings size={22} />, roles: ['admin', 'barber'] },
  ];

  const filteredNavItems = navItems.filter(item =>
    !user || item.roles.includes(user.role.toLowerCase())
  );

  if (loading) return null;

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen relative z-10">
      <div className="bg-mesh-system" />

      {/* Light Premium Sidebar */}
      <aside className="w-[var(--sidebar-w)] fixed inset-y-0 left-0 p-8 flex flex-col border-r border-slate-200/60 bg-white/80 backdrop-blur-3xl shadow-[5px_0_30px_rgba(0,0,0,0.02)]">
        <div className="mb-12 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-[0_10px_20px_rgba(139,92,246,0.3)] animate-float">
            <Scissors className="text-white" size={28} />
          </div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-800 leading-none">
            BARBER<br /><span className="text-violet-600 font-extrabold italic">PRO</span>
          </h1>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto pr-2 scrollbar-premium">
          <p className="text-[10px] font-black text-slate-400/80 uppercase tracking-[4px] mb-4 px-2">Management Console</p>
          {filteredNavItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-item ${isActive ? 'sidebar-item-active' : ''} group`}
              >
                <span className={`transition-all duration-500 ${isActive ? 'text-violet-600 scale-110' : 'group-hover:text-slate-900 group-hover:scale-105'}`}>
                  {item.icon}
                </span>
                <span className="font-bold tracking-tight">{item.name}</span>
                <ChevronRight size={14} className={`ml-auto opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 ${isActive ? 'opacity-100 translate-x-0 text-violet-600' : ''}`} />
                {isActive && <div className="sidebar-active-indicator" />}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-4 pt-8 border-t border-slate-100">
          {/* Language Switcher */}
          <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl border border-slate-200 shadow-sm">
            <button
              onClick={() => setLanguage('en')}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${language === 'en' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('am')}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${language === 'am' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              አማ
            </button>
          </div>

          <div className="glass-panel !p-4 !rounded-2xl border-slate-100 !bg-slate-50 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm">
              <User size={20} className="text-slate-600" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold truncate text-slate-800">{user?.username || t('common.operator')}</p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                <p className="text-[10px] text-green-600 font-black uppercase tracking-widest">{user?.role || t('common.active')}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="text-slate-300 hover:text-red-500 transition-colors p-2"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="ml-[var(--sidebar-w)] flex-1 px-12 py-10 min-w-0">
        <header className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-8">
            <div className="relative group">
              <div className="absolute inset-0 bg-violet-600/5 rounded-full blur-xl group-hover:bg-violet-600/10 transition duration-500"></div>
              <div className="relative flex items-center">
                <Search size={18} className="absolute left-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={t('common.search')}
                  className="bg-white border border-slate-200 rounded-full pl-12 pr-6 py-3 text-sm w-96 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-500/5 transition-all shadow-sm text-slate-800 placeholder:text-slate-400"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button className="relative w-11 h-11 flex items-center justify-center rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-slate-800 hover:border-slate-300 transition-all shadow-sm">
              <Bell size={20} />
              <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-violet-600 rounded-full border-2 border-white shadow-sm" />
            </button>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-right">
              <p className="text-xs font-black uppercase tracking-[2px] text-slate-400">{t('common.operator')}</p>
              <p className="text-sm font-bold text-slate-800 uppercase tracking-tighter">{user?.username}</p>
            </div>
          </div>
        </header>


        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="bg-white rounded-[3rem] p-10 shadow-[0_30px_100px_rgba(0,0,0,0.03)] border border-slate-100 min-h-[calc(100vh-180px)]"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

const ChevronRight = ({ size, className }: { size: number, className: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m9 18 6-6-6-6" />
  </svg>
);
