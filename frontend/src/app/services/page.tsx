"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Scissors,
    Plus,
    Clock,
    DollarSign,
    Zap,
    ShieldCheck,
    MoreVertical,
    Star,
    Sparkles,
    Settings2,
    X
} from 'lucide-react';
import { getServices, fetchAPI } from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';

export default function ServicesPage() {
    const { t } = useLanguage();
    const [services, setServices] = useState<any[]>([]);

    const [showModal, setShowModal] = useState(false);
    const [editingService, setEditingService] = useState<any>(null);

    // Form State
    const [serviceName, setServiceName] = useState('');
    const [basePrice, setBasePrice] = useState('');
    const [duration, setDuration] = useState('30');
    const [isCommissionable, setIsCommissionable] = useState(true);

    useEffect(() => {
        refreshServices();
    }, []);

    const refreshServices = () => {
        getServices().then(setServices).catch(console.error);
    };

    const handleOpenEdit = (service: any) => {
        setEditingService(service);
        setServiceName(service.service_name);
        setBasePrice(service.base_price.toString());
        setDuration(service.duration?.toString() || '30');
        setIsCommissionable(service.is_commissionable);
        setShowModal(true);
    };

    const handleOpenCreate = () => {
        setEditingService(null);
        setServiceName('');
        setBasePrice('');
        setDuration('30');
        setIsCommissionable(true);
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                service_name: serviceName,
                base_price: parseFloat(basePrice),
                duration: parseInt(duration),
                is_commissionable: isCommissionable,
                status: 'active'
            };

            if (editingService) {
                await fetchAPI(`/services/${editingService.service_id}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload)
                });
            } else {
                await fetchAPI('/services', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
            }

            setShowModal(false);
            refreshServices();
        } catch (error) {
            console.error(error);
            alert(`Error ${editingService ? 'updating' : 'creating'} service`);
        }
    };

    return (
        <div className="space-y-10">
            <header className="flex justify-between items-end">
                <div>
                    <h2 className="text-4xl font-extrabold tracking-tight mb-2 text-slate-800">{t('services.title')}</h2>
                    <p className="text-slate-500 font-medium italic">{t('services.subtitle')}</p>
                </div>
                <button onClick={handleOpenCreate} className="btn-premium group">
                    <Plus size={20} className="transition-transform group-hover:scale-110" />
                    <span>{t('services.add')}</span>
                </button>
            </header>


            {/* Quick Stats Overlay */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Active Treatments', value: services.length, icon: <Sparkles className="text-blue-600" />, bg: 'bg-blue-50' },
                    { label: 'Avg. Treatment Price', value: `$${(services.reduce((acc, s) => acc + parseFloat(s.base_price), 0) / (services.length || 1)).toFixed(2)}`, icon: <DollarSign className="text-violet-600" />, bg: 'bg-violet-50' },
                    { label: 'Popularity Score', value: 'High', icon: <Star className="text-amber-500" />, bg: 'bg-amber-50' },
                ].map((stat, i) => (
                    <div key={i} className={`p-6 rounded-[2rem] ${stat.bg} border border-white flex items-center justify-between shadow-sm`}>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[3px] text-slate-400 mb-1">{t('services.active_count')}</p>
                            <h4 className="text-2xl font-black text-slate-800 tracking-tighter">{stat.value}</h4>
                        </div>

                        <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-sm text-slate-600">
                            {stat.icon}
                        </div>
                    </div>
                ))}
            </div>

            {/* Services Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <AnimatePresence>
                    {services.map((service, i) => (
                        <motion.div
                            key={service.service_id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                            className="premium-card group hover:border-violet-200"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-violet-600 group-hover:text-white group-hover:shadow-[0_10px_20px_rgba(139,92,246,0.3)] transition-all duration-500">
                                    <Scissors size={28} />
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleOpenEdit(service)}
                                        className="p-2 rounded-xl text-slate-300 hover:text-slate-800 hover:bg-slate-50 transition-all"
                                    >
                                        <Settings2 size={18} />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 mb-1 group-hover:text-violet-700 transition-colors">{service.service_name}</h3>
                                    <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                        <span className="flex items-center gap-1"><Clock size={12} className="text-slate-300" /> {service.duration || '30'} Min</span>
                                        <span className={`px-2 py-0.5 rounded-md ${service.is_commissionable ? 'bg-violet-50 text-violet-600' : 'bg-slate-100 text-slate-500'}`}>
                                            {service.is_commissionable ? 'Premium Rate' : 'Base Rate'}
                                        </span>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-50 flex items-end justify-between">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 leading-none">Standard Pricing</p>
                                        <p className="text-3xl font-black text-slate-800 tracking-tighter">${parseFloat(service.base_price).toFixed(2)}</p>
                                    </div>
                                    <div className="pb-1">
                                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/5 text-green-600 text-[9px] font-black uppercase tracking-widest border border-green-500/10">
                                            <Zap size={10} /> Fast Order
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {/* Ghost Card for Adding */}
                <motion.button
                    onClick={handleOpenCreate}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="rounded-[2.5rem] border-2 border-dashed border-slate-200 p-8 flex flex-col items-center justify-center gap-4 text-slate-300 hover:text-violet-500 hover:border-violet-200 hover:bg-violet-50/30 transition-all group min-h-[280px]"
                >
                    <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                        <Plus size={32} />
                    </div>
                    <p className="text-sm font-black uppercase tracking-[3px]">{t('services.add')}</p>
                </motion.button>

            </div>

            {/* Treatment Modal */}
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
                                <div className="w-20 h-20 rounded-[2.5rem] bg-blue-50 flex items-center justify-center mx-auto mb-6 text-blue-600">
                                    {editingService ? <Settings2 size={36} /> : <Sparkles size={36} />}
                                </div>
                                <h3 className="text-3xl font-black tracking-tight text-slate-800 mb-2">
                                    {editingService ? 'Refine Treatment' : 'New Treatment'}
                                </h3>
                                <p className="text-slate-500 font-medium italic">
                                    {editingService ? 'Update the details of this service offering.' : 'Define a new premium experience for your clients.'}
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Service Designation</label>
                                    <input
                                        type="text"
                                        className="input-premium"
                                        placeholder="e.g. Royal Shave & Facial"
                                        value={serviceName}
                                        onChange={(e) => setServiceName(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Base Valuation ($)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="input-premium"
                                            placeholder="25.00"
                                            value={basePrice}
                                            onChange={(e) => setBasePrice(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black uppercase tracking-[2.5px] text-slate-400 px-1">Est. Duration (Min)</label>
                                        <input
                                            type="number"
                                            className="input-premium"
                                            placeholder="45"
                                            value={duration}
                                            onChange={(e) => setDuration(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-xl bg-violet-600 text-white shadow-sm">
                                            <ShieldCheck size={18} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-800 leading-none">Commissionable</p>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Include in barber payouts</p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsCommissionable(!isCommissionable)}
                                        className={`w-12 h-6 rounded-full relative flex items-center px-1 transition-colors ${isCommissionable ? 'bg-violet-600' : 'bg-slate-300'}`}
                                    >
                                        <motion.div
                                            animate={{ x: isCommissionable ? 24 : 0 }}
                                            className="w-4 h-4 bg-white rounded-full shadow-sm"
                                        />
                                    </button>
                                </div>

                                <button type="submit" className="btn-premium w-full mt-6 py-5 text-lg shadow-blue-200">
                                    {editingService ? 'Save Changes' : 'Add Treatment to Catalog'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
