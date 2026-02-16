"use client";
import { create } from 'zustand';

type Currency = {
    code: string;
    symbol: string;
    rate: number; // Rate relative to USD
};

type CurrencyStore = {
    currency: Currency;
    setCurrency: (currency: Currency) => void;
    availableCurrencies: Currency[];
};

export const useCurrencyStore = create<CurrencyStore>((set) => ({
    currency: { code: 'USD', symbol: '$', rate: 1 },
    availableCurrencies: [
        { code: 'USD', symbol: '$', rate: 1 },
        { code: 'EUR', symbol: '€', rate: 0.92 },
        { code: 'GBP', symbol: '£', rate: 0.79 },
        { code: 'JPY', symbol: '¥', rate: 150.2 },
        { code: 'INR', symbol: '₹', rate: 83.1 },
        { code: 'CAD', symbol: 'C$', rate: 1.35 },
        { code: 'AUD', symbol: 'A$', rate: 1.52 },
    ],
    setCurrency: (currency) => set({ currency }),
}));

export const formatCurrency = (amount: number, currency: Currency) => {
    return `${currency.symbol}${(amount * currency.rate).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
