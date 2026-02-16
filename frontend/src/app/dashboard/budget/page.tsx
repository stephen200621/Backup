"use client"
import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Plus, Brain, Sparkles, TrendingDown, Target, CheckCircle2, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useCurrencyStore, formatCurrency } from '@/lib/currencyStore';

interface Budget {
    id: number;
    category: string;
    monthly_limit: number;
    month?: string;
}

interface AISuggestion {
    category: string;
    suggested_limit: number;
    reason: string;
}

interface Transaction {
    category: string;
    amount: number;
    type: string;
    date: string;
}

export default function BudgetPage() {
    const currency = useCurrencyStore((state) => state.currency);
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newBudget, setNewBudget] = useState({ category: '', monthly_limit: '' });

    const fetchData = async () => {
        try {
            const [budRes, sugRes, transRes] = await Promise.all([
                api.get('/budgets/'),
                api.get('/budgets/ai-suggestions'),
                api.get('/transactions/')
            ]);

            setBudgets(budRes.data);
            setSuggestions(sugRes.data);
            setTransactions(transRes.data);
        } catch (error: any) {
            console.error("Failed to fetch budget data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAddBudget = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/budgets/', {
                category: newBudget.category,
                monthly_limit: parseFloat(newBudget.monthly_limit) / useCurrencyStore.getState().currency.rate
            });
            setShowAddModal(false);
            setNewBudget({ category: '', monthly_limit: '' });
            fetchData();
        } catch (error) {
            alert("Failed to save budget");
        }
    };

    const applySuggestion = async (sug: AISuggestion) => {
        try {
            await api.post('/budgets/', {
                category: sug.category,
                monthly_limit: sug.suggested_limit
            });
            fetchData();
        } catch (error) {
            alert("Failed to apply suggestion");
        }
    };

    const deleteBudget = async (id: number) => {
        if (!confirm("Remove this budget limit?")) return;
        try {
            await api.delete(`/budgets/${id}`);
            fetchData();
        } catch (error) {
            alert("Failed to delete budget");
        }
    };

    // Calculate current spending per category
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const spendingMap = transactions
        .filter(t => {
            const d = new Date(t.date);
            return t.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        })
        .reduce((acc: any, t) => {
            acc[t.category] = (acc[t.category] || 0) + t.amount;
            return acc;
        }, {});

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">AI Budget Planner</h1>
                    <p className="text-slate-400">Smart limits based on your spending habits.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-white font-medium hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/40"
                >
                    <Plus size={20} />
                    New Budget
                </button>
            </header>

            {/* AI Suggestion Banner */}
            {suggestions.length > 0 && (
                <div className="relative overflow-hidden bg-indigo-600/10 border border-indigo-500/30 rounded-2xl p-6">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Brain size={120} />
                    </div>
                    <div className="relative flex flex-col md:flex-row items-center gap-6">
                        <div className="bg-indigo-600 p-3 rounded-xl shadow-lg shadow-indigo-500/50">
                            <Sparkles className="text-white" size={24} />
                        </div>
                        <div className="flex-1">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                AI Smart Recommendations
                                <span className="text-[10px] bg-indigo-500/30 text-indigo-300 px-2 py-0.5 rounded-full uppercase tracking-wider">Beta</span>
                            </h2>
                            <p className="text-indigo-200/80 text-sm mt-1">Our models analyzed your history and suggest these optimized limits for you.</p>
                        </div>
                    </div>

                    <div className="grid gap-3 mt-6 md:grid-cols-2 lg:grid-cols-3">
                        {suggestions.slice(0, 3).map((sug, i) => (
                            <div key={i} className="bg-slate-900/80 border border-indigo-500/20 rounded-xl p-4 hover:border-indigo-500/50 transition-all group">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">{sug.category}</span>
                                    <span className="text-white font-bold">{formatCurrency(sug.suggested_limit, currency)}</span>
                                </div>
                                <p className="text-[11px] text-slate-400 line-clamp-1 mb-3">{sug.reason}</p>
                                <button
                                    onClick={() => applySuggestion(sug)}
                                    className="w-full py-2 text-xs font-bold text-white bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/30 rounded-lg transition-all"
                                >
                                    Accept Limit
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {loading ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map(i => (
                        <Card key={i} className="bg-slate-900 border-slate-800 animate-pulse h-[160px]" />
                    ))}
                </div>
            ) : budgets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-slate-900/30 border border-dashed border-slate-800 rounded-3xl">
                    <div className="bg-slate-900 p-4 rounded-full mb-4">
                        <Target className="text-slate-600" size={40} />
                    </div>
                    <h3 className="text-xl font-semibold text-white">No active budgets</h3>
                    <p className="text-slate-500 max-w-sm text-center mt-2">
                        Setting budgets helps you save more. Use the AI suggestions above or add your own to start tracking.
                    </p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {budgets.map((b) => {
                        const spent = spendingMap[b.category] || 0;
                        const percent = Math.min(100, (spent / b.monthly_limit) * 100);
                        const isOver = spent > b.monthly_limit;

                        return (
                            <motion.div
                                key={b.id}
                                whileHover={{ scale: 1.02 }}
                                layout
                            >
                                <Card className="bg-slate-900 border-slate-800 group hover:border-slate-700 transition-all overflow-hidden h-full">
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardTitle className="text-sm font-bold text-slate-300 uppercase tracking-wider">{b.category}</CardTitle>
                                        <button
                                            onClick={() => deleteBudget(b.id)}
                                            className="text-slate-600 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-end justify-between mb-4">
                                            <div>
                                                <p className="text-2xl font-bold text-white">{formatCurrency(spent, currency)}</p>
                                                <p className="text-xs text-slate-500">of {formatCurrency(b.monthly_limit, currency)} limit</p>
                                            </div>
                                            <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${isOver ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                                                {isOver ? formatCurrency((spent - b.monthly_limit), currency) + ' Over' : formatCurrency((b.monthly_limit - spent), currency) + ' Left'}
                                            </div>
                                        </div>

                                        <div className="w-full bg-slate-800 rounded-full h-2 mb-1 overflow-hidden">
                                            <motion.div
                                                className={`h-full ${isOver ? 'bg-rose-500' : percent > 80 ? 'bg-amber-500' : 'bg-blue-500'}`}
                                                initial={{ width: 0 }}
                                                animate={{ width: `${percent}%` }}
                                                transition={{ duration: 1, ease: "easeOut" }}
                                            />
                                        </div>
                                        <p className="text-[10px] text-right text-slate-500">{percent.toFixed(0)}% Utilized</p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="bg-slate-900 p-6 border-b border-slate-800">
                            <h2 className="text-xl font-bold text-white">Setup Category Budget</h2>
                            <p className="text-slate-400 text-sm">Control your monthly spending per category.</p>
                        </div>
                        <form onSubmit={handleAddBudget} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Category</label>
                                <select
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={newBudget.category}
                                    onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                                    required
                                >
                                    <option value="">Select a category</option>
                                    <option value="Food">Food</option>
                                    <option value="Rent">Rent</option>
                                    <option value="Shopping">Shopping</option>
                                    <option value="Transport">Transport</option>
                                    <option value="Entertainment">Entertainment</option>
                                    <option value="Utilities">Utilities</option>
                                    <option value="Health">Health</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Monthly Limit ({currency.code})</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2 text-slate-400">
                                        {currency.symbol}
                                    </span>
                                    <input
                                        type="number"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="e.g. 500"
                                        value={newBudget.monthly_limit}
                                        onChange={(e) => setNewBudget({ ...newBudget, monthly_limit: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 px-4 py-2 rounded-lg text-slate-300 font-medium hover:bg-slate-800 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-blue-600 rounded-lg text-white font-medium hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/40"
                                >
                                    Save Budget
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
