"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users,
    Plus,
    Search,
    MoreVertical,
    Shield,
    Scissors,
    CreditCard,
    UserCheck,
    UserX,
    Phone,
    Calendar,
    ArrowRight,
    Settings,
    X
} from 'lucide-react';
import { getEmployees, fetchAPI } from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';

export default function EmployeesPage() {
    const { t } = useLanguage();
    const [employees, setEmployees] = useState<any[]>([]);

    const [showModal, setShowModal] = useState(false);
    const [search, setSearch] = useState('');
    const [editingEmployee, setEditingEmployee] = useState<any>(null);

    // Form State
    const [fullName, setFullName] = useState('');
    const [roleType, setRoleType] = useState('barber');
    const [commissionRate, setCommissionRate] = useState('30');
    const [phone, setPhone] = useState('');
    const [status, setStatus] = useState('active');

    useEffect(() => {
        refreshEmployees();
    }, []);

    const refreshEmployees = () => {
        getEmployees().then(setEmployees).catch(console.error);
    };

    const handleOpenCreate = () => {
        setEditingEmployee(null);
        setFullName('');
        setRoleType('barber');
        setCommissionRate('30');
        setPhone('');
        setStatus('active');
        setShowModal(true);
    };

    const handleOpenEdit = (emp: any) => {
        setEditingEmployee(emp);
        setFullName(emp.full_name);
        setRoleType(emp.role_type);
        setCommissionRate(emp.default_commission_rate.toString());
        setPhone(emp.phone || '');
        setStatus(emp.status);
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                full_name: fullName,
                role_type: roleType,
                default_commission_rate: parseFloat(commissionRate),
                phone: phone,
                status: status
            };

            if (editingEmployee) {
                await fetchAPI(`/employees/${editingEmployee.employee_id}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload)
                });
            } else {
                await fetchAPI('/employees', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
            }

            setShowModal(false);
            refreshEmployees();
            if (!editingEmployee) {
                alert(`Professional onboarded! Remember to set their login credentials in "Management Accounts".`);
            }
        } catch (error) {
            console.error(error);
            alert(`Error ${editingEmployee ? 'updating' : 'onboarding'} employee`);
        }

    };

    const filteredEmployees = employees.filter((e: any) =>
        e.full_name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-10">
            <header className="flex justify-between items-end">
                <div>
                    <h2 className="text-4xl font-extrabold tracking-tight mb-2 text-slate-800">{t('employees.title')}</h2>
                    <p className="text-slate-500 font-medium italic">{t('employees.subtitle')}</p>
                </div>
                <button onClick={handleOpenCreate} className="btn-premium group">
                    <Plus size={20} className="transition-transform group-hover:rotate-90" />
                    <span>{t('employees.onboard')}</span>
                </button>
            </header>


            {/* Control Bar */}
            <div className="flex gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search staff members..."
                        className="input-premium pl-12 shadow-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex items-center px-8 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t('employees.active_duty')}</span>
                        <span className="text-sm font-black text-slate-800">{employees.filter((e: any) => e.status === 'active').length}</span>
                    </div>

                </div>
            </div>

            {/* Table Section */}
            <div className="premium-card !p-0 overflow-hidden border-slate-100 shadow-xl">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100">
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('employees.table.identity')}</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('employees.table.role')}</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('employees.table.com_rate')}</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('employees.table.contact')}</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('employees.table.status')}</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[3px] text-slate-400 text-right">{t('employees.table.actions')}</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-50">
                        <AnimatePresence>
                            {filteredEmployees.length > 0 ? filteredEmployees.map((emp: any, i) => (
                                <motion.tr
                                    key={emp.employee_id}
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="hover:bg-slate-50/50 transition-all group"
                                >
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="relative">
                                                <div className="w-11 h-11 rounded-2xl bg-slate-100 border border-white flex items-center justify-center font-bold text-slate-600 shadow-sm group-hover:scale-110 transition-transform">
                                                    {emp.full_name.charAt(0)}
                                                </div>
                                                <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${emp.status === 'active' ? 'bg-green-500' : 'bg-slate-300'}`} />
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-slate-800">{emp.full_name}</div>
                                                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1">
                                                    <Calendar size={10} /> Joined {new Date(emp.createdAt).getFullYear()}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-2">
                                            <span className={`p-1.5 rounded-lg ${emp.role_type === 'admin' ? 'bg-amber-100 text-amber-600' :
                                                emp.role_type === 'barber' ? 'bg-violet-100 text-violet-600' :
                                                    'bg-blue-100 text-blue-600'
                                                }`}>
                                                {emp.role_type === 'admin' ? <Shield size={14} /> :
                                                    emp.role_type === 'barber' ? <Scissors size={14} /> :
                                                        <CreditCard size={14} />}
                                            </span>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">{emp.role_type}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className="text-sm font-black text-slate-800">
                                            {emp.default_commission_rate}%
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                                            <Phone size={12} className="text-slate-300" /> {emp.phone || '--'}
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${emp.status === 'active'
                                            ? 'bg-green-50 text-green-600 border-green-100'
                                            : 'bg-slate-50 text-slate-400 border-slate-100'
                                            }`}>
                                            {emp.status === 'active' ? <UserCheck size={12} /> : <UserX size={12} />}
                                            {emp.status}
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <button
                                            onClick={() => handleOpenEdit(emp)}
                                            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-slate-800 hover:border-slate-300 transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            <Settings size={18} />
                                        </button>
                                    </td>
                                </motion.tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} className="px-8 py-20 text-center text-slate-400">
                                        <div className="mb-4 flex justify-center"><Search size={40} className="text-slate-100" /></div>
                                        <p className="text-sm font-bold uppercase tracking-widest italic">No personnel matches found</p>
                                    </td>
                                </tr>
                            )}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>

            {/* Form Modal */}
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
                                <div className="w-20 h-20 rounded-[2.5rem] bg-violet-50 flex items-center justify-center mx-auto mb-6 text-violet-600">
                                    {editingEmployee ? <Settings size={36} /> : <UserPlusIcon size={36} />}
                                </div>
                                <h3 className="text-3xl font-black tracking-tight text-slate-800 mb-2">
                                    {editingEmployee ? 'Staff Profile' : 'Onboard Professional'}
                                </h3>
                                <p className="text-slate-500 font-medium">
                                    {editingEmployee ? 'Update the details for this member.' : 'Add a new elite member to your management system.'}
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Legal Designation</label>
                                    <input
                                        type="text"
                                        className="input-premium"
                                        placeholder="e.g. Sebastian Vael"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Department Role</label>
                                        <select
                                            className="input-premium"
                                            value={roleType}
                                            onChange={(e) => setRoleType(e.target.value)}
                                        >
                                            <option value="barber">Master Barber</option>
                                            <option value="cashier">Operations Cashier</option>
                                            <option value="admin">System Administrator</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Com. Level (%)</label>
                                        <input
                                            type="number"
                                            className="input-premium"
                                            value={commissionRate}
                                            onChange={(e) => setCommissionRate(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Direct Contact</label>
                                        <input
                                            type="text"
                                            className="input-premium"
                                            placeholder="+1 (555) 000-0000"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Active Status</label>
                                        <select
                                            className="input-premium"
                                            value={status}
                                            onChange={(e) => setStatus(e.target.value)}
                                        >
                                            <option value="active">Active Duty</option>
                                            <option value="inactive">Inactive / Leave</option>
                                        </select>
                                    </div>
                                </div>

                                <button type="submit" className="btn-premium w-full mt-6 py-5 text-lg shadow-violet-200">
                                    {editingEmployee ? 'Synchronize Record' : 'Complete Authorization'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

const UserPlusIcon = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" x2="19" y1="8" y2="14" /><line x1="22" x2="16" y1="11" y2="11" />
    </svg>
);
