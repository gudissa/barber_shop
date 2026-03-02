"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Shield, User, Lock, ArrowRight } from "lucide-react";
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from "@/context/LanguageContext";
import { login as loginAPI } from '@/lib/api';

export default function LoginPage() {
    const { login } = useAuth();
    const { t } = useLanguage();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await loginAPI({ username, password });
            login(res.token, res.user);
        } catch (err) {
            setError('Invalid credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-[#f8fafc] flex items-center justify-center p-4">
            <div className="bg-mesh-system" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-lg bg-white/80 backdrop-blur-3xl rounded-[3rem] p-12 border border-white shadow-[0_50px_100px_rgba(0,0,0,0.05)] relative overflow-hidden"
            >
                {/* Visual Flair */}
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-violet-600/5 blur-[100px] rounded-full" />
                <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-blue-600/5 blur-[100px] rounded-full" />

                <div className="relative z-10 text-center mb-10">
                    <div className="w-20 h-20 rounded-[2.5rem] bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-violet-200 animate-float">
                        <Shield className="text-white" size={36} />
                    </div>
                    <div className="pt-2">
                        <h2 className="text-4xl font-black text-slate-800 tracking-tight mb-2">
                            {t('auth.login_title')}
                        </h2>
                        <p className="text-slate-400 font-medium italic">
                            {t('auth.login_subtitle')}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-[3px] text-slate-400 px-1">
                            {t('auth.username')}
                        </label>
                        <div className="relative group">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-violet-500 transition-colors" size={20} />
                            <input
                                type="text"
                                className="input-premium pl-12 bg-slate-50 border-slate-100 focus:bg-white transition-all shadow-inner"
                                placeholder={t('auth.username_placeholder')}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-[3px] text-slate-400 px-1">
                            {t('auth.password')}
                        </label>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-violet-500 transition-colors" size={20} />
                            <input
                                type="password"
                                className="input-premium pl-12 bg-slate-50 border-slate-100 focus:bg-white transition-all shadow-inner"
                                placeholder={t('auth.password_placeholder')}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-4 rounded-2xl bg-red-50 border border-red-100/50 flex items-center gap-3 text-red-600 text-xs font-bold animate-shake">
                            <Sparkles size={16} />
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-premium w-full py-5 text-lg font-black tracking-tight group mt-4 shadow-xl shadow-violet-100 hover:shadow-violet-200 disabled:opacity-50"
                    >
                        <span className="flex items-center gap-3">
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    {t('auth.login_button')}
                                    <ArrowRight size={22} className="group-hover:translate-x-1.5 transition-transform" />
                                </>
                            )}
                        </span>
                    </button>
                </form>

                <div className="mt-10 py-6 border-t border-slate-50 text-center">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[4px]">System Integrity: Verified 🔐</p>
                </div>
            </motion.div>
        </div>
    );
}
