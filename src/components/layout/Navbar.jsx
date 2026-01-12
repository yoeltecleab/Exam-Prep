import { BarChart3, Pause, Settings as SettingsIcon, Trash2, Upload, List, User, TrendingUp, Calendar, Trophy, Home } from 'lucide-react';
import Auth from '../Auth';
import { useNavigate } from 'react-router-dom';

export default function Navbar({
    user, quizStarted, isFinished, isPaused,
    onPause, onSettings, onStats, onLeaderboard, onClear, onBrowse, onUpload, onProfile, onPerformance, onPlanner,
    questionsCount, answersCount
}) {
    const navigate = useNavigate();

    return (
        <nav className="border-b border-white/5 bg-slate-900/80 backdrop-blur-md fixed w-full z-40 top-0">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
                <div className="flex justify-between items-center">
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                        title="Go to Home"
                    >
                        <div className="w-10 h-10 bg-gradient-to-tr from-primary to-secondary rounded-xl flex items-center justify-center font-bold text-xl text-white shadow-lg shadow-primary/25">
                            E
                        </div>
                        <span className="font-bold text-xl tracking-tight hidden sm:block">ExamPrep</span>
                    </button>
                    <div className="flex items-center gap-2 sm:gap-3">
                        {!quizStarted && (
                            <>
                                {user && (
                                    <button
                                        onClick={onProfile}
                                        className="p-2 sm:px-4 sm:py-2 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-500 rounded-lg transition-colors flex items-center gap-2"
                                        title="User Profile"
                                    >
                                        <User size={18} />
                                        <span className="hidden sm:inline">Profile</span>
                                    </button>
                                )}
                                <button
                                    onClick={onPlanner}
                                    className="p-2 sm:px-4 sm:py-2 bg-green-500/20 hover:bg-green-500/30 text-green-500 rounded-lg transition-colors flex items-center gap-2"
                                    title="Study Planner"
                                >
                                    <Calendar size={18} />
                                    <span className="hidden sm:inline">Planner</span>
                                </button>
                                <button
                                    onClick={onPerformance}
                                    className="p-2 sm:px-4 sm:py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-500 rounded-lg transition-colors flex items-center gap-2"
                                    title="Performance Analytics"
                                >
                                    <TrendingUp size={18} />
                                    <span className="hidden sm:inline">Performance</span>
                                </button>
                            </>
                        )}
                        {!quizStarted && questionsCount > 0 && (
                            <button
                                onClick={onBrowse}
                                className="p-2 sm:px-4 sm:py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-500 rounded-lg transition-colors flex items-center gap-2"
                                title="Browse All Questions"
                            >
                                <List size={18} />
                                <span className="hidden sm:inline">Browse</span>
                            </button>
                        )}
                        {!quizStarted && (
                            <button
                                onClick={onUpload}
                                className="p-2 sm:px-4 sm:py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-500 rounded-lg transition-colors flex items-center gap-2"
                                title="Upload Questions"
                            >
                                <Upload size={18} />
                                <span className="hidden sm:inline">Upload</span>
                            </button>
                        )}
                        {quizStarted && !isFinished && !isPaused && (
                            <>
                                <button
                                    onClick={() => navigate('/')}
                                    className="p-2 sm:px-4 sm:py-2 bg-slate-800/50 hover:bg-slate-700 text-white rounded-lg transition-colors flex items-center gap-2"
                                    title="Home"
                                >
                                    <Home size={18} />
                                    <span className="hidden sm:inline">Home</span>
                                </button>
                                <button
                                    onClick={onStats}
                                    className="p-2 sm:px-4 sm:py-2 bg-slate-800/50 hover:bg-slate-700 text-white rounded-lg transition-colors flex items-center gap-2"
                                    title="Statistics"
                                >
                                    <BarChart3 size={18} />
                                    <span className="hidden sm:inline">Stats</span>
                                </button>
                                {/* Leaderboard button */}
                                {quizStarted && (
                                    <button
                                        onClick={onLeaderboard}
                                        className="p-2 sm:px-4 sm:py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-500 rounded-lg transition-colors flex items-center gap-2"
                                        title="Leaderboard"
                                    >
                                        <Trophy size={18} />
                                        <span className="hidden sm:inline">Leaderboard</span>
                                    </button>
                                )}
                                <button
                                    onClick={onPause}
                                    className="p-2 sm:px-4 sm:py-2 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-500 rounded-lg transition-colors flex items-center gap-2"
                                    title="Pause Quiz"
                                >
                                    <Pause size={18} />
                                    <span className="hidden sm:inline">Pause</span>
                                </button>
                            </>
                        )}
                        <button
                            onClick={onSettings}
                            className="p-2 sm:px-4 sm:py-2 bg-slate-800/50 hover:bg-slate-700 text-white rounded-lg transition-colors"
                            title="Settings"
                        >
                            <SettingsIcon size={18} />
                        </button>
                        {(quizStarted || answersCount > 0) && (
                            <button
                                onClick={onClear}
                                className="p-2 sm:px-4 sm:py-2 bg-red-500/20 hover:bg-red-500/30 text-red-500 rounded-lg transition-colors hidden sm:flex items-center gap-2"
                                title="Clear Progress"
                            >
                                <Trash2 size={18} />
                                <span className="hidden md:inline">Clear</span>
                            </button>
                        )}
                        <Auth user={user} />
                    </div>
                </div>
            </div>
        </nav>
    );
}
