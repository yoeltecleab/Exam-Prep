import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Zap, Clock, Trophy, Sparkles, Database } from 'lucide-react';

export default function QuizModeSelector({ onSelectMode, onStart, onReset, dataSourceName }) {
    const navigate = useNavigate();

    useEffect(() => {
        if (onReset) onReset();
    }, [onReset]);

    const handleModeSelect = (mode) => {
        onSelectMode(mode);
        onStart(mode);
    };

    return (
        <div className="w-full max-w-4xl mx-auto animate-fade-in-up">
            <div className="text-center mb-12">
                <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-400 to-secondary mb-6 tracking-tight drop-shadow-sm">
                    Ready to Master the Material?
                </h1>
                {dataSourceName && (
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <Database className="text-primary" size={20} />
                        <span className="text-sm font-medium text-slate-300">
                            Question Source: <span className="text-primary">{dataSourceName}</span>
                        </span>
                    </div>
                )}
                <p className="text-slate-400 text-xl max-w-2xl mx-auto leading-relaxed">
                    Select a study mode to begin your session. Challenge yourself, race against the clock, or use flashcards to reinforce memory.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4">
                {/* Smart Mode (Spanning 2 cols on large if needed, but keeping grid uniform) */}
                <button
                    onClick={() => handleModeSelect('smart')}
                    className="group relative bg-slate-800/50 hover:bg-slate-800 border border-white/5 hover:border-emerald-500/50 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/10 text-left md:col-span-2"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10 flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                            <Sparkles size={24} />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full">New Feature</span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-500 transition-colors">Smart Practice</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Adaptive learning algorithm that prioritizes questions you've missed or haven't seen yet. The most efficient way to study!
                    </p>
                </button>

                {/* Practice Mode */}
                <button
                    onClick={() => handleModeSelect('practice')}
                    className="group relative bg-slate-800/50 hover:bg-slate-800 border border-white/5 hover:border-primary/50 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 text-left"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10 flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                            <Zap size={24} />
                        </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors">Standard Practice</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Go through all questions at your own pace with instant feedback and explanations.
                    </p>
                </button>

                {/* Timed Mode */}
                <button
                    onClick={() => handleModeSelect('timed')}
                    className="group relative bg-slate-800/50 hover:bg-slate-800 border border-white/5 hover:border-orange-500/50 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-500/10 text-left"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10 flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform">
                            <Clock size={24} />
                        </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-500 transition-colors">Timed Challenge</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Simulate exam pressure with a 30-second timer per question. No hints allowed!
                    </p>
                </button>

                {/* Flashcards Mode */}
                <button
                    onClick={() => navigate('/flashcards')}
                    className="group relative bg-slate-800/50 hover:bg-slate-800 border border-white/5 hover:border-pink-500/50 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-pink-500/10 text-left"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10 flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-pink-500/20 rounded-xl flex items-center justify-center text-pink-500 group-hover:scale-110 transition-transform">
                            <Brain size={24} />
                        </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-pink-500 transition-colors">Flashcards</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Use Spaced Repetition to memorize key concepts efficiently.
                    </p>
                </button>

                {/* Challenge Mode */}
                <button
                    onClick={() => handleModeSelect('challenge')}
                    className="group relative bg-slate-800/50 hover:bg-slate-800 border border-white/5 hover:border-red-500/50 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-red-500/10 text-left md:col-span-2 lg:col-span-1"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10 flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
                            <Trophy size={24} />
                        </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-red-500 transition-colors">Hard Mode</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Only the toughest questions. Prove your mastery of the subject matter.
                    </p>
                </button>
            </div>
        </div>
    );
}
