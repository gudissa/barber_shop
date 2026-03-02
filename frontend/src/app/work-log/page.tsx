"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Scissors,
    Calendar,
    User,
    DollarSign,
    Search,
    Filter,
    Download,
    ChevronDown,
    Clock,
    Briefcase
} from 'lucide-react';
import { getWorkLog } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

export default function WorkLogPage() {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [workLog, setWorkLog] = useState<any[]>([]);

    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        setLoading(true);
        getWorkLog()
            .then(data => {
                // Filter for personal logs if role is barber
                if (user?.role.toLowerCase() === 'barber') {
                    setWorkLog(data.filter((item: any) => item.employee_id === user.id));
                } else {
                    setWorkLog(data);
                }
            })
            .finally(() => setLoading(false));
    }, [user]);


    const filteredLog = workLog.filter(item =>
        item.employee?.full_name.toLowerCase().includes(search.toLowerCase()) ||
        item.Service?.service_name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-10 pb-20">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <h2 className="text-4xl font-extrabold tracking-tight mb-2 text-slate-800">{t('work_log.title')}</h2>
                    <p className="text-slate-500 font-medium italic">{t('work_log.subtitle')}</p>
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Filter by barber or service..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-12 pr-6 py-4 rounded-2xl bg-white border border-slate-100 shadow-sm focus:ring-2 focus:ring-violet-500 transition-all outline-none font-medium text-slate-800"
                        />
                    </div>
                    <button className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm text-slate-400 hover:text-slate-800 transition-all">
                        <Download size={20} />
                    </button>
                </div>
            </header>

            <div className="premium-card overflow-hidden !p-0 shadow-2xl border-slate-100 bg-white">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-8 py-6 text-left text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('work_log.time_date')}</th>
                                <th className="px-8 py-6 text-left text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('work_log.personnel')}</th>
                                <th className="px-8 py-6 text-left text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('work_log.treatment')}</th>
                                <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('work_log.gross_price')}</th>
                                <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('work_log.commission')}</th>
                                <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('work_log.shop_share')}</th>
                                <th className="px-8 py-6 text-center text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('work_log.status')}</th>
                            </tr>

                        </thead>
                        <tbody>
                            <AnimatePresence>
                                {filteredLog.map((item, i) => (
                                    <motion.tr
                                        key={item.sale_item_id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        className="group hover:bg-slate-50/80 transition-all border-b border-slate-50 last:border-0"
                                    >
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:scale-110 transition-transform">
                                                    <Clock size={16} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">{new Date(item.Sale?.sale_datetime).toLocaleDateString()}</p>
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                                                        {new Date(item.Sale?.sale_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center font-bold text-xs ring-4 ring-white shadow-sm">
                                                    {item.employee?.full_name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">{item.employee?.full_name}</p>
                                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-300">{item.employee?.role_type}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                                                    <Scissors size={18} />
                                                </div>
                                                <p className="font-bold text-slate-700">{item.Service?.service_name}</p>
                                            </div>

                                        </td>
                                        <td className="px-8 py-6 text-right font-black text-slate-800">
                                            ${parseFloat(item.price).toFixed(2)}
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="font-black text-violet-600">${parseFloat(item.commission_amount).toFixed(2)}</span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="font-black text-emerald-600">${parseFloat(item.shop_share_amount).toFixed(2)}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex justify-center">
                                                <span className="px-4 py-1.5 rounded-full bg-slate-100 text-[9px] font-black uppercase tracking-widest text-slate-500">
                                                    {t('work_log.recorded')}
                                                </span>
                                            </div>
                                        </td>

                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>

                    {filteredLog.length === 0 && !loading && (
                        <div className="py-24 text-center">
                            <div className="w-20 h-20 rounded-[2.5rem] bg-slate-50 flex items-center justify-center mx-auto mb-6 text-slate-200">
                                <Briefcase size={32} />
                            </div>
                            <h4 className="text-xl font-bold text-slate-800 mb-2">No Records Found</h4>
                            <p className="text-slate-400 font-medium italic">Adjust your filters to see more activity.</p>
                        </div>
                    )}

                    {loading && (
                        <div className="py-24 text-center">
                            <div className="w-12 h-12 border-4 border-violet-100 border-t-violet-600 rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="text-sm font-black uppercase tracking-widest text-slate-400">Retrieving operational data...</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Total Summary Footer */}
            {!loading && filteredLog.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        { label: 'Total Revenue', value: `$${filteredLog.reduce((sum, item) => sum + parseFloat(item.price), 0).toFixed(2)}`, color: 'text-slate-800', bg: 'bg-white' },
                        { label: 'Total Commissions', value: `$${filteredLog.reduce((sum, item) => sum + parseFloat(item.commission_amount), 0).toFixed(2)}`, color: 'text-violet-600', bg: 'bg-white' },
                        { label: 'Shop Net Profits', value: `$${filteredLog.reduce((sum, item) => sum + parseFloat(item.shop_share_amount), 0).toFixed(2)}`, color: 'text-emerald-600', bg: 'bg-white' },
                    ].map((card, i) => (
                        <div key={i} className={`p-8 rounded-[3rem] ${card.bg} border border-slate-100 shadow-xl flex flex-col justify-between`}>
                            <p className="text-[10px] font-black uppercase tracking-[3px] text-slate-400 mb-2">{card.label}</p>
                            <h3 className={`text-3xl font-black ${card.color} tracking-tighter`}>{card.value}</h3>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
