"use client"
import React, { useState } from 'react';
import api from '@/lib/api';
import { X } from 'lucide-react';
import { useCurrencyStore } from '@/lib/currencyStore';

interface AddTransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function AddTransactionModal({ isOpen, onClose, onSuccess }: AddTransactionModalProps) {
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('expense');
    const [category, setCategory] = useState('');
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const currency = useCurrencyStore.getState().currency;
            const amountInBaseCurrency = parseFloat(amount) / currency.rate;

            await api.post('/transactions/', {
                amount: amountInBaseCurrency,
                type,
                category,
                note,
                date: new Date().toISOString()
            });
            setAmount('');
            setCategory('');
            setNote('');
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error("Failed to add transaction", error?.response?.data || error.message);
            alert("Failed to add transaction: " + (error?.response?.data?.detail || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 w-full max-w-md shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                    <X size={24} />
                </button>

                <h2 className="text-2xl font-bold text-white mb-6">Add Transaction</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-slate-400 mb-1">Type</label>
                        <div className="flex gap-4">
                            <button
                                type="button"
                                onClick={() => setType('expense')}
                                className={`flex-1 py-2 rounded-lg font-medium transition-colors ${type === 'expense' ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                            >
                                Expense
                            </button>
                            <button
                                type="button"
                                onClick={() => setType('income')}
                                className={`flex-1 py-2 rounded-lg font-medium transition-colors ${type === 'income' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                            >
                                Income
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-slate-400 mb-1">Amount ({useCurrencyStore.getState().currency.code})</label>
                        <div className="relative">
                            <span className="absolute left-3 top-2 text-slate-400">
                                {useCurrencyStore.getState().currency.symbol}
                            </span>
                            <input
                                type="number"
                                step="0.01"
                                required
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-4 py-2 text-white focus:outline-none focus:border-blue-500"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-slate-400 mb-1">Category</label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. Food, Rent, Salary"
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-slate-400 mb-1">Note (Optional)</label>
                        <textarea
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                        />
                    </div>

                    <button
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : 'Save Transaction'}
                    </button>
                </form>
            </div>
        </div>
    );
}
