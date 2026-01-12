import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { LogIn, LogOut, User } from 'lucide-react';
import { showSuccess, showError, showInfo } from '../utils/notifications';

export default function Auth({ user }) {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!supabase) {
            showError('Supabase not configured. Running in local mode.');
            return;
        }

        setLoading(true);
        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                emailRedirectTo: window.location.origin,
            },
        });

        if (error) {
            showError(error.message);
        } else {
            showSuccess('Check your email for the login link!');
            setEmail('');
        }
        setLoading(false);
    };

    const handleLogout = async () => {
        if (!supabase) return;
        await supabase.auth.signOut();
        showInfo('Signed out successfully');
    };

    if (user) {
        return (
            <div className="flex items-center gap-4 bg-slate-800/50 p-2 rounded-lg border border-slate-700">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                    <User size={16} />
                    <span>{user.email}</span>
                </div>
                <button
                    onClick={handleLogout}
                    className="p-2 hover:bg-slate-700 rounded-md transition-colors text-slate-400 hover:text-white"
                    title="Sign Out"
                >
                    <LogOut size={18} />
                </button>
            </div>
        );
    }

    if (!supabase) {
        return <div className="text-xs text-slate-500">Local Mode (No Sync)</div>;
    }

    return (
        <form onSubmit={handleLogin} className="flex items-center gap-2">
            <div className="relative">
                <input
                    type="email"
                    placeholder="Enter email to login"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-3 pr-3 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary w-32 sm:w-64 transition-all hover:bg-slate-900/80"
                    required
                />
            </div>
            <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white text-sm font-semibold rounded-lg shadow-lg shadow-primary/25 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
                {loading ? (
                    <span className="animate-pulse">Sending...</span>
                ) : (
                    <>
                        <LogIn size={16} /> <span className="hidden sm:inline">Login</span>
                    </>
                )}
            </button>
        </form>
    );
}
