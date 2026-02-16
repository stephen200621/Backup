"use client"
import React from 'react';
import { useRouter } from 'next/navigation';
import { User, LogOut, Camera, Lock } from 'lucide-react';
import api from '@/lib/api';
import { useState, useEffect } from 'react';
import { useCurrencyStore } from '@/lib/currencyStore';

export default function SettingsPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [uploading, setUploading] = useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const currency = useCurrencyStore((state) => state.currency);
    const availableCurrencies = useCurrencyStore((state) => state.availableCurrencies);
    const setCurrency = useCurrencyStore((state) => state.setCurrency);

    const fetchProfile = async () => { /* ... existing logic ... */ };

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
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        router.push('/auth/login');
    };

    const handleProfilePictureClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            const response = await api.post('/auth/update-profile-picture', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            setUser({ ...user, profile_picture: response.data.profile_picture });
            alert("Profile picture updated successfully!");
        } catch (error: any) {
            console.error("Failed to upload profile picture", error);
            alert(error.response?.data?.detail || "Failed to upload image.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-white">Settings</h1>

            {/* Profile Section */}
            {loading ? (
                /* ... skeleton ... */
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 mb-6 text-center animate-pulse">
                    <div className="h-24 w-24 bg-slate-800 rounded-full mx-auto mb-4"></div>
                    <div className="h-6 w-48 bg-slate-800 rounded mx-auto mb-2"></div>
                    <div className="h-4 w-32 bg-slate-800 rounded mx-auto"></div>
                </div>
            ) : error ? (
                <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6">
                    {error}
                </div>
            ) : user && (
                <>
                    {/* Public Profile Card */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 mb-6 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-20"></div>

                        <div className="relative flex flex-col md:flex-row items-center gap-8">
                            <div className="relative group">
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                                <div className="w-24 h-24 rounded-full bg-slate-800 border-4 border-slate-900 flex items-center justify-center text-4xl font-bold text-white shadow-xl overflow-hidden">
                                    {user.profile_picture ? (
                                        <img src={user.profile_picture} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        user.name ? user.name.charAt(0).toUpperCase() : <User size={40} />
                                    )}
                                </div>
                                <button
                                    onClick={handleProfilePictureClick}
                                    disabled={uploading}
                                    className="absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-500 transition-colors disabled:bg-slate-700"
                                    title="Change Profile Picture"
                                >
                                    <Camera size={16} className={uploading ? "animate-spin" : ""} />
                                </button>
                            </div>

                            <div className="text-center md:text-left flex-1">
                                <h2 className="text-3xl font-bold text-white mb-2">{user.name || 'User'}</h2>
                                <p className="text-slate-400 mb-4">{user.email}</p>
                                <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                                    <span className="px-3 py-1 bg-slate-800 text-slate-300 rounded-full text-xs font-medium border border-slate-700">
                                        Member since {user.created_at ? new Date(user.created_at).toLocaleDateString() : new Date().toLocaleDateString()}
                                    </span>
                                    <span className="px-3 py-1 bg-blue-900/30 text-blue-300 rounded-full text-xs font-medium border border-blue-800/50 capitalize">
                                        {user.role || 'User'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Account Details & Security */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                                <User size={18} className="text-blue-400" />
                                Personal Information
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={user.name || ''}
                                        readOnly
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 cursor-not-allowed"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Email Address</label>
                                    <input
                                        type="email"
                                        value={user.email}
                                        readOnly
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 cursor-not-allowed"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Currency Settings */}
                            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                                    <span className="text-emerald-400 font-bold">$</span>
                                    Preferences
                                </h3>
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 uppercase mb-2">Display Currency</label>
                                    <select
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={currency.code}
                                        onChange={(e) => {
                                            const selected = availableCurrencies.find(c => c.code === e.target.value);
                                            if (selected) setCurrency(selected);
                                        }}
                                    >
                                        {availableCurrencies.map((c) => (
                                            <option key={c.code} value={c.code}>
                                                {c.code} ({c.symbol})
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-xs text-slate-500 mt-2">
                                        This will update currency symbols and convert values across the dashboard.
                                    </p>
                                </div>
                            </div>

                            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                                    <Lock size={18} className="text-emerald-400" />
                                    Security
                                </h3>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-white font-medium">Password</p>
                                            <p className="text-sm text-slate-500">Last changed recently</p>
                                        </div>
                                        <button className="px-4 py-2 bg-slate-800 text-white text-sm font-medium rounded-lg hover:bg-slate-700 transition-colors border border-slate-700">
                                            Reset Password
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                <h2 className="text-xl font-semibold text-white mb-4">Account</h2>
                <div className="flex items-center justify-between py-4 border-b border-slate-800">
                    <div>
                        <p className="text-slate-300 font-medium">Log Out</p>
                        <p className="text-sm text-slate-500">Sign out of your account on this device</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600/10 text-red-400 hover:bg-red-600/20 rounded-lg transition-colors border border-red-600/20"
                    >
                        <LogOut size={18} />
                        Log Out
                    </button>
                </div>
            </div>

            {/* About Section */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                    <h1 className="text-8xl font-black">AI</h1>
                </div>
                <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    About FinAI
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl">
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Version</p>
                        <p className="text-white font-medium">v1.1.2-stable</p>
                    </div>
                    <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl">
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Last Update</p>
                        <p className="text-white font-medium">Feb 13, 2026</p>
                    </div>
                    <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl">
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Developer</p>
                        <p className="text-blue-400 font-bold">Asha</p>
                    </div>
                </div>
                <div className="mt-8 flex justify-center">
                    <p className="text-xs text-slate-600 font-medium">
                        Crafted with ❤️ by <span className="text-slate-400">Asha</span> for smarter financial control.
                    </p>
                </div>
            </div>
        </div>
    );
}
