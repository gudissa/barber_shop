"use client";

import { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import {
  TrendingUp,
  Users,
  Scissors,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Zap
} from "lucide-react";
import { getSales, getEmployees, getExpenses, getServices } from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';

export default function Dashboard() {
  const { t } = useLanguage();
  const [sales, setSales] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getSales(),
      getEmployees(),
      getExpenses(),
      getServices()
    ]).then(([s, e, ex, ser]) => {
      setSales(s);
      setEmployees(e);
      setExpenses(ex);
      setServices(ser);
    }).finally(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(s => s.sale_datetime.startsWith(today));
  const totalRevenue = todaySales.reduce((sum, s) => sum + parseFloat(s.total_amount), 0);
  const activeBarbers = employees.filter(e => e.status === 'active' && e.role_type === 'barber').length;
  const totalBarbers = employees.filter(e => e.role_type === 'barber').length;

  const stats = [
    { label: t('dashboard.daily_revenue'), value: `$${totalRevenue.toFixed(2)}`, trend: todaySales.length > 0 ? "+Live" : "No Activity", positive: todaySales.length > 0, icon: <DollarSign size={24} />, color: "text-green-600", bg: "bg-green-50" },
    { label: t('dashboard.active_barbers'), value: `${activeBarbers} / ${totalBarbers}`, trend: "Staff Capacity", positive: true, icon: <Users size={24} />, color: "text-violet-600", bg: "bg-violet-50" },
    { label: t('dashboard.services_today'), value: todaySales.reduce((count, s) => count + (s.items?.length || 0), 0).toString(), trend: "Volume", positive: true, icon: <Scissors size={24} />, color: "text-blue-600", bg: "bg-blue-50" },
    { label: t('dashboard.catalogue_size'), value: services.length.toString(), trend: "Offerings", positive: true, icon: <Zap size={24} />, color: "text-amber-600", bg: "bg-amber-50" },
  ];


  const recentActivity = [
    ...sales.slice(0, 3).map(s => ({ type: 'sale', time: 'Recently', user: s.cashier?.full_name || 'Cashier', action: `Sale: ${s.customer_name}`, amount: `+$${parseFloat(s.total_amount).toFixed(2)}`, color: 'text-green-600' })),
    ...expenses.slice(0, 2).map(e => ({ type: 'expense', time: 'Recently', user: e.creator?.full_name || 'System', action: `Expense: ${e.description}`, amount: `-$${parseFloat(e.amount).toFixed(2)}`, color: 'text-red-600' }))
  ].sort((a, b) => b.time.localeCompare(a.time)).slice(0, 5);

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-4xl font-extrabold tracking-tight text-slate-800 mb-2">{t('dashboard.title')}</h2>
        <p className="text-slate-500 font-medium italic">{t('dashboard.subtitle')}</p>
      </header>


      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="premium-card !p-6 flex flex-col justify-between group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform`}>
                {stat.icon}
              </div>
              <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${stat.positive ? 'text-green-600' : 'text-amber-600'}`}>
                {stat.positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {stat.trend}
              </div>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[3px] mb-1">{stat.label}</p>
              <h4 className="text-3xl font-black text-slate-800 tracking-tighter">{stat.value}</h4>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart Card */}
        <div className="lg:col-span-2 premium-card relative group">
          <div className="flex justify-between items-center mb-8 relative z-10">
            <div>
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <TrendingUp size={20} className="text-violet-600" />
                {t('dashboard.revenue_trajectory')}
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-bold uppercase tracking-widest">Real-time financial velocity</p>
            </div>

            <div className="flex gap-2">
              <button className="px-4 py-2 rounded-xl bg-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-200 transition-all">Week</button>
              <button className="px-4 py-2 rounded-xl bg-violet-600 text-[10px] font-black uppercase tracking-widest text-white shadow-lg shadow-violet-200">Month</button>
            </div>
          </div>

          <div className="h-[300px] w-full relative flex items-end justify-between px-4 pb-2">
            <svg className="absolute inset-0 w-full h-full overflow-visible" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                </linearGradient>
              </defs>
              <motion.path
                d="M 0 250 Q 100 220 200 240 T 400 180 T 600 210 T 800 120 T 1000 150"
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 2, ease: "easeInOut" }}
              />
              <motion.path
                d="M 0 250 Q 100 220 200 240 T 400 180 T 600 210 T 800 120 T 1000 150 L 1000 300 L 0 300 Z"
                fill="url(#chartGradient)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 1 }}
              />
            </svg>
            <div className="absolute top-1/4 right-10 p-4 rounded-2xl bg-white shadow-xl border border-slate-100 animate-pulse cursor-default">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Projected Growth</p>
              <p className="text-lg font-black text-slate-800 leading-none">+24%</p>
            </div>
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="premium-card !p-0 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="text-sm font-black uppercase tracking-[2px] text-slate-800 flex items-center gap-2">
              <Activity size={16} className="text-amber-500" />
              {t('dashboard.live_pulse')}
            </h3>
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
          </div>

          <div className="flex-1 p-6 space-y-6 overflow-y-auto max-h-[400px]">
            {recentActivity.length > 0 ? recentActivity.map((item, i) => (
              <div key={i} className="flex gap-4 group">
                <div className="flex flex-col items-center">
                  <div className={`w-2 h-2 rounded-full ${item.type === 'sale' ? 'bg-green-500' : 'bg-red-500'} transition-colors`} />
                  <div className="w-px flex-1 bg-slate-100 my-1" />
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex justify-between items-start">
                    <p className="text-xs font-bold text-slate-800 tracking-tight">{item.action}</p>
                    <span className={`text-[10px] font-black ${item.color}`}>{item.amount}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest mt-0.5">{item.user} • {item.time}</p>
                </div>
              </div>
            )) : (
              <p className="text-xs text-slate-400 italic text-center py-10">No recent activity detected.</p>
            )}
          </div>
          <button className="p-4 bg-slate-50 border-t border-slate-100 text-[10px] font-black uppercase tracking-[3px] text-slate-400 hover:text-slate-800 transition-all text-center">
            View Operations Logs
          </button>
        </div>
      </div>
    </div>
  );
}
