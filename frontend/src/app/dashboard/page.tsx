"use client"
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { BadgeDollarSign, TrendingUp, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import AddTransactionModal from '@/components/AddTransactionModal';
import api from '@/lib/api';
import { useCurrencyStore, formatCurrency } from '@/lib/currencyStore';

export default function DashboardPage() {
    const currency = useCurrencyStore((state) => state.currency);
    const [isClient, setIsClient] = React.useState(false);
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [transactions, setTransactions] = React.useState<any[]>([]);
    const [score, setScore] = React.useState<{ score: number, grade: string } | null>(null);
    const [loading, setLoading] = React.useState(true);

    const fetchData = async () => {
        try {
            const [transRes, scoreRes] = await Promise.all([
                api.get('/transactions/'),
                api.get('/analytics/financial-score')
            ]);

            setTransactions(transRes.data);
            setScore(scoreRes.data);
        } catch (error: any) {
            console.error("Failed to fetch dashboard data", error);
            if (error.response && error.response.status === 401) {
                localStorage.removeItem('token');
                window.location.href = '/auth/login';
            }
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        setIsClient(true);
        fetchData();
    }, []);

    if (!isClient) return null;

    // Calculate real KPIs
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    const balance = totalIncome - totalExpense;

    // Spending this month
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const monthlySpending = transactions
        .filter(t => {
            const d = new Date(t.date);
            return t.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        })
        .reduce((sum, t) => sum + t.amount, 0);

    // Group for chart
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const chartData = monthNames.map((name, index) => {
        const monthIncome = transactions
            .filter(t => {
                const d = new Date(t.date);
                return t.type === 'income' && d.getMonth() === index && d.getFullYear() === currentYear;
            })
            .reduce((sum, t) => sum + t.amount, 0);
        const monthExpense = transactions
            .filter(t => {
                const d = new Date(t.date);
                return t.type === 'expense' && d.getMonth() === index && d.getFullYear() === currentYear;
            })
            .reduce((sum, t) => sum + t.amount, 0);
        return { name, income: monthIncome, expense: monthExpense };
    }).filter(d => d.income > 0 || d.expense > 0);

    // If no data, show some defaults or subset of months
    const displayData = chartData.length > 0 ? chartData : [
        { name: 'Jan', income: 0, expense: 0 },
        { name: 'Feb', income: 0, expense: 0 },
        { name: 'Mar', income: 0, expense: 0 }
    ];

    return (
        <AnimatePresence>
            <motion.div
                className="space-y-6"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
            >
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-white">Dashboard Overview</h1>
                        <p className="text-slate-400">Welcome back to your financial control center.</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="px-4 py-2 bg-blue-600 rounded-lg text-white font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-900/20"
                        >
                            + Add Transaction
                        </button>
                    </div>
                </header>

                {loading ? (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {[1, 2, 3, 4].map(i => (
                            <Card key={i} className="animate-pulse bg-slate-900 border-slate-800">
                                <CardHeader className="h-24"></CardHeader>
                                <CardContent className="h-16"></CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* KPI Cards */}
                        <motion.div
                            className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
                            variants={{
                                hidden: { opacity: 0 },
                                show: {
                                    opacity: 1,
                                    transition: {
                                        staggerChildren: 0.1
                                    }
                                }
                            }}
                            initial="hidden"
                            animate="show"
                        >
                            <motion.div variants={{ hidden: { y: 20, opacity: 0 }, show: { y: 0, opacity: 1 } }}>
                                <Card className="bg-slate-900/40 backdrop-blur-md border-slate-800 hover:border-emerald-500/50 hover:bg-slate-900/60 transition-all duration-300 transform hover:-translate-y-1">
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium text-slate-200">Total Balance</CardTitle>
                                        <BadgeDollarSign className="h-4 w-4 text-emerald-500" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold text-white">{formatCurrency(balance, currency)}</div>
                                        <p className="text-xs text-slate-400">Net worth across all types</p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                            <motion.div variants={{ hidden: { y: 20, opacity: 0 }, show: { y: 0, opacity: 1 } }}>
                                <Card className="bg-slate-900/40 backdrop-blur-md border-slate-800 hover:border-rose-500/50 hover:bg-slate-900/60 transition-all duration-300 transform hover:-translate-y-1">
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium text-slate-200">Monthly Spending</CardTitle>
                                        <TrendingUp className="h-4 w-4 text-rose-500" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold text-white">{formatCurrency(monthlySpending, currency)}</div>
                                        <p className="text-xs text-slate-400">Total expenses this month</p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                            <motion.div variants={{ hidden: { y: 20, opacity: 0 }, show: { y: 0, opacity: 1 } }}>
                                <Card className="bg-slate-900/40 backdrop-blur-md border-slate-800 hover:border-blue-500/50 hover:bg-slate-900/60 transition-all duration-300 transform hover:-translate-y-1">
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium text-slate-200">Total Income</CardTitle>
                                        <BadgeDollarSign className="h-4 w-4 text-blue-500" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold text-white">{formatCurrency(totalIncome, currency)}</div>
                                        <p className="text-xs text-slate-400">All-time earnings recorded</p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                            <motion.div variants={{ hidden: { y: 20, opacity: 0 }, show: { y: 0, opacity: 1 } }}>
                                <Card className="bg-slate-900/40 backdrop-blur-md border-slate-800 hover:border-purple-500/50 hover:bg-slate-900/60 transition-all duration-300 transform hover:-translate-y-1">
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium text-slate-200">AI Health Score</CardTitle>
                                        <div className="h-4 w-4 text-blue-500 font-bold text-xs border rounded-full flex items-center justify-center p-2 border-blue-500 animate-pulse">
                                            AI
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold text-blue-400">
                                            {score ? `${score.score}/100` : '85/100'}
                                        </div>
                                        <p className="text-xs text-slate-400">
                                            Grade: {score?.grade || 'A'} • Based on patterns
                                        </p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        </motion.div>

                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                            {/* Left: Cash Flow Chart */}
                            <motion.div
                                className="col-span-4 bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-xl p-6 hover:bg-slate-900/60 transition-all duration-300"
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8 }}
                                whileHover={{ scale: 1.01 }}
                            >
                                <h3 className="text-lg font-semibold text-white mb-4">Cash Flow Overview</h3>
                                <div className="h-[350px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={displayData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                                            <XAxis dataKey="name" stroke="#94a3b8" />
                                            <YAxis stroke="#94a3b8" />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid #334155', borderRadius: '12px', backdropFilter: 'blur(4px)' }}
                                                itemStyle={{ color: '#e2e8f0' }}
                                                cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                                            />
                                            <Bar dataKey="income" fill="url(#colorIncome)" radius={[4, 4, 0, 0]} animationDuration={1500} animationBegin={200} />
                                            <Bar dataKey="expense" fill="url(#colorExpense)" radius={[4, 4, 0, 0]} animationDuration={1500} animationBegin={200} />
                                            <defs>
                                                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.3} />
                                                </linearGradient>
                                                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.3} />
                                                </linearGradient>
                                            </defs>

                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </motion.div>

                            {/* Right: Insights */}
                            <div className="col-span-3 space-y-6">
                                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                                    <h3 className="text-lg font-semibold text-white mb-4">Financial Insight</h3>
                                    <div className="space-y-4">
                                        <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-xl">
                                            <p className="text-[10px] text-blue-400 font-bold uppercase tracking-wider mb-2">Savings Rate</p>
                                            <div className="flex items-end justify-between mb-2">
                                                <p className="text-2xl text-white font-bold">
                                                    {totalIncome > 0 ? Math.max(0, ((balance / totalIncome) * 100)).toFixed(1) : 0}%
                                                </p>
                                                <span className="text-xs text-slate-500 mb-1">vs income</span>
                                            </div>
                                            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                                                <div
                                                    className="bg-blue-500 h-full transition-all duration-1000 ease-out"
                                                    style={{ width: `${Math.max(0, Math.min(100, (totalIncome > 0 ? (balance / totalIncome) * 100 : 0)))}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                        <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
                                            <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mb-2">Account Health</p>
                                            <p className="text-sm text-slate-300 leading-relaxed">
                                                {balance > 0
                                                    ? "Excellent. You're generating positive cash flow this period."
                                                    : "Alert: Your net flow is currently negative. Consider reviewing your discretionary spending."}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Recent Activity */}
                                <motion.div
                                    className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 overflow-hidden"
                                    initial={{ opacity: 0, x: 50 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.8, delay: 0.2 }}
                                    whileHover={{ scale: 1.02 }}
                                >
                                    <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
                                    <div className="space-y-3">
                                        {transactions.slice(0, 3).map((t) => (
                                            <div key={t.id} className="flex items-center justify-between p-2 hover:bg-slate-800/30 rounded-lg transition-colors">
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium text-white truncate">{t.category}</p>
                                                    <p className="text-[10px] text-slate-500">{new Date(t.date).toLocaleDateString()}</p>
                                                </div>
                                                <p className={`text-sm font-bold shrink-0 ${t.type === 'income' ? 'text-emerald-400' : 'text-slate-200'}`}>
                                                    {t.type === 'income' ? '+' : '-'}{formatCurrency(Math.abs(t.amount), currency)}
                                                </p>
                                            </div>
                                        ))}
                                        {transactions.length === 0 && (
                                            <p className="text-xs text-slate-500 italic py-4 text-center">No recent transactions.</p>
                                        )}
                                        <button
                                            onClick={() => window.location.href = '/dashboard/transactions'}
                                            className="w-full py-2 mt-2 text-xs text-slate-500 hover:text-white border border-slate-800 border-dashed rounded-lg transition-colors"
                                        >
                                            View All Transactions
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                )}

                <AddTransactionModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={() => {
                        fetchData();
                        setIsModalOpen(false);
                    }}
                />
            </motion.div>
        </AnimatePresence >
    );
}
