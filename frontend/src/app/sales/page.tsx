"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingCart,
    Plus,
    Trash2,
    Users,
    Scissors,
    ArrowRight,
    Search,
    CreditCard,
    Zap,
    Sparkles,
    ChevronDown,
    DollarSign
} from 'lucide-react';
import { getEmployees, getServices, createSale } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

export default function SalesPage() {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [employees, setEmployees] = useState<any[]>([]);

    const [services, setServices] = useState<any[]>([]);
    const [cart, setCart] = useState<any[]>([]);
    const [selectedEmployee, setSelectedEmployee] = useState<number | null>(null);
    const [customerName, setCustomerName] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        getEmployees().then(setEmployees).catch(console.error);
        getServices().then(setServices).catch(console.error);
    }, []);

    const addToCart = (service: any) => {
        setCart([...cart, { ...service, cartId: Date.now() }]);
    };

    const removeFromCart = (cartId: number) => {
        setCart(cart.filter(item => item.cartId !== cartId));
    };

    const total = cart.reduce((sum, item) => sum + parseFloat(item.base_price), 0);

    const handleSubmit = async () => {
        if (!selectedEmployee || cart.length === 0) return alert('Select a barber and at least one service');
        if (!user) return alert('No active operator session found');

        const saleData = {
            cashier_id: user.id,
            customer_name: customerName || 'Guest',
            payment_method: 'Cash', // Default for now
            items: cart.map(item => ({
                service_id: item.service_id,
                employee_id: selectedEmployee, // Assign the selected barber to each item
                price: item.base_price,
            })),
        };

        try {
            await createSale(saleData);
            setCart([]);
            setCustomerName('');
            alert('Sale registered successfully!');
        } catch (error) {
            console.error(error);
            alert('Error creating sale');
        }
    };

    const filteredServices = services.filter(s =>
        s.service_name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex gap-10 h-[calc(100vh-180px)]">
            {/* Left: Service Selection */}
            <div className="flex-1 space-y-8 flex flex-col min-w-0">
                <header>
                    <h2 className="text-4xl font-extrabold tracking-tight text-slate-800 mb-2 flex items-center gap-4">
                        <Zap size={32} className="text-violet-600 animate-pulse" />
                        {t('pos.title')}
                    </h2>
                    <p className="text-slate-500 font-medium italic">{t('pos.subtitle')}</p>

                </header>

                {/* Operations Bar */}
                <div className="flex gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Find treatment in catalog..."
                            className="input-premium pl-12 shadow-sm"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="w-64 relative group">
                        <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-500 group-hover:scale-110 transition-transform" size={18} />
                        <select
                            className="input-premium pl-12 appearance-none cursor-pointer pr-10"
                            value={selectedEmployee || ''}
                            onChange={(e) => setSelectedEmployee(Number(e.target.value))}
                        >
                            <option value="">{t('pos.select_barber')}</option>
                            {employees.filter(e => e.role_type === 'barber').map((emp) => (
                                <option key={emp.employee_id} value={emp.employee_id}>
                                    {emp.full_name}
                                </option>
                            ))}
                        </select>

                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={14} />
                    </div>
                </div>

                {/* Services Grid */}
                <div className="flex-1 overflow-y-auto pr-4 scrollbar-premium">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-6">
                        {filteredServices.map((service, i) => (
                            <motion.button
                                key={service.service_id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.05 }}
                                onClick={() => addToCart(service)}
                                className="premium-card !p-6 text-left group hover:border-violet-300 hover:bg-violet-50/10 transition-all shadow-lg hover:shadow-violet-200/20 text-slate-800"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-violet-600 group-hover:text-white group-hover:shadow-[0_8px_16px_rgba(139,92,246,0.3)] transition-all">
                                        <Scissors size={24} />
                                    </div>
                                    <div className="p-2 rounded-xl bg-green-50 text-green-600 opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100">
                                        <Plus size={16} />
                                    </div>
                                </div>
                                <h4 className="font-black text-lg mb-1 leading-tight group-hover:text-violet-700 transition-colors">{service.service_name}</h4>
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Fixed Rate</span>
                                    <span className="text-2xl font-black tracking-tighter text-slate-800">${parseFloat(service.base_price).toFixed(2)}</span>
                                </div>
                            </motion.button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right: Checkout Sidebar */}
            <div className="w-[380px] flex flex-col gap-6">
                <div className="premium-card flex-1 flex flex-col !p-0 overflow-hidden border-violet-100 shadow-[0_20px_50px_rgba(139,92,246,0.08)] bg-white">
                    <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black tracking-tight text-slate-800 flex items-center gap-2">
                                <ShoppingCart size={22} className="text-violet-600" />
                                {t('pos.cart_summary')}
                            </h3>
                            <span className="px-3 py-1 rounded-full bg-violet-600 text-[10px] font-black uppercase tracking-widest text-white shadow-md shadow-violet-200">
                                {cart.length} ITEMS
                            </span>
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase tracking-[2px] text-slate-400 px-1">Customer Client</label>
                            <input
                                type="text"
                                placeholder="Walk-in Customer Name"
                                className="input-premium bg-white shadow-inner"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-8 space-y-4">
                        <AnimatePresence mode='popLayout'>
                            {cart.length > 0 ? cart.map((item, idx) => (
                                <motion.div
                                    key={item.cartId}
                                    layout
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 hover:border-violet-100 hover:bg-violet-50/20 transition-all group relative overflow-hidden"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-violet-600 transition-colors">
                                        <Scissors size={18} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-black text-slate-800 tracking-tight">{item.service_name}</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">${parseFloat(item.base_price).toFixed(2)}</p>
                                    </div>
                                    <button
                                        onClick={() => removeFromCart(item.cartId)}
                                        className="text-slate-200 hover:text-red-500 transition-colors p-2"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </motion.div>
                            )) : (
                                <div className="h-full flex flex-col items-center justify-center text-slate-300 opacity-60">
                                    <Sparkles size={48} className="mb-4 text-slate-100" />
                                    <p className="text-xs font-black uppercase tracking-[3px] text-center">Awaiting Selection</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="p-8 bg-slate-50 border-t border-slate-100">
                        <div className="space-y-3 mb-8">
                            <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
                                <span>Subtotal</span>
                                <span>${total.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
                                <span>Tax (0%)</span>
                                <span>$0.00</span>
                            </div>
                            <div className="pt-3 border-t border-slate-200 flex justify-between items-end">
                                <span className="text-xs font-black uppercase tracking-[3px] text-slate-800">Final Total</span>
                                <span className="text-4xl font-black tracking-tighter text-slate-900">${total.toFixed(2)}</span>
                            </div>
                        </div>

                        <button
                            onClick={handleSubmit}
                            disabled={cart.length === 0}
                            className="btn-premium w-full py-5 text-lg font-black tracking-tight group disabled:opacity-50 disabled:grayscale"
                        >
                            <span>{t('pos.process')}</span>
                            <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                        </button>

                    </div>
                </div>


            </div>
        </div>
    );
}
