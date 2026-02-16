"use client"
import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Plus, Target, TrendingUp, Calendar, Trash2, PiggyBank, CheckCircle2, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useCurrencyStore, formatCurrency } from '@/lib/currencyStore';

interface Goal {
    id: number;
    goal_name: string;
    target_amount: number;
    saved_amount: number;
    deadline?: string;
    created_at: string;
}

export default function GoalsPage() {
    const currency = useCurrencyStore((state) => state.currency);
    const [goals, setGoals] = useState<Goal[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newGoal, setNewGoal] = useState({ goal_name: '', target_amount: '', deadline: '' });
    const [updateGoalId, setUpdateGoalId] = useState<number | null>(null);
    const [additionalSavings, setAdditionalSavings] = useState('');

    const fetchData = async () => {
        try {
            const response = await api.get('/goals/');
            setGoals(response.data);
        } catch (error: any) {
            console.error("Failed to fetch goals", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAddGoal = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/goals/', {
                goal_name: newGoal.goal_name,
                target_amount: parseFloat(newGoal.target_amount) / useCurrencyStore.getState().currency.rate,
                deadline: newGoal.deadline ? new Date(newGoal.deadline).toISOString() : null
            });
            setShowAddModal(false);
            setNewGoal({ goal_name: '', target_amount: '', deadline: '' });
            fetchData();
        } catch (error) {
            alert("Failed to save goal");
        }
    };

    const handleUpdateProgress = async (goal: Goal) => {
        try {
            const addedAmount = parseFloat(additionalSavings) / useCurrencyStore.getState().currency.rate;
            const newTotal = goal.saved_amount + addedAmount;
            await api.patch(`/goals/${goal.id}?saved_amount=${newTotal}`, {});
            setUpdateGoalId(null);
            setAdditionalSavings('');
            fetchData();
        } catch (error) {
            alert("Failed to update progress");
        }
    };

    const deleteGoal = async (id: number) => {
        if (!confirm("Are you sure you want to delete this goal?")) return;
        try {
            await api.delete(`/goals/${id}`);
            fetchData();
        } catch (error) {
            alert("Failed to delete goal");
        }
    };

    const totalTarget = goals.reduce((sum, g) => sum + g.target_amount, 0);
    const totalSaved = goals.reduce((sum, g) => sum + g.saved_amount, 0);
    const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-extrabold text-white tracking-tight">Financial Goals</h1>
                    <p className="text-slate-400 mt-2">Dream big, save systematically, achieve effortlessly.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 rounded-xl text-white font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-900/40 hover:scale-105 active:scale-95"
                >
                    <Plus size={20} />
                    Create New Goal
                </button>
            </header>

            {/* Overall Stats Card */}
            {!loading && goals.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl flex flex-col justify-between min-h-[220px]">
                        <div className="absolute top-0 right-0 p-8 opacity-20">
                            <TrendingUp size={140} strokeWidth={1} />
                        </div>
                        <div className="relative">
                            <p className="text-indigo-100/80 font-bold uppercase tracking-widest text-xs mb-2">Total Progress</p>
                            <h2 className="text-4xl font-black">{formatCurrency(totalSaved, currency)} <span className="text-indigo-200 text-lg font-medium">/ {formatCurrency(totalTarget, currency)}</span></h2>
                        </div>
                        <div className="relative w-full">
                            <div className="flex justify-between items-end mb-2">
                                <span className="text-sm font-bold">{overallProgress.toFixed(1)}% Achieved</span>
                                <span className="text-xs text-indigo-100/60">{goals.length} Active Goals</span>
                            </div>
                            <div className="w-full bg-black/20 rounded-full h-3 backdrop-blur-sm overflow-hidden border border-white/10 p-0.5">
                                <div
                                    className="bg-white h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                                    style={{ width: `${overallProgress}%` }}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between shadow-xl">
                        <div>
                            <PiggyBank className="text-indigo-500 mb-4" size={32} />
                            <h3 className="text-lg font-bold text-white">Savings Strategy</h3>
                            <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                                {overallProgress > 50
                                    ? "Great momentum! You're more than halfway to your collective dreams."
                                    : "Every small contribution counts. Keep consistently adding to your buckets."}
                            </p>
                        </div>
                        <button
                            onClick={() => window.location.href = '/dashboard/budget'}
                            className="mt-6 text-indigo-400 font-bold text-sm flex items-center gap-1 hover:text-indigo-300 transition-colors"
                        >
                            Review Budgets <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-slate-900/50 border border-slate-800 rounded-3xl h-[280px] animate-pulse" />
                    ))}
                </div>
            ) : goals.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 bg-slate-900/20 border-2 border-dashed border-slate-800 rounded-[40px] text-center">
                    <div className="bg-slate-900 p-6 rounded-full border border-slate-800 mb-6 shadow-inner">
                        <Target className="text-slate-600" size={56} />
                    </div>
                    <h3 className="text-2xl font-bold text-white">What are you saving for?</h3>
                    <p className="text-slate-500 max-w-sm mt-3 leading-relaxed">
                        Whether it's a new car, a dream vacation, or an emergency fund, track your progress right here.
                    </p>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="mt-8 px-8 py-3 bg-slate-800 text-white font-bold rounded-2xl hover:bg-slate-700 transition-all border border-slate-700"
                    >
                        Define Your First Goal
                    </button>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {goals.map((goal) => {
                        const percent = Math.min(100, (goal.saved_amount / goal.target_amount) * 100);
                        const isCompleted = percent >= 100;
                        const remaining = goal.target_amount - goal.saved_amount;

                        return (
                            <motion.div
                                key={goal.id}
                                whileHover={{ scale: 1.02 }}
                                layout
                            >
                                <Card className="bg-slate-900 border-slate-800 rounded-3xl overflow-hidden group hover:border-indigo-500/50 transition-all shadow-xl hover:shadow-indigo-500/5 flex flex-col h-full">
                                    <CardHeader className="pb-4">
                                        <div className="flex justify-between items-start">
                                            <div className="bg-indigo-500/10 p-2.5 rounded-xl border border-indigo-500/20 group-hover:scale-110 transition-transform">
                                                <Target className="text-indigo-400" size={20} />
                                            </div>
                                            <div className="flex gap-2">
                                                {isCompleted && <CheckCircle2 className="text-emerald-500" size={20} />}
                                                <button
                                                    onClick={() => deleteGoal(goal.id)}
                                                    className="text-slate-600 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100 p-1"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                        <CardTitle className="text-xl font-bold text-white mt-4">{goal.goal_name}</CardTitle>
                                        {goal.deadline && (
                                            <CardDescription className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                                                <Calendar size={12} /> Target: {new Date(goal.deadline).toLocaleDateString()}
                                            </CardDescription>
                                        )}
                                    </CardHeader>
                                    <CardContent className="space-y-6 flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-end mb-2">
                                                <p className="text-2xl font-black text-white">{formatCurrency(goal.saved_amount, currency)}</p>
                                                <p className="text-xs font-bold text-slate-500">Goal: {formatCurrency(goal.target_amount, currency)}</p>
                                            </div>
                                            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                                                <motion.div
                                                    className={`h-full rounded-full transition-all duration-1000 ease-out ${isCompleted ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-indigo-500'}`}
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${percent}%` }}
                                                    transition={{ duration: 1 }}
                                                />
                                            </div>
                                            <div className="flex justify-between mt-2">
                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{percent.toFixed(0)}% Done</span>
                                                {!isCompleted && <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-tighter">{formatCurrency(remaining, currency)} more to go</span>}
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-slate-800">
                                            {updateGoalId === goal.id ? (
                                                <div className="flex gap-2 animate-in zoom-in-95 duration-200">
                                                    <div className="flex-1 relative">
                                                        <span className="absolute left-3 top-1.5 text-slate-400 text-xs">
                                                            {currency.symbol}
                                                        </span>
                                                        <input
                                                            autoFocus
                                                            type="number"
                                                            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-6 pr-3 py-1.5 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                                            placeholder="Add..."
                                                            value={additionalSavings}
                                                            onChange={(e) => setAdditionalSavings(e.target.value)}
                                                        />
                                                    </div>
                                                    <button
                                                        onClick={() => handleUpdateProgress(goal)}
                                                        className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 transition-colors"
                                                    >
                                                        Add
                                                    </button>
                                                    <button
                                                        onClick={() => setUpdateGoalId(null)}
                                                        className="px-3 py-1.5 bg-slate-800 text-slate-400 text-xs font-bold rounded-xl hover:bg-slate-700"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => setUpdateGoalId(goal.id)}
                                                    className="w-full py-2.5 rounded-2xl text-xs font-black text-slate-300 bg-slate-800/50 hover:bg-indigo-600 hover:text-white border border-slate-700/50 transition-all uppercase tracking-widest"
                                                >
                                                    Update Progress
                                                </button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-[32px] w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300 shadow-2xl">
                        <div className="bg-slate-900 p-8 border-b border-slate-800">
                            <h2 className="text-2xl font-black text-white">Create a New Goal</h2>
                            <p className="text-slate-400 text-sm mt-1">What's the next big thing on your list?</p>
                        </div>
                        <form onSubmit={handleAddGoal} className="p-8 space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Goal Identifier</label>
                                <input
                                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    placeholder="e.g. New Macbook Pro, Trip to Tokyo"
                                    value={newGoal.goal_name}
                                    onChange={(e) => setNewGoal({ ...newGoal, goal_name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Target ({currency.code})</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-3 text-slate-400">
                                            {currency.symbol}
                                        </span>
                                        <input
                                            type="number"
                                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-8 pr-5 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                            placeholder="0.00"
                                            value={newGoal.target_amount}
                                            onChange={(e) => setNewGoal({ ...newGoal, target_amount: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Deadline</label>
                                    <input
                                        type="date"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                        value={newGoal.deadline}
                                        onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 px-6 py-3 rounded-2xl text-slate-400 font-bold hover:bg-slate-800 transition-colors"
                                >
                                    Discard
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-indigo-600 rounded-2xl text-white font-black hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-900/40"
                                >
                                    Confirm Goal
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
