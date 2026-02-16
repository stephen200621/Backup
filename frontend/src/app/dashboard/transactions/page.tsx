"use client"
import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Trash2, Edit2, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import AddTransactionModal from '@/components/AddTransactionModal';
import { useCurrencyStore, formatCurrency } from '@/lib/currencyStore';

interface Transaction {
    id: number;
    amount: number;
    type: string;
    category: string;
    date: string;
    note: string;
}

export default function TransactionsPage() {
    const currency = useCurrencyStore((state) => state.currency);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchTransactions = async () => {
        try {
            const response = await api.get('/transactions/');
            setTransactions(response.data);
        } catch (error: any) {
            console.error("Failed to fetch transactions", error?.response?.data || error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure?")) return;
        try {
            await api.delete(`/transactions/${id}`);
            fetchTransactions();
        } catch (error: any) {
            console.error("Failed to delete transaction", error);
            alert("Failed to delete transaction");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-white">Transactions</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-white font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-900/20"
                >
                    <Plus size={20} />
                    Add Transaction
                </button>
            </div>

            {/* Transaction Stats Summary */}
            {!loading && transactions.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="bg-slate-900 border border-slate-800 p-4 rounded-xl transition-shadow hover:shadow-lg hover:shadow-emerald-900/20"
                    >
                        <p className="text-slate-500 text-xs font-bold uppercase mb-1">Total Income</p>
                        <p className="text-xl font-bold text-emerald-400">
                            +{formatCurrency(transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0), currency)}
                        </p>
                    </motion.div>
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="bg-slate-900 border border-slate-800 p-4 rounded-xl transition-shadow hover:shadow-lg hover:shadow-rose-900/20"
                    >
                        <p className="text-slate-500 text-xs font-bold uppercase mb-1">Total Expenses</p>
                        <p className="text-xl font-bold text-rose-400">
                            -{formatCurrency(transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0), currency)}
                        </p>
                    </motion.div>
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="bg-slate-900 border border-slate-800 p-4 rounded-xl transition-shadow hover:shadow-lg hover:shadow-blue-900/20"
                    >
                        <p className="text-slate-500 text-xs font-bold uppercase mb-1">Net Flow</p>
                        <p className={`text-xl font-bold ${(transactions.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0)) >= 0 ? 'text-blue-400' : 'text-amber-400'}`}>
                            {formatCurrency(transactions.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0), currency)}
                        </p>
                    </motion.div>
                </div>
            )}

            <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm text-slate-400">
                    <thead className="bg-slate-900 text-slate-200 uppercase font-medium">
                        <tr>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Category</th>
                            <th className="px-6 py-4">Note</th>
                            <th className="px-6 py-4 text-right">Amount</th>
                            <th className="px-6 py-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {loading ? (
                            <tr><td colSpan={5} className="px-6 py-8 text-center">Loading...</td></tr>
                        ) : transactions.length === 0 ? (
                            <tr><td colSpan={5} className="px-6 py-8 text-center">No transactions found</td></tr>
                        ) : (
                            transactions.map((t) => (
                                <tr key={t.id} className="hover:bg-slate-800/50 transition-colors">
                                    <td className="px-6 py-4">{new Date(t.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${t.type === 'income' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                                            {t.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">{t.note || '-'}</td>
                                    <td className={`px-6 py-4 text-right font-medium ${t.type === 'income' ? 'text-emerald-400' : 'text-white'}`}>
                                        {t.type === 'expense' ? '-' : '+'}{formatCurrency(Math.abs(t.amount), currency)}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            onClick={() => handleDelete(t.id)}
                                            className="text-slate-500 hover:text-red-400 transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <AddTransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchTransactions}
            />
        </div>
    );
}
