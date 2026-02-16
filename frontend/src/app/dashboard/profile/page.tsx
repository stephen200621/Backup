"use client"
import React from 'react';
import { useRouter } from 'next/navigation';
import { User, LogOut, Camera, Lock, ArrowLeft } from 'lucide-react';
import api from '@/lib/api';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get('/auth/me');
                setUser(response.data);
            } catch (error: any) {
                console.error("Failed to fetch profile", error?.response?.data || error.message);
                setError("Failed to load profile information.");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        router.push('/auth/login');
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 mb-4">
                <Link href="/dashboard" className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <ArrowLeft size={20} />
                </Link>
                <h1 className="text-3xl font-bold text-white">Your Profile</h1>
            </div>

            {loading ? (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 mb-6 text-center animate-pulse">
                    <div className="h-24 w-24 bg-slate-800 rounded-full mx-auto mb-4"></div>
                    <div className="h-6 w-48 bg-slate-800 rounded mx-auto mb-2"></div>
                </div>
            ) : error ? (
                <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6">
                    {error}
                </div>
            ) : user && (
                <div className="max-w-3xl mx-auto">
                    {/* Header Card */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 mb-6 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-20"></div>

                        <div className="relative flex flex-col items-center pt-8">
                            <div className="w-32 h-32 rounded-full bg-slate-800 border-4 border-slate-900 flex items-center justify-center text-5xl font-bold text-white shadow-xl mb-6 relative group">
                                {user.name ? user.name.charAt(0).toUpperCase() : <User size={48} />}
                                <button className="absolute bottom-2 right-2 p-2 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-500 transition-colors opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                                    <Camera size={16} />
                                </button>
                            </div>

                            <h2 className="text-4xl font-bold text-white mb-2 text-center">{user.name || 'User'}</h2>
                            <p className="text-slate-400 mb-6 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                {user.email}
                            </p>

                            <div className="flex gap-4">
                                <div className="px-4 py-2 bg-slate-800/50 rounded-lg border border-slate-700 text-center">
                                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Member Since</p>
                                    <p className="text-slate-200 font-medium font-mono">
                                        {user.created_at ? new Date(user.created_at).toLocaleDateString() : new Date().toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="px-4 py-2 bg-slate-800/50 rounded-lg border border-slate-700 text-center">
                                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Account Type</p>
                                    <p className="text-blue-300 font-medium capitalize">{user.role || 'Basic'}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:bg-slate-800/50 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-blue-500/10 text-blue-400 rounded-lg">
                                    <Lock size={20} />
                                </div>
                                <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">Secure</span>
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-1">Security</h3>
                            <button className="text-sm text-blue-400 hover:text-blue-300 transition-colors font-medium">Reset Password &rarr;</button>
                        </div>

                        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:bg-slate-800/50 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-red-500/10 text-red-400 rounded-lg">
                                    <LogOut size={20} />
                                </div>
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-1">Log Out</h3>
                            <button
                                onClick={handleLogout}
                                className="text-sm text-red-400 hover:text-red-300 transition-colors font-medium"
                            >
                                Sign out now &rarr;
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
