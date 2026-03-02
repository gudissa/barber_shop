"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Settings,
    Calendar,
    User,
    CreditCard,
    DollarSign,
    TrendingUp,
    ArrowRight,
    Search,
    ShieldCheck,
    Briefcase,
    CheckCircle2
} from 'lucide-react';
import { getEmployees, getPendingCommissions, createPayment } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

export default function PaymentsPage() {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [employees, setEmployees] = useState<any[]>([]);

    const [pendingData, setPendingData] = useState<any[]>([]);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        refreshData();
    }, []);

    const refreshData = () => {
        setLoading(true);
        Promise.all([
            getEmployees(),
            getPendingCommissions()
        ]).then(([emps, pending]) => {
            setEmployees(emps);
            setPendingData(pending);
        }).finally(() => setLoading(false));
    };

    const handlePayout = async (employeeId: number, amount: number) => {
        if (amount <= 0) return alert('No commission to payout');

        const confirm = window.confirm(`Confirm payout of $${amount.toFixed(2)}?`);
        if (!confirm) return;

        try {
            await createPayment({
                employee_id: employeeId,
                total_commission: amount,
                period_start: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0], // Last 30 days
                period_end: new Date().toISOString().split('T')[0],
                notes: 'Regular commission payout'
            });
            alert('Payout recorded successfully!');
            refreshData();
        } catch (error) {
            console.error(error);
            alert('Error issuing payout');
        }
    };

    const getPendingInfo = (id: number) => {
        const item = pendingData.find(p => p.employee_id === id);
        return item || { total_pending: "0.00", total_accrued: "0.00", total_paid: "0.00" };
    };

    return (
        <div className="space-y-10">
            <header className="flex justify-between items-end">
                <div>
                    <h2 className="text-4xl font-extrabold tracking-tight mb-2 text-slate-800">{t('payroll.title')}</h2>
                    <p className="text-slate-500 font-medium italic">{t('payroll.subtitle')}</p>
                </div>

                <div className="flex gap-4">
                    <button onClick={refreshData} className="px-6 py-4 rounded-2xl bg-slate-100 font-black text-[10px] uppercase tracking-[3px] text-slate-400 hover:bg-slate-200 transition-all border border-slate-200">
                        Refresh
                    </button>
                    <button className="btn-premium group">
                        <DollarSign size={20} className="group-hover:scale-110 transition-transform" />
                        <span>Run Full Payroll</span>
                    </button>
                </div>
            </header>

            {/* Financial Summary Overlay */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Pending', value: `$${pendingData.reduce((sum, p) => sum + parseFloat(p.total_pending), 0).toFixed(2)}`, icon: <DollarSign className="text-violet-600" />, bg: 'bg-violet-50' },
                    { label: 'Avg Payout', value: `$${(pendingData.length > 0 ? pendingData.reduce((sum, p) => sum + parseFloat(p.total_pending), 0) / pendingData.length : 0).toFixed(2)}`, icon: <TrendingUp className="text-blue-600" />, bg: 'bg-blue-50' },
                    { label: 'Total Paid out', value: `$${pendingData.reduce((sum, p) => sum + (parseFloat(p.total_paid) || 0), 0).toFixed(2)}`, icon: <CheckCircle2 className="text-green-600" />, bg: 'bg-green-50' },
                    { label: 'Cycle Status', value: 'Live', icon: <Calendar className="text-amber-500" />, bg: 'bg-amber-50' },
                ].map((stat, i) => (
                    <div key={i} className={`p-6 rounded-[2.5rem] ${stat.bg} border border-white flex flex-col justify-between shadow-sm`}>
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                                {stat.icon}
                            </div>
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[3px] text-slate-400 mb-1">{t('payroll.pending_total')}</p>
                            <h4 className="text-2xl font-black text-slate-800 tracking-tighter">{stat.value}</h4>
                        </div>

                    </div>
                ))}
            </div>

            {/* Employee Payout Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                <AnimatePresence>
                    {employees
                        .filter(e => {
                            if (user?.role.toLowerCase() === 'barber') {
                                return e.employee_id === user.id;
                            }
                            return e.role_type === 'barber' || getPendingInfo(e.employee_id).total_accrued > "0.00";
                        })
                        .map((emp, i) => {
                            const info = getPendingInfo(emp.employee_id);
                            const amount = parseFloat(info.total_pending);

                            return (
                                <motion.div
                                    key={emp.employee_id}
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="premium-card group shadow-xl border-slate-100 bg-white"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-14 h-14 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center font-bold text-slate-600 shadow-sm group-hover:scale-110 transition-transform">
                                                {emp.full_name.charAt(0)}
                                            </div>
                                            <div>
                                                <h4 className="text-xl font-bold text-slate-800">{emp.full_name}</h4>
                                                <div className="flex items-center gap-2">
                                                    <Briefcase size={12} className="text-slate-300" />
                                                    <span className="text-[10px] font-black uppercase tracking-[3px] text-slate-400">{emp.role_type}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className={`p-2 rounded-xl ${amount > 0 ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'}`}>
                                            <ShieldCheck size={18} />
                                        </div>
                                    </div>

                                    <div className="space-y-4 pt-6 border-t border-slate-50">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">{t('payroll.cards.accrued')}</p>
                                                <p className="text-md font-bold text-slate-700">${parseFloat(info.total_accrued).toFixed(2)}</p>
                                            </div>
                                            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">{t('payroll.cards.paid')}</p>
                                                <p className="text-md font-bold text-slate-700">${parseFloat(info.total_paid).toFixed(2)}</p>
                                            </div>
                                        </div>


                                        <div className="flex justify-between items-end bg-violet-50/50 p-4 rounded-2xl border border-violet-100/50">
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-violet-400 leading-none">{t('payroll.cards.pending')}</p>
                                                <p className="text-3xl font-black tracking-tighter text-slate-800">${amount.toFixed(2)}</p>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 leading-none">Rate</p>
                                                <p className="text-lg font-black text-violet-600">{emp.default_commission_rate}%</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 mt-4">
                                            <button
                                                onClick={() => handlePayout(emp.employee_id, amount)}
                                                disabled={amount <= 0 || user?.role.toLowerCase() === 'barber'}
                                                className="flex-1 btn-premium !py-3 !text-sm !rounded-xl !bg-slate-900 group shadow-lg shadow-slate-200 disabled:opacity-50 disabled:grayscale"
                                            >
                                                <span>{user?.role.toLowerCase() === 'barber' ? 'Payout Lock' : t('payroll.issue_payout')}</span>
                                                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                            </button>


                                            <button className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-800 hover:border-slate-300 transition-all shadow-sm">
                                                <Settings size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                </AnimatePresence>

                {/* Loading State or Placeholder */}
                {employees.length === 0 && !loading && (
                    <div className="col-span-full py-24 text-center text-slate-300">
                        <CreditCard size={64} className="mx-auto mb-4 opacity-20" />
                        <p className="text-sm font-black uppercase tracking-widest">No personnel records available for payout</p>
                    </div>
                )}
            </div>

            {/* Audit Log Hint */}
            <div className="p-8 rounded-[3rem] bg-slate-50 border border-slate-100 flex items-center justify-between group overflow-hidden relative shadow-sm">
                <div className="flex items-center gap-8 relative z-10">
                    <div className="w-16 h-16 rounded-3xl bg-white border border-slate-100 shadow-sm flex items-center justify-center text-slate-400">
                        <ShieldCheck size={32} />
                    </div>
                    <div>
                        <h4 className="text-xl font-bold text-slate-800 mb-1">Financial Integrity Verification</h4>
                        <p className="text-slate-500 font-medium italic">All payouts are cryptographically signed and archived for tax compliance.</p>
                    </div>
                </div>
                <button className="relative z-10 px-8 py-3 rounded-xl bg-white border border-slate-200 text-[10px] font-black uppercase tracking-[3px] text-slate-400 hover:text-slate-800 transition-all shadow-sm">
                    View Compliance Logs
                </button>
            </div>
        </div>
    );
}
