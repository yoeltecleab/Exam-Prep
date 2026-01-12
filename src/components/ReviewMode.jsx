import { useState } from 'react';
import { CheckCircle, XCircle, ArrowLeft, ArrowRight, BookOpen, Check, X } from 'lucide-react';
import { validateAnswer } from '../utils/answerValidation';
import LatexRenderer from './LatexRenderer';

export default function ReviewMode({ questions, answers, onClose }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const currentQuestion = questions[currentIndex];
    const userAnswer = answers[currentQuestion.id];
    const validationResult = validateAnswer(currentQuestion, userAnswer);
    const isCorrect = validationResult.isCorrect;
    const questionType = currentQuestion.type || 'multiple-choice';

    const renderAnswer = () => {
        switch (questionType) {
            case 'multiple-choice':
                return (
                    <div className="space-y-3 mb-6">
                        {currentQuestion.options.map((option, idx) => {
                            const isUserAnswer = idx === userAnswer;
                            const isCorrectAnswer = idx === currentQuestion.correct_option_index;
                            
                            let classes = 'bg-slate-800/40 border-slate-700';
                            if (isCorrectAnswer) {
                                classes = 'bg-green-500/10 border-green-500/50';
                            } else if (isUserAnswer && !isCorrect) {
                                classes = 'bg-red-500/10 border-red-500/50';
                            }

                            return (
                                <div
                                    key={idx}
                                    className={`p-4 rounded-xl border ${classes} flex items-center justify-between`}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-bold ${
                                            isCorrectAnswer ? 'bg-green-500 text-white' :
                                            isUserAnswer && !isCorrect ? 'bg-red-500 text-white' :
                                            'bg-slate-700 text-slate-300'
                                        }`}>
                                            {String.fromCharCode(65 + idx)}
                                        </span>
                                        <span className="text-slate-200">
                                            <LatexRenderer>{option}</LatexRenderer>
                                        </span>
                                    </div>
                                    {isCorrectAnswer && <CheckCircle className="text-green-500" size={20} />}
                                    {isUserAnswer && !isCorrect && <XCircle className="text-red-500" size={20} />}
                                </div>
                            );
                        })}
                    </div>
                );

            case 'true-false':
                return (
                    <div className="space-y-3 mb-6">
                        {[true, false].map((value) => {
                            const isUserAnswer = value === userAnswer;
                            const isCorrectAnswer = value === currentQuestion.correct_answer;
                            
                            let classes = 'bg-slate-800/40 border-slate-700';
                            if (isCorrectAnswer) {
                                classes = 'bg-green-500/10 border-green-500/50';
                            } else if (isUserAnswer && !isCorrect) {
                                classes = 'bg-red-500/10 border-red-500/50';
                            }

                            return (
                                <div
                                    key={value.toString()}
                                    className={`p-4 rounded-xl border ${classes} flex items-center justify-between`}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-bold ${
                                            isCorrectAnswer ? 'bg-green-500 text-white' :
                                            isUserAnswer && !isCorrect ? 'bg-red-500 text-white' :
                                            'bg-slate-700 text-slate-300'
                                        }`}>
                                            {value ? <Check size={16} /> : <X size={16} />}
                                        </span>
                                        <span className="text-slate-200">{value ? 'True' : 'False'}</span>
                                    </div>
                                    {isCorrectAnswer && <CheckCircle className="text-green-500" size={20} />}
                                    {isUserAnswer && !isCorrect && <XCircle className="text-red-500" size={20} />}
                                </div>
                            );
                        })}
                    </div>
                );

            case 'short-answer':
            case 'explain':
                return (
                    <div className="space-y-4 mb-6">
                        <div className={`p-4 rounded-xl border ${
                            isCorrect ? 'bg-green-500/10 border-green-500/30' : 'bg-yellow-500/10 border-yellow-500/30'
                        }`}>
                            <div className="text-sm text-slate-400 mb-2">Your Answer:</div>
                            <div className="text-slate-200">{userAnswer || 'No answer provided'}</div>
                            {validationResult.matchedKeywords && validationResult.matchedKeywords.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-white/10">
                                    <div className="text-sm text-slate-400 mb-1">Key concepts found:</div>
                                    <div className="text-green-400 text-sm">
                                        ✓ {validationResult.matchedKeywords.join(', ')}
                                    </div>
                                    <div className="text-slate-400 text-xs mt-1">
                                        ({validationResult.matchedCount}/{validationResult.totalKeywords} required concepts)
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="p-4 rounded-xl bg-blue-900/20 border border-blue-500/30">
                            <div className="text-sm text-blue-400 mb-2">
                                {questionType === 'short-answer' ? 'Expected Answer:' : 'Sample Answer:'}
                            </div>
                            <div className="text-slate-200">
                                {currentQuestion.correct_answer || currentQuestion.sample_answer}
                            </div>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto animate-fade-in">
            <div className="mb-6 flex items-center justify-between">
                <button
                    onClick={onClose}
                    className="px-4 py-2 text-slate-400 hover:text-white transition-colors flex items-center gap-2"
                >
                    <ArrowLeft size={20} />
                    Back to Results
                </button>
                <span className="text-slate-400">
                    Question {currentIndex + 1} of {questions.length}
                </span>
            </div>

            <div className="glass-card rounded-3xl p-8 mb-6">
                <div className={`flex items-center gap-3 mb-6 p-4 rounded-xl ${
                    isCorrect ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'
                }`}>
                    {isCorrect ? (
                        <>
                            <CheckCircle className="text-green-500" size={24} />
                            <div>
                                <span className="text-green-500 font-semibold block">Correct Answer!</span>
                                {validationResult.percentage !== undefined && validationResult.percentage < 100 && (
                                    <span className="text-green-400 text-sm">
                                        Partial credit: {validationResult.percentage}%
                                    </span>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <XCircle className="text-red-500" size={24} />
                            <div>
                                <span className="text-red-500 font-semibold block">Incorrect Answer</span>
                                {validationResult.percentage !== undefined && validationResult.matchedCount > 0 && (
                                    <span className="text-yellow-400 text-sm">
                                        Partial credit: {validationResult.percentage}% ({validationResult.matchedCount}/{validationResult.totalKeywords} concepts)
                                    </span>
                                )}
                            </div>
                        </>
                    )}
                </div>

                <div className="flex items-center gap-2 mb-4">
                    <span className="text-xs font-bold tracking-widest text-primary uppercase bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
                        {questionType.replace('-', ' ')}
                    </span>
                    <span className="text-xs font-bold tracking-widest text-slate-400 uppercase bg-slate-800/50 px-3 py-1 rounded-full border border-white/5">
                        {currentQuestion.category}
                    </span>
                    <span className={`text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full ${
                        currentQuestion.difficulty === 'easy' ? 'text-green-400 bg-green-500/10 border border-green-500/20' :
                        currentQuestion.difficulty === 'medium' ? 'text-yellow-400 bg-yellow-500/10 border border-yellow-500/20' :
                        'text-red-400 bg-red-500/10 border border-red-500/20'
                    }`}>
                        {currentQuestion.difficulty}
                    </span>
                </div>

                <h2 className="text-2xl font-bold text-white mb-8">
                    <LatexRenderer>{currentQuestion.question}</LatexRenderer>
                </h2>

                {renderAnswer()}

                {currentQuestion.hint && (
                    <div className="bg-indigo-900/20 border border-primary/20 rounded-xl p-4 flex items-start gap-3 mb-4">
                        <BookOpen className="text-primary flex-shrink-0 mt-1" size={20} />
                        <div>
                            <span className="font-bold block mb-1 text-primary-dark">Hint</span>
                            <span className="text-slate-300 text-sm">
                                <LatexRenderer>{currentQuestion.hint}</LatexRenderer>
                            </span>
                        </div>
                    </div>
                )}

                {currentQuestion.explanation && (
                    <div className="bg-blue-900/20 border border-blue-500/20 rounded-xl p-4 flex items-start gap-3">
                        <BookOpen className="text-blue-500 flex-shrink-0 mt-1" size={20} />
                        <div>
                            <span className="font-bold block mb-1 text-blue-400">Explanation</span>
                            <span className="text-slate-300 text-sm">
                                <LatexRenderer>{currentQuestion.explanation}</LatexRenderer>
                            </span>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between">
                <button
                    onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                    disabled={currentIndex === 0}
                    className="px-6 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    <ArrowLeft size={20} />
                    Previous
                </button>
                <button
                    onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                    disabled={currentIndex === questions.length - 1}
                    className="px-6 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    Next
                    <ArrowRight size={20} />
                </button>
            </div>
        </div>
    );
}
