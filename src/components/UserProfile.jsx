import React, { useState, useMemo } from 'react';
import { useUserProfile } from '../hooks/useUserProfile';
import { User, Layers, Plus, Trash2, Play, Calendar, Award } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';

function UserProfile({ user, questions, onStartDeck }) {
    const { profile, stats, customDecks, createDeck, deleteDeck, loading } = useUserProfile(user);
    const [showCreator, setShowCreator] = useState(false);
    const [newDeckName, setNewDeckName] = useState('');
    const [selectedQuestions, setSelectedQuestions] = useState(new Set());

    const joinDate = useMemo(() => {
        const timestamp = profile?.lastSignIn || profile?.createdAt || '2024-01-01';
        return new Date(timestamp).toLocaleDateString();
    }, [profile?.lastSignIn, profile?.createdAt]);

    const handleCreateDeck = () => {
        if (!newDeckName.trim() || selectedQuestions.size === 0) return;
        createDeck(newDeckName, Array.from(selectedQuestions));
        setNewDeckName('');
        setSelectedQuestions(new Set());
        setShowCreator(false);
    };

    const toggleQuestionSelection = (id) => {
        const newSet = new Set(selectedQuestions);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedQuestions(newSet);
    };

    if (loading) {
        return <div className="text-center p-8 text-slate-400">Loading profile...</div>;
    }

    return (
        <div className="w-full max-w-5xl mx-auto space-y-8 animate-fade-in-up">
            {/* Profile Header */}
            <div className="glass-card p-8 rounded-3xl flex flex-col md:flex-row items-center gap-8">
                <div className="w-24 h-24 bg-gradient-to-br from-primary to-purple-600 rounded-full flex items-center justify-center text-4xl font-bold text-white shadow-lg">
                    {profile?.email?.[0]?.toUpperCase() || <User />}
                </div>
                <div className="flex-1 text-center md:text-left">
                    <h1 className="text-3xl font-bold text-white mb-2">{profile?.email || 'Guest User'}</h1>
                    <div className="flex flex-wrap justify-center md:justify-start gap-4 text-slate-400">
                        <span className="flex items-center gap-2"><Calendar size={16} /> Joined {joinDate}</span>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-800/50 p-4 rounded-2xl text-center min-w-[100px]">
                        <div className="text-2xl font-bold text-primary">{stats.totalQuizzes}</div>
                        <div className="text-xs text-slate-400 uppercase font-bold">Quizzes</div>
                    </div>
                    <div className="bg-slate-800/50 p-4 rounded-2xl text-center min-w-[100px]">
                        <div className="text-2xl font-bold text-yellow-400 flex items-center justify-center gap-1">
                            {stats.streak} <Award size={16} />
                        </div>
                        <div className="text-xs text-slate-400 uppercase font-bold">Streak</div>
                    </div>
                </div>
            </div>

            {/* Custom Decks Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold flex items-center gap-2"><Layers className="text-primary" /> Study Decks</h2>
                    <button
                        onClick={() => setShowCreator(true)}
                        className="px-6 py-2.5 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl transition-all flex items-center gap-2 text-sm"
                    >
                        <Plus size={16} /> Create Deck
                    </button>
                </div>

                {customDecks.length === 0 ? (
                    <div className="glass-card p-12 rounded-3xl text-center text-slate-400 border-dashed border-2 border-slate-700">
                        <Layers size={48} className="mx-auto mb-4 opacity-50" />
                        <p className="text-lg">No custom decks yet.</p>
                        <p className="text-sm">Create a deck to focus on specific topics or difficult questions.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {customDecks.map(deck => (
                            <div key={deck.id} className="glass-card p-6 rounded-2xl hover:bg-slate-800/80 transition-all group relative">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-xl font-bold text-white">{deck.name}</h3>
                                    <button
                                        onClick={() => deleteDeck(deck.id)}
                                        className="p-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                        title="Delete Deck"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                                <p className="text-slate-400 text-sm mb-6">{deck.questionIds.length} Questions</p>
                                <button
                                    onClick={() => onStartDeck(deck)}
                                    className="w-full px-4 py-2.5 bg-slate-800 hover:bg-primary border border-slate-700 hover:border-primary text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
                                >
                                    <Play size={16} /> Start Quiz
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Deck Creator Modal */}
            <AnimatePresence>
                {showCreator && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-3xl max-h-[80vh] flex flex-col shadow-2xl"
                        >
                            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                                <h3 className="text-xl font-bold">Create New Deck</h3>
                                <button onClick={() => setShowCreator(false)} className="text-slate-400 hover:text-white">✕</button>
                            </div>

                            <div className="p-6 space-y-6 flex-1 overflow-hidden flex flex-col">
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Deck Name</label>
                                    <input
                                        type="text"
                                        value={newDeckName}
                                        onChange={(e) => setNewDeckName(e.target.value)}
                                        className="w-full bg-slate-800 border-none rounded-xl p-3 text-white focus:ring-2 focus:ring-primary outline-none"
                                        placeholder="e.g., Hard Math Questions"
                                        autoFocus
                                    />
                                </div>

                                <div className="flex-1 overflow-auto min-h-0 space-y-2 pr-2">
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Select Questions ({selectedQuestions.size})</label>
                                    <div className="space-y-2">
                                        {questions.map((q) => (
                                            <div
                                                key={q.id}
                                                onClick={() => toggleQuestionSelection(q.id)}
                                                className={`p-3 rounded-xl cursor-pointer border transition-all ${selectedQuestions.has(q.id)
                                                        ? 'bg-primary/20 border-primary text-white'
                                                        : 'bg-slate-800 border-transparent text-slate-300 hover:bg-slate-700'
                                                    }`}
                                            >
                                                <div className="flex gap-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedQuestions.has(q.id)}
                                                        readOnly
                                                        className="mt-1 rounded border-slate-600 bg-slate-700 text-primary focus:ring-offset-slate-900"
                                                    />
                                                    <div>
                                                        <span className="text-xs font-bold text-slate-500 uppercase mr-2">{q.category}</span>
                                                        <span className="text-sm">{q.question}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
                                <button
                                    onClick={() => setShowCreator(false)}
                                    className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateDeck}
                                    disabled={!newDeckName.trim() || selectedQuestions.size === 0}
                                    className="px-6 py-2.5 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Create Deck
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default UserProfile;
