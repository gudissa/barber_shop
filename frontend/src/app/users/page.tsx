"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    UserPlus,
    ShieldCheck,
    Key,
    MoreVertical,
    Mail,
    Phone,
    ShieldAlert,
    Search,
    ChevronRight,
    Lock,
    X
} from 'lucide-react';
import { getEmployees, updateCredentials, fetchAPI } from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';

export default function UsersPage() {
    const { t } = useLanguage();
    const [users, setUsers] = useState<any[]>([]);

    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal state
    const [showCreditModal, setShowCreditModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    useEffect(() => {
        refreshUsers();
    }, []);

    const refreshUsers = () => {
        setLoading(true);
        getEmployees()
            .then(data => {
                setUsers(data);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    };


    const handleOpenCreds = (user: any) => {
        setSelectedUser(user);
        setUsername(user.username || '');
        setPassword('');
        setShowCreditModal(true);
    };

    const handleUpdateCreds = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await updateCredentials(selectedUser.employee_id, { username, password });
            setShowCreditModal(false);
            refreshUsers();
            alert('Credentials updated successfully');
        } catch (error) {
            console.error(error);
            alert('Error updating credentials');
        }
    };

    const filteredUsers = users.filter(u =>
        u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.username && u.username.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-end">
                <div>
                    <h2 className="text-4xl font-extrabold tracking-tight mb-2 text-slate-800">{t('users.title')}</h2>
                    <p className="text-slate-500 font-medium italic">{t('users.subtitle')}</p>
                </div>

                <button className="btn-premium group">
                    <UserPlus size={20} className="transition-transform group-hover:scale-110" />
                    <span>Create Account</span>
                </button>
            </header>

            {/* Account Status Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Active Admins', value: users.filter(u => u.role_type === 'admin').length, icon: <ShieldCheck className="text-violet-600" />, bg: 'bg-violet-50' },
                    { label: 'Cashier Seats', value: users.filter(u => u.role_type === 'cashier').length, icon: <Key className="text-blue-600" />, bg: 'bg-blue-50' },
                    { label: 'System Security', value: 'High', icon: <Lock className="text-green-600" />, bg: 'bg-green-50' },
                ].map((stat, i) => (
                    <div key={i} className={`p-6 rounded-[2rem] ${stat.bg} border border-white flex items-center justify-between shadow-sm`}>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[2px] text-slate-400 mb-1">{stat.label}</p>
                            <h4 className="text-2xl font-black text-slate-800 tracking-tighter">{stat.value}</h4>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                            {stat.icon}
                        </div>
                    </div>
                ))}
            </div>

            {/* Accounts Table */}
            <div className="premium-card !p-0 overflow-hidden border-slate-100 shadow-xl">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Find administrator..."
                            className="input-premium pl-10 pr-4 py-2 w-64 text-xs"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-100">
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('users.table.profile')}</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('users.table.auth')}</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[3px] text-slate-400">{t('users.table.authority')}</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[3px] text-slate-400 text-right">Settings</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-50">
                            {filteredUsers.map((user, i) => (
                                <motion.tr
                                    key={user.employee_id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="hover:bg-slate-50/80 transition-all group"
                                >
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 border border-white flex items-center justify-center font-bold text-slate-600 shadow-sm group-hover:scale-110 transition-transform">
                                                {user.full_name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800">{user.full_name}</p>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1">
                                                    <Mail size={10} /> {user.username || 'No Username'}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        {user.username ? (
                                            <div className="flex items-center gap-2 text-green-600">
                                                <ShieldCheck size={16} />
                                                <span className="text-[10px] font-black uppercase tracking-widest">{t('users.encrypted')}</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 text-amber-500">
                                                <ShieldAlert size={16} />
                                                <span className="text-[10px] font-black uppercase tracking-widest">{t('users.setup_needed')}</span>
                                            </div>
                                        )}

                                    </td>
                                    <td className="px-8 py-5">
                                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[2px] border ${user.role_type === 'admin'
                                            ? 'bg-violet-50 text-violet-600 border-violet-100'
                                            : user.role_type === 'barber'
                                                ? 'bg-amber-50 text-amber-600 border-amber-100'
                                                : 'bg-blue-50 text-blue-600 border-blue-100'
                                            }`}>
                                            {user.role_type}
                                        </span>
                                    </td>

                                    <td className="px-8 py-5 text-right">
                                        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all">
                                            <button
                                                onClick={() => handleOpenCreds(user)}
                                                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-violet-600 hover:border-violet-200 transition-all shadow-sm"
                                            >
                                                <Key size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredUsers.length === 0 && !loading && (
                    <div className="p-20 text-center text-slate-300">
                        <UserPlus size={48} className="mx-auto mb-4 opacity-20" />
                        <p className="text-sm font-bold uppercase tracking-widest">No matching accounts found</p>
                    </div>
                )}
            </div>

            {/* Credential Modal */}
            <AnimatePresence>
                {showCreditModal && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center z-[100] p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 30 }}
                            className="bg-white rounded-[3rem] w-full max-w-md shadow-2xl p-12 relative border border-white"
                        >
                            <button
                                onClick={() => setShowCreditModal(false)}
                                className="absolute top-8 right-8 w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-800 transition-all font-bold"
                            >
                                <X size={20} />
                            </button>

                            <div className="mb-10 text-center">
                                <div className="w-16 h-16 rounded-2xl bg-violet-50 flex items-center justify-center mx-auto mb-6 text-violet-600">
                                    <Lock size={30} />
                                </div>
                                <h3 className="text-2xl font-black tracking-tight text-slate-800 mb-2">Configure Access</h3>
                                <p className="text-slate-500 font-medium">Set system credentials for {selectedUser?.full_name}.</p>
                            </div>

                            <form onSubmit={handleUpdateCreds} className="space-y-6">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">System Username</label>
                                    <input
                                        type="text"
                                        className="input-premium"
                                        placeholder="e.g. jdoe_admin"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Access Password</label>
                                    <input
                                        type="password"
                                        className="input-premium"
                                        placeholder="••••••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required={!selectedUser?.username}
                                    />
                                    <p className="text-[9px] text-slate-400 mt-1 px-1 italic">Leave blank to keep existing password.</p>
                                </div>

                                <button type="submit" className="btn-premium w-full mt-6 py-5 text-lg shadow-violet-200">
                                    Update Security Clearance
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
