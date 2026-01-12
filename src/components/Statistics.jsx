import { TrendingUp, Award, Target, BookOpen } from 'lucide-react';
import { validateAnswer, calculatePartialCredit } from '../utils/answerValidation';

export default function Statistics({ answers, questions }) {
    // Calculate statistics with proper validation
    const totalQuestions = questions.length;
    const answeredQuestions = Object.keys(answers).filter(id => answers[id] !== undefined).length;
    
    // Calculate correct answers using validation
    let correctCount = 0;
    let totalScore = 0;
    
    questions.forEach(q => {
        const answer = answers[q.id];
        if (answer !== undefined) {
            const result = validateAnswer(q, answer);
            const credit = calculatePartialCredit(result);
            totalScore += credit;
            if (result.isCorrect) {
                correctCount++;
            }
        }
    });

    const accuracy = answeredQuestions > 0 ? Math.round((totalScore / answeredQuestions) * 100) : 0;

    // Category breakdown
    const categoryStats = {};
    questions.forEach(q => {
        const category = q.category || 'General';
        if (!categoryStats[category]) {
            categoryStats[category] = { total: 0, correct: 0, score: 0 };
        }
        categoryStats[category].total++;
        
        const answer = answers[q.id];
        if (answer !== undefined) {
            const result = validateAnswer(q, answer);
            const credit = calculatePartialCredit(result);
            categoryStats[category].score += credit;
            if (result.isCorrect) {
                categoryStats[category].correct++;
            }
        }
    });

    // Difficulty breakdown
    const difficultyStats = {};
    questions.forEach(q => {
        const difficulty = q.difficulty || 'medium';
        if (!difficultyStats[difficulty]) {
            difficultyStats[difficulty] = { total: 0, correct: 0, score: 0 };
        }
        difficultyStats[difficulty].total++;
        
        const answer = answers[q.id];
        if (answer !== undefined) {
            const result = validateAnswer(q, answer);
            const credit = calculatePartialCredit(result);
            difficultyStats[difficulty].score += credit;
            if (result.isCorrect) {
                difficultyStats[difficulty].correct++;
            }
        }
    });

    const stats = [
        {
            icon: Target,
            label: 'Accuracy',
            value: `${accuracy}%`,
            color: 'text-green-500',
            bgColor: 'bg-green-500/10'
        },
        {
            icon: BookOpen,
            label: 'Completed',
            value: `${answeredQuestions}/${totalQuestions}`,
            color: 'text-blue-500',
            bgColor: 'bg-blue-500/10'
        },
        {
            icon: Award,
            label: 'Score',
            value: `${Math.round(totalScore * 10) / 10}/${answeredQuestions}`,
            color: 'text-purple-500',
            bgColor: 'bg-purple-500/10'
        },
        {
            icon: TrendingUp,
            label: 'Progress',
            value: `${Math.round((answeredQuestions / totalQuestions) * 100)}%`,
            color: 'text-yellow-500',
            bgColor: 'bg-yellow-500/10'
        }
    ];

    return (
        <div className="w-full max-w-5xl mx-auto mb-8 animate-fade-in">
            {/* Main Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {stats.map((stat, index) => (
                    <div
                        key={index}
                        className="glass-card rounded-2xl p-6 hover:scale-105 transition-transform duration-300"
                    >
                        <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center mb-4`}>
                            <stat.icon className={stat.color} size={24} />
                        </div>
                        <div className="text-sm text-slate-400 mb-1">{stat.label}</div>
                        <div className="text-2xl font-bold text-white">{stat.value}</div>
                    </div>
                ))}
            </div>

            {/* Category Breakdown */}
            {answeredQuestions > 0 && (
                <div className="glass-card rounded-2xl p-6 mb-6">
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <TrendingUp size={20} className="text-primary" />
                        Performance by Category
                    </h3>
                    <div className="space-y-3">
                        {Object.entries(categoryStats).map(([category, stats]) => {
                            const percentage = stats.total > 0 ? Math.round((stats.score / stats.total) * 100) : 0;
                            return (
                                <div key={category}>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-slate-300 font-medium">{category}</span>
                                        <span className="text-slate-400 text-sm">
                                            {Math.round(stats.score * 10) / 10}/{stats.total} ({percentage}%)
                                        </span>
                                    </div>
                                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Difficulty Breakdown */}
            {answeredQuestions > 0 && (
                <div className="glass-card rounded-2xl p-6">
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Award size={20} className="text-yellow-500" />
                        Performance by Difficulty
                    </h3>
                    <div className="space-y-3">
                        {Object.entries(difficultyStats).map(([difficulty, stats]) => {
                            const percentage = stats.total > 0 ? Math.round((stats.score / stats.total) * 100) : 0;
                            const difficultyColor = 
                                difficulty === 'easy' ? 'text-green-400' :
                                difficulty === 'medium' ? 'text-yellow-400' :
                                'text-red-400';
                            const progressColor =
                                difficulty === 'easy' ? 'from-green-500 to-emerald-500' :
                                difficulty === 'medium' ? 'from-yellow-500 to-orange-500' :
                                'from-red-500 to-pink-500';
                            return (
                                <div key={difficulty}>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className={`font-medium capitalize ${difficultyColor}`}>{difficulty}</span>
                                        <span className="text-slate-400 text-sm">
                                            {Math.round(stats.score * 10) / 10}/{stats.total} ({percentage}%)
                                        </span>
                                    </div>
                                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full bg-gradient-to-r ${progressColor} transition-all duration-500`}
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

