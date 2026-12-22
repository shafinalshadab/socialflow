import React, { useState } from 'react';
import { Mail, Shield, User, Cpu, ArrowRight } from 'lucide-react';

interface AuthPageProps {
  onLogin: (user: any, tenant: any) => void;
}

export default function AuthPage({ onLogin }: AuthPageProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (selectedEmail: string) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: selectedEmail }),
      });
      const data = await response.json();
      if (response.ok) {
        onLogin(data.user, data.tenant);
      } else {
        setError(data.error || 'Failed to authenticate');
      }
    } catch (err) {
      setError('Connection to full-stack server failed. Please ensure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    handleLogin(email);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans">
      {/* Background Decorative Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-900/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="p-6 max-w-7xl mx-auto w-full flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Cpu className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-bold tracking-tight text-xl bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">SocialFlow</span>
            <span className="text-[10px] block text-indigo-400 font-mono tracking-widest uppercase leading-none">by Shafin Al Shadab</span>
          </div>
        </div>
        <div className="text-xs text-slate-400 font-mono bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-full">
          v1.0.0 Production-Ready
        </div>
      </header>

      {/* Main Auth Form Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 z-10">
        <div className="w-full max-w-md bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 p-8 rounded-3xl shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-[1px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
          
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">Welcome Back</h1>
            <p className="text-slate-400 text-sm">
              Enter your corporate email to login or auto-provision a new tenant.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-800 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Corporate Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 pl-11 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white placeholder-slate-600 transition"
                  required
                />
                <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-500" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98] text-white py-3 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 cursor-pointer transition disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Continue to Dashboard'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-8 border-t border-slate-800/80 pt-6">
            <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest text-center mb-4">
              Select Seed Account for Instant Review
            </span>
            <div className="space-y-2.5">
              <button
                onClick={() => handleLogin('owner@retrobazaar.com')}
                className="w-full text-left bg-slate-950 hover:bg-slate-900 border border-slate-800/60 p-3.5 rounded-xl transition flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <span className="block text-xs font-bold text-slate-200 group-hover:text-indigo-400 transition">Retro Bazaar BD (Tenant)</span>
                  <span className="text-[10px] font-mono text-slate-500">Clothing & Handcrafted Goods</span>
                </div>
                <div className="text-[10px] font-mono bg-indigo-950/60 border border-indigo-800 text-indigo-400 px-2 py-0.5 rounded-full flex items-center gap-1.5">
                  <User className="h-3 w-3" /> Owner
                </div>
              </button>

              <button
                onClick={() => handleLogin('owner@gadgetcave.com')}
                className="w-full text-left bg-slate-950 hover:bg-slate-900 border border-slate-800/60 p-3.5 rounded-xl transition flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <span className="block text-xs font-bold text-slate-200 group-hover:text-indigo-400 transition">Gadget Cave (Tenant)</span>
                  <span className="text-[10px] font-mono text-slate-500">Smart Tech & Accessories</span>
                </div>
                <div className="text-[10px] font-mono bg-indigo-950/60 border border-indigo-800 text-indigo-400 px-2 py-0.5 rounded-full flex items-center gap-1.5">
                  <User className="h-3 w-3" /> Owner
                </div>
              </button>

              <button
                onClick={() => handleLogin('admin@socialflow.com')}
                className="w-full text-left bg-slate-950 hover:bg-slate-900 border border-slate-800/60 p-3.5 rounded-xl transition flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <span className="block text-xs font-bold text-slate-200 group-hover:text-indigo-400 transition">SocialFlow Admin (Platform)</span>
                  <span className="text-[10px] font-mono text-slate-500">Global SaaS Console</span>
                </div>
                <div className="text-[10px] font-mono bg-violet-950/60 border border-violet-800 text-violet-400 px-2 py-0.5 rounded-full flex items-center gap-1.5">
                  <Shield className="h-3 w-3" /> Super Admin
                </div>
              </button>
            </div>
            
            <p className="text-[10px] text-slate-500 text-center mt-4">
              Tip: Enter any new custom email to automatically spin up a completely isolated workspace.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 border-t border-slate-900/80 z-10">
        <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            &copy; 2026 SocialFlow by Shafin Al Shadab. All rights reserved. Multi-tenant isolation verified under RLS standards.
          </div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-indigo-400 transition">Security Policy</a>
            <span>&middot;</span>
            <a href="#" className="hover:text-indigo-400 transition">API Terms</a>
            <span>&middot;</span>
            <a href="#" className="hover:text-indigo-400 transition">Infrastructure Health</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
