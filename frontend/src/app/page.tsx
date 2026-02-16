"use client"
import Link from 'next/link';
import { ArrowRight, Lock, ShieldCheck, Zap } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col text-white overflow-hidden relative">

      {/* Background Ambience */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-purple-600/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Navbar Placeholder (Optional, for structure) */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center relative z-10">
        <div className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">FinAI</div>
        <div className="flex gap-4">
          <Link href="/auth/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Sign In</Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center relative z-10 px-4 sm:px-6">
        <div className="text-center max-w-4xl mx-auto space-y-8">

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-800 text-blue-300 text-xs font-medium mb-4 animate-fade-in-up">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Be in control of your future
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Financial Freedom <br />
            <span className="text-blue-500">Powered by AI</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Stop guessing where your money goes. Let our advanced AI analyze your spending,
            detect anomalies, and build a personalized path to wealth.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-8">
            <Link
              href="/auth/register"
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold text-lg transition-all shadow-lg shadow-blue-900/20 flex items-center gap-2 group"
            >
              Get Started for Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="/auth/login"
              className="px-8 py-4 bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 rounded-xl font-semibold text-lg transition-all"
            >
              Sign In
            </Link>
          </div>

          <div className="mt-6">
            <Link href="/auth/forgot-password" className="text-sm text-slate-500 hover:text-blue-400 transition-colors flex items-center justify-center gap-2">
              <Lock size={14} />
              Forgot your password? Reset it here
            </Link>
          </div>
        </div>

        {/* Features Grid (Visual Filler) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mt-20 w-full px-4">
          {[
            { icon: Zap, title: "Instant Analysis", desc: "Real-time insights on every transaction." },
            { icon: ShieldCheck, title: "Bank-Grade Security", desc: "Your financial data is encrypted and safe." },
            { icon: Lock, title: "Privacy First", desc: "We never sell your personal data." }
          ].map((feature, idx) => (
            <div key={idx} className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800 backdrop-blur-sm hover:bg-slate-800/40 transition-colors">
              <feature.icon className="w-8 h-8 text-blue-500 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-slate-400 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="w-full py-8 text-center text-slate-600 text-sm relative z-10">
        &copy; {new Date().getFullYear()} FinAI. All rights reserved.
      </footer>
    </div>
  );
}
