import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Trophy, Lock, Unlock } from 'lucide-react';

export default function AnalyticsView({ answers, questions, gamification }) {
    const { gamificationState, badgesList } = gamification;
    const { badges, streak, totalQuestionsAnswered } = gamificationState;

    // 1. Calculate Topic Mastery
    const topicStats = questions.reduce((acc, q) => {
        const topic = q.category || 'General';
        if (!acc[topic]) acc[topic] = { total: 0, correct: 0, name: topic };

        acc[topic].total++;
        if (answers[q.id] !== undefined) {
            // Simplify: correct if answers match (ignoring partial for charts currently)
            // Using validation logic locally or passed in would be better, but assuming binary
            const isCorrect = q.type === 'multiple-choice'
                ? answers[q.id] === q.correct_option_index
                : q.type === 'true-false'
                    ? answers[q.id] === q.correct_answer
                    : true; // Skip complex types for simple chart logic

            if (isCorrect) acc[topic].correct++;
        }
        return acc;
    }, {});

    const data = Object.values(topicStats);

    const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

    const totalAnswered = Object.keys(answers).length;
    const progressData = [
        { name: 'Answered', value: totalAnswered },
        { name: 'Remaining', value: questions.length - totalAnswered }
    ];

    return (
        <div className="w-full max-w-4xl mx-auto p-4 animate-fade-in-up pb-20">
            <h2 className="text-3xl font-bold text-white mb-8">Performance Analytics</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                {/* Topic Breakdown Chart */}
                <div className="glass-card p-6 rounded-3xl">
                    <h3 className="text-xl font-bold text-slate-300 mb-4">Topic Mastery</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data} layout="vertical">
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px' }}
                                    itemStyle={{ color: '#e2e8f0' }}
                                />
                                <Bar dataKey="correct" stackId="a" fill="#8b5cf6" radius={[0, 4, 4, 0]}>
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                                <Bar dataKey="total" stackId="a" fill="#334155" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Progress Pie Chart */}
                <div className="glass-card p-6 rounded-3xl">
                    <h3 className="text-xl font-bold text-slate-300 mb-4">Quiz Completion</h3>
                    <div className="h-64 w-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={progressData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    <Cell fill="#10b981" />
                                    <Cell fill="#334155" />
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-white">{Math.round((totalAnswered / questions.length) * 100)}%</div>
                                <div className="text-xs text-slate-500 uppercase font-bold">Done</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Gamification Section */}
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-white mb-6">Achievements</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* Streak Card */}
                    <div className="glass-card p-6 rounded-3xl flex items-center justify-between bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30">
                        <div>
                            <div className="text-slate-400 font-bold uppercase text-xs tracking-wider mb-1">Current Streak</div>
                            <div className="text-4xl font-extrabold text-white flex items-center gap-2">
                                {streak} <span className="text-orange-500 text-2xl">Days</span>
                            </div>
                        </div>
                        <div className="text-6xl">🔥</div>
                    </div>

                    {/* Total Questions Card */}
                    <div className="glass-card p-6 rounded-3xl flex items-center justify-between bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30">
                        <div>
                            <div className="text-slate-400 font-bold uppercase text-xs tracking-wider mb-1">Total Questions</div>
                            <div className="text-4xl font-extrabold text-white">
                                {totalQuestionsAnswered}
                            </div>
                        </div>
                        <div className="text-6xl">🎓</div>
                    </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                    {badgesList.map(badge => {
                        const isUnlocked = badges.includes(badge.id);
                        return (
                            <div key={badge.id} className={`p-4 rounded-2xl border ${isUnlocked ? 'bg-slate-800/80 border-primary/50' : 'bg-slate-900/50 border-white/5 opacity-60'} flex flex-col items-center text-center transition-all`}>
                                <div className="text-4xl mb-3 filter drop-shadow-lg">{isUnlocked ? badge.icon : '🔒'}</div>
                                <div className={`font-bold mb-1 ${isUnlocked ? 'text-white' : 'text-slate-500'}`}>{badge.name}</div>
                                <div className="text-xs text-slate-400">{badge.description}</div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
