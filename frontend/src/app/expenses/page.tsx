"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CreditCard,
    Plus,
    Search,
    TrendingDown,
    Calendar,
    Tag,
    User,
    ArrowUpRight,
    PieChart,
    Filter,
    ArrowDown,
    Settings,
    X
} from 'lucide-react';
import { getExpenses, getEmployees, fetchAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

export default function ExpensesPage() {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [expenses, setExpenses] = useState<any[]>([]);

    const [employees, setEmployees] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [editingExpense, setEditingExpense] = useState<any>(null);

    // Form state
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [employeeId, setEmployeeId] = useState('');

    useEffect(() => {
        refreshData();
    }, []);

    const refreshData = () => {
        getExpenses().then(setExpenses).catch(console.error);
        getEmployees().then(setEmployees).catch(console.error);
        fetchAPI('/expenses/categories').then(setCategories).catch(console.error);
    };

    const handleOpenCreate = () => {
        setEditingExpense(null);
        setAmount('');
        setDescription('');
        setCategoryId('');
        setEmployeeId('');
        setShowModal(true);
    };

    const handleOpenEdit = (expense: any) => {
        setEditingExpense(expense);
        setAmount(expense.amount.toString());
        setDescription(expense.description);
        setCategoryId(expense.category_id.toString());
        setEmployeeId(expense.employee_id?.toString() || '');
        setShowModal(true);
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        if (!user) return alert('No active session. Please log in.');

        try {
            const payload = {
                amount: parseFloat(amount),
                description,
                category_id: parseInt(categoryId),
                employee_id: employeeId ? parseInt(employeeId) : null,
                created_by: editingExpense ? editingExpense.created_by : user.id,
                expense_date: editingExpense ? editingExpense.expense_date : new Date().toISOString().split('T')[0]
            };

            if (editingExpense) {
                await fetchAPI(`/expenses/${editingExpense.expense_id}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload)
                });
            } else {
                await fetchAPI('/expenses', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
            }

            setShowModal(false);
            refreshData();
        } catch (error) {
            console.error(error);
            alert(`Error ${editingExpense ? 'updating' : 'creating'} expense`);
        }
    };

    return (
        <div className="space-y-10">
            <header className="flex justify-between items-end">
                <div>
                    <h2 className="text-4xl font-extrabold tracking-tight mb-2 text-slate-800">{t('expenses.title')}</h2>
                    <p className="text-slate-500 font-medium italic">{t('expenses.subtitle')}</p>
                </div>
                <button onClick={handleOpenCreate} className="btn-premium group">
                    <Plus size={20} className="transition-transform group-hover:rotate-90" />
                    <span>{t('expenses.add')}</span>
                </button>
            </header>


            {/* Expense Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Total Outflow', value: `$${expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0).toFixed(2)}`, icon: <TrendingDown className="text-red-600" />, bg: 'bg-red-50' },
                    { label: 'Pending Claims', value: '4', icon: <ArrowUpRight className="text-blue-600" />, bg: 'bg-blue-50' },
                    { label: 'Budget Health', value: '92%', icon: <PieChart className="text-green-600" />, bg: 'bg-green-50' },
                ].map((stat, i) => (
                    <div key={i} className={`p-8 rounded-[2.5rem] ${stat.bg} border border-white flex items-center justify-between shadow-sm`}>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[3px] text-slate-400 mb-1">{t('expenses.monthly_total')}</p>
                            <h4 className="text-3xl font-black text-slate-800 tracking-tighter">{stat.value}</h4>
                        </div>

                        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                            {stat.icon}
                        </div>
                    </div>
                ))}
            </div>

            {/* Content Section */}
            <div className="premium-card !p-0 overflow-hidden shadow-xl border-slate-100">
                <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Find specific transaction..."
                            className="input-premium pl-12 bg-white border-slate-200 w-80 shadow-sm"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-50">
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('expenses.table.description')}</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('expenses.table.category')}</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('expenses.table.recorded_by')}</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('expenses.table.date')}</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[3px] text-slate-400 text-right">{t('expenses.table.amount')}</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[3px] text-slate-400 text-right">Settings</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-50">
                            {expenses.map((expense, i) => (
                                <motion.tr
                                    key={expense.expense_id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="hover:bg-slate-50/50 transition-all group"
                                >
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center border border-red-100/50">
                                                <ArrowDown size={18} />
                                            </div>
                                            <span className="text-sm font-bold text-slate-800">{expense.description}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-2">
                                            <Tag size={12} className="text-slate-300" />
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                                                {expense.ExpenseCategory?.category_name || 'Operational'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-2">
                                            <User size={12} className="text-slate-300" />
                                            <span className="text-xs font-bold text-slate-600">
                                                {expense.Employee?.full_name || expense.creator?.full_name || 'System'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-2 text-slate-400">
                                            <Calendar size={12} />
                                            <span className="text-xs font-medium uppercase tracking-tighter">{expense.expense_date}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-right font-black text-slate-800 tracking-tighter">
                                        -${parseFloat(expense.amount).toFixed(2)}
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <button
                                            onClick={() => handleOpenEdit(expense)}
                                            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-slate-800 hover:border-slate-300 transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            <Settings size={18} />
                                        </button>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center z-[100] p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 30 }}
                            className="bg-white rounded-[3rem] w-full max-w-lg shadow-[0_50px_100px_rgba(0,0,0,0.1)] p-12 relative border border-white"
                        >
                            <button
                                onClick={() => setShowModal(false)}
                                className="absolute top-8 right-8 w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-800 transition-all font-bold"
                            >
                                <X size={20} />
                            </button>

                            <div className="mb-10 text-center">
                                <div className="w-20 h-20 rounded-[2.5rem] bg-red-50 flex items-center justify-center mx-auto mb-6 text-red-600">
                                    {editingExpense ? <Settings size={36} /> : <ArrowDown size={36} />}
                                </div>
                                <h3 className="text-3xl font-black tracking-tight text-slate-800 mb-2">
                                    {editingExpense ? 'Modify Entry' : 'Log Expenditure'}
                                </h3>
                                <p className="text-slate-500 font-medium italic">
                                    {editingExpense ? 'Correct the details of this recorded outflow.' : 'Record a new financial outflow for the business.'}
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Amount ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        className="input-premium"
                                        placeholder="0.00"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Transaction Description</label>
                                    <input
                                        type="text"
                                        className="input-premium"
                                        placeholder="e.g. Weekly Laundry Services"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Category</label>
                                        <select
                                            className="input-premium"
                                            value={categoryId}
                                            onChange={(e) => setCategoryId(e.target.value)}
                                            required
                                        >
                                            <option value="">Select Category</option>
                                            {categories.map(c => (
                                                <option key={c.category_id} value={c.category_id}>{c.category_name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Staff Entity</label>
                                        <select
                                            className="input-premium"
                                            value={employeeId}
                                            onChange={(e) => setEmployeeId(e.target.value)}
                                        >
                                            <option value="">None / Business</option>
                                            {employees.map(e => <option key={e.employee_id} value={e.employee_id}>{e.full_name}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <button type="submit" className="btn-premium w-full mt-6 py-5 text-lg shadow-red-200 !bg-gradient-to-br from-red-600 to-rose-600">
                                    {editingExpense ? 'Synchronize Transaction' : 'Confirm Expenditure'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
