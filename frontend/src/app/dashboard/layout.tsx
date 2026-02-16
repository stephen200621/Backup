"use client"
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Wallet, PiggyBank, Target, Settings, LogOut, User, Menu, X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import { Chatbot } from '@/components/Chatbot';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname();
    const [isCollapsed, setIsCollapsed] = useState(false);

    const [user, setUser] = useState<any>(null);

    React.useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await api.get('/auth/me');
                setUser(response.data);
            } catch (error) {
                console.error("Failed to fetch user for layout", error);
            }
        };
        fetchUser();
    }, []);

    const menuItems = [
        { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Transactions', href: '/dashboard/transactions', icon: Wallet },
        { name: 'Budget', href: '/dashboard/budget', icon: PiggyBank },
        { name: 'Goals', href: '/dashboard/goals', icon: Target },
        { name: 'Settings', href: '/dashboard/settings', icon: Settings },
    ];

    return (
        <div className="flex h-screen text-slate-100 overflow-hidden">
            {/* Sidebar */}
            <aside className={cn(
                "border-r border-slate-800 bg-slate-900/50 backdrop-blur-xl flex flex-col p-4 transition-all duration-300 ease-in-out relative",
                isCollapsed ? "w-20" : "w-64"
            )}>
                {/* Toggle Button Inside Sidebar for Desktop */}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="absolute -right-3 top-20 bg-blue-600 rounded-full p-1 border border-slate-800 shadow-lg z-20 hover:scale-110 transition-transform hidden md:flex"
                >
                    {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>

                <div className={cn("mb-8 flex items-center", isCollapsed ? "justify-center" : "px-2")}>
                    <h1 className={cn(
                        "font-black bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent transition-all",
                        isCollapsed ? "text-xl" : "text-2xl"
                    )}>
                        {isCollapsed ? "F" : "FinAI"}
                    </h1>
                </div>

                <nav className="flex-1 space-y-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all relative group hover:scale-105 active:scale-95",
                                    isActive
                                        ? "bg-blue-600/20 text-blue-400 font-bold"
                                        : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                                )}
                                title={isCollapsed ? item.name : ""}
                            >
                                <Icon size={22} className={cn("shrink-0", isActive && "text-blue-400")} />
                                {!isCollapsed && <span className="text-sm tracking-wide">{item.name}</span>}

                                {/* Tooltip for Collapsed State */}
                                {isCollapsed && (
                                    <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap border border-slate-700">
                                        {item.name}
                                    </div>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-slate-800/50 pt-4 mt-auto">
                    <button className={cn(
                        "flex items-center gap-3 px-3 py-2.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 rounded-xl transition-all group overflow-hidden",
                        isCollapsed ? "justify-center" : ""
                    )}>
                        <LogOut size={22} className="shrink-0" />
                        {!isCollapsed && <span className="text-sm font-medium">Log Out</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto flex flex-col">
                <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-10 w-full">
                    <div className="flex items-center gap-4">
                        {/* Mobile Menu Toggle (Always Header) */}
                        <button
                            className="md:hidden p-2 text-slate-400 hover:text-white"
                            onClick={() => setIsCollapsed(!isCollapsed)}
                        >
                            <Menu size={24} />
                        </button>
                        <h2 className="text-lg font-bold text-white tracking-tight">Dashboard Overview</h2>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link href="/dashboard/settings" className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all flex items-center justify-center text-slate-400 hover:text-white group relative overflow-hidden" title="View Profile">
                            <span className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                            {user?.profile_picture ? (
                                <img src={user.profile_picture} alt="Profile" className="w-full h-full object-cover relative z-10" />
                            ) : (
                                <User size={20} className="relative z-10" />
                            )}
                        </Link>
                    </div>
                </header>
                <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8 w-full">
                    {children}
                </div>
            </main>
            <Chatbot />
        </div>
    );
}
