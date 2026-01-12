import { useState, useEffect, useCallback } from 'react';
import { HelpCircle, CheckCircle, XCircle, ArrowRight, Check, X, Clock, Pause, Play } from 'lucide-react';
import { validateAnswer, getFeedbackMessage } from '../utils/answerValidation';
import { playCorrectSound, playIncorrectSound } from '../utils/sounds';
import LatexRenderer from './LatexRenderer';
import QuestionNotes from './QuestionNotes';

export default function QuestionCard({
    question,
    questionIndex,
    totalQuestions,
    selectedOption,
    onAnswer,
    onNext,
    showHints = true,
    settings = { soundEnabled: true, autoAdvance: true }
}) {
    const [showHint, setShowHint] = useState(false);
    const [textAnswer, setTextAnswer] = useState('');
    const [validationResult, setValidationResult] = useState(null);
    const [countdown, setCountdown] = useState(null);
    const [countdownPaused, setCountdownPaused] = useState(false);

    const questionType = question.type || 'multiple-choice';
    const isAnswered = selectedOption !== undefined || validationResult !== null;

    // Define handleNextClick with useCallback to prevent infinite loops
    const handleNextClick = useCallback(() => {
        setShowHint(false);
        setTextAnswer('');
        setValidationResult(null);
        setCountdown(null);
        onNext();
    }, [onNext]);

    // Auto-advance countdown
    useEffect(() => {
        // Early return pattern to avoid setState on initial condition check
        if (!isAnswered || !settings.autoAdvance || countdownPaused) {
            if (countdown !== null && !countdownPaused) setCountdown(null);
            return;
        }

        let currentCountdown = countdown !== null ? countdown : 5;
        if (countdown === null) setCountdown(currentCountdown);

        const timer = setInterval(() => {
            currentCountdown -= 1;
            setCountdown(currentCountdown > 0 ? currentCountdown : null);
            if (currentCountdown <= 0) {
                clearInterval(timer);
                handleNextClick();
            }
        }, 1000);

        return () => clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAnswered, settings.autoAdvance, handleNextClick, countdownPaused]);

    // Play sound based on answer correctness
    const playAnswerSound = (isCorrect) => {
        if (settings.soundEnabled) {
            if (isCorrect) {
                playCorrectSound();
            } else {
                playIncorrectSound();
            }
        }
    };

    const handleOptionClick = (idx) => {
        if (!isAnswered) {
            const isCorrect = idx === question.correct_option_index;
            playAnswerSound(isCorrect);
            onAnswer(question.id, idx);
        }
    };

    const handleTextSubmit = () => {
        if (textAnswer.trim()) {
            const result = validateAnswer(question, textAnswer);
            setValidationResult(result);
            playAnswerSound(result.isCorrect);
            onAnswer(question.id, textAnswer);
        }
    };

    const handleBooleanAnswer = (value) => {
        if (!isAnswered) {
            const isCorrect = value === question.correct_answer;
            playAnswerSound(isCorrect);
            onAnswer(question.id, value);
        }
    };


    const renderQuestionInput = () => {
        switch (questionType) {
            case 'multiple-choice':
                return (
                    <div className="space-y-4">
                        {question.options.map((option, idx) => {
                            let stateClass = "border-white/5 bg-slate-800/40 hover:bg-slate-800/80 hover:border-slate-600";
                            let iconClass = "bg-slate-700/50 text-slate-400 group-hover:bg-slate-600 group-hover:text-slate-200";

                            if (isAnswered) {
                                if (idx === question.correct_option_index) {
                                    stateClass = "border-green-500/50 bg-green-500/10 text-green-100 shadow-[0_0_15px_rgba(34,197,94,0.1)]";
                                    iconClass = "bg-green-500 text-white shadow-lg shadow-green-500/30";
                                } else if (idx === selectedOption) {
                                    stateClass = "border-red-500/50 bg-red-500/10 text-red-100";
                                    iconClass = "bg-red-500 text-white shadow-lg shadow-red-500/30";
                                } else {
                                    stateClass = "border-transparent bg-slate-900/20 opacity-50";
                                }
                            }

                            return (
                                <button
                                    key={idx}
                                    onClick={() => handleOptionClick(idx)}
                                    disabled={isAnswered}
                                    className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 flex items-center justify-between group relative overflow-hidden ${stateClass}`}
                                >
                                    <div className="flex items-center gap-5 relative z-10">
                                        <span className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl text-sm font-bold transition-all duration-300 ${iconClass}`}>
                                            {String.fromCharCode(65 + idx)}
                                        </span>
                                        <span className="font-medium text-lg">
                                            <LatexRenderer>{option}</LatexRenderer>
                                        </span>
                                    </div>
                                    {isAnswered && idx === question.correct_option_index && <CheckCircle size={24} className="text-green-500 animate-fade-in" />}
                                    {isAnswered && idx === selectedOption && idx !== question.correct_option_index && <XCircle size={24} className="text-red-500 animate-fade-in" />}
                                </button>
                            );
                        })}
                    </div>
                );

            case 'true-false':
                return (
                    <div className="space-y-4">
                        {[true, false].map((value) => {
                            let stateClass = "border-white/5 bg-slate-800/40 hover:bg-slate-800/80 hover:border-slate-600";
                            let iconClass = "bg-slate-700/50 text-slate-400 group-hover:bg-slate-600 group-hover:text-slate-200";

                            if (isAnswered) {
                                if (value === question.correct_answer) {
                                    stateClass = "border-green-500/50 bg-green-500/10 text-green-100 shadow-[0_0_15px_rgba(34,197,94,0.1)]";
                                    iconClass = "bg-green-500 text-white shadow-lg shadow-green-500/30";
                                } else if (value === selectedOption) {
                                    stateClass = "border-red-500/50 bg-red-500/10 text-red-100";
                                    iconClass = "bg-red-500 text-white shadow-lg shadow-red-500/30";
                                } else {
                                    stateClass = "border-transparent bg-slate-900/20 opacity-50";
                                }
                            }

                            return (
                                <button
                                    key={value.toString()}
                                    onClick={() => handleBooleanAnswer(value)}
                                    disabled={isAnswered}
                                    className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 flex items-center justify-between group relative overflow-hidden ${stateClass}`}
                                >
                                    <div className="flex items-center gap-5 relative z-10">
                                        <span className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl text-sm font-bold transition-all duration-300 ${iconClass}`}>
                                            {value ? <Check size={20} /> : <X size={20} />}
                                        </span>
                                        <span className="font-medium text-lg">{value ? 'True' : 'False'}</span>
                                    </div>
                                    {isAnswered && value === question.correct_answer && <CheckCircle size={24} className="text-green-500 animate-fade-in" />}
                                    {isAnswered && value === selectedOption && value !== question.correct_answer && <XCircle size={24} className="text-red-500 animate-fade-in" />}
                                </button>
                            );
                        })}
                    </div>
                );

            case 'short-answer':
                return (
                    <div className="space-y-4">
                        <textarea
                            value={textAnswer}
                            onChange={(e) => setTextAnswer(e.target.value)}
                            disabled={isAnswered}
                            placeholder="Type your answer here..."
                            className="w-full p-4 bg-slate-800/40 border border-white/5 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary min-h-[80px] resize-none disabled:opacity-50"
                            rows={2}
                        />
                        {!isAnswered && (
                            <button
                                onClick={handleTextSubmit}
                                disabled={!textAnswer.trim()}
                                className="px-6 py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Submit Answer
                            </button>
                        )}
                        {validationResult && (
                            <div className={`p-4 rounded-xl border ${validationResult.isCorrect ? 'bg-green-500/10 border-green-500/30' : 'bg-yellow-500/10 border-yellow-500/30'}`}>
                                <div className="flex items-start gap-3">
                                    {validationResult.isCorrect ? (
                                        <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={20} />
                                    ) : (
                                        <HelpCircle className="text-yellow-500 flex-shrink-0 mt-1" size={20} />
                                    )}
                                    <div className="flex-1">
                                        <p className={validationResult.isCorrect ? 'text-green-400' : 'text-yellow-400'}>
                                            {getFeedbackMessage(validationResult)}
                                        </p>
                                        {!validationResult.isCorrect && validationResult.matchedKeywords && validationResult.matchedKeywords.length > 0 && (
                                            <p className="text-slate-400 text-sm mt-2">
                                                Found: {validationResult.matchedKeywords.join(', ')}
                                            </p>
                                        )}
                                        {question.explanation && (
                                            <p className="text-slate-300 text-sm mt-3">
                                                <strong>Expected:</strong>{' '}
                                                <LatexRenderer>{question.correct_answer || question.sample_answer}</LatexRenderer>
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );

            case 'explain':
                return (
                    <div className="space-y-4">
                        <textarea
                            value={textAnswer}
                            onChange={(e) => setTextAnswer(e.target.value)}
                            disabled={isAnswered}
                            placeholder="Type your explanation here... (Be thorough and include key concepts)"
                            className="w-full p-4 bg-slate-800/40 border border-white/5 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary min-h-[120px] resize-vertical disabled:opacity-50"
                            rows={5}
                        />
                        {!isAnswered && (
                            <button
                                onClick={handleTextSubmit}
                                disabled={!textAnswer.trim()}
                                className="px-6 py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Submit Explanation
                            </button>
                        )}
                        {validationResult && (
                            <div className={`p-4 rounded-xl border ${validationResult.isCorrect ? 'bg-green-500/10 border-green-500/30' : 'bg-yellow-500/10 border-yellow-500/30'}`}>
                                <div className="flex items-start gap-3">
                                    {validationResult.isCorrect ? (
                                        <CheckCircle className="text-green-500 flex-shrink-0 mt-1" size={20} />
                                    ) : (
                                        <HelpCircle className="text-yellow-500 flex-shrink-0 mt-1" size={20} />
                                    )}
                                    <div className="flex-1">
                                        <p className={validationResult.isCorrect ? 'text-green-400' : 'text-yellow-400'}>
                                            {getFeedbackMessage(validationResult)}
                                        </p>
                                        <div className="mt-2 text-sm text-slate-400">
                                            <div>Key concepts found: {validationResult.matchedCount}/{validationResult.totalKeywords}</div>
                                            {validationResult.matchedKeywords && validationResult.matchedKeywords.length > 0 && (
                                                <div className="mt-1">✓ {validationResult.matchedKeywords.join(', ')}</div>
                                            )}
                                        </div>
                                        {question.sample_answer && (
                                            <div className="mt-3 pt-3 border-t border-white/10">
                                                <p className="text-slate-300 text-sm">
                                                    <strong className="text-primary">Sample answer:</strong><br />
                                                    {question.sample_answer}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );

            default:
                return <div className="text-red-400">Unknown question type</div>;
        }
    };

    return (
        <div className="w-full max-w-3xl mx-auto glass-card rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up relative">

            {/* Ambient Glow */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>

            {/* Header */}
            <div className="bg-slate-900/40 p-8 border-b border-white/5 flex flex-col md:flex-row justify-between md:items-center gap-4 relative z-10">
                <div className="flex items-center gap-3">
                    <span className="text-xs font-bold tracking-widest text-slate-400 uppercase bg-slate-800/50 px-3 py-1 rounded-full border border-white/5">
                        Question {questionIndex + 1} / {totalQuestions}
                    </span>
                    <span className="text-xs font-bold tracking-widest text-primary uppercase bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
                        {questionType.replace('-', ' ')}
                    </span>
                </div>
                <div className="relative h-2 w-full md:w-48 bg-slate-800 rounded-full overflow-hidden shadow-inner">
                    <div
                        className="absolute h-full bg-gradient-to-r from-primary to-secondary shadow-[0_0_10px_rgba(99,102,241,0.5)] transition-all duration-700 ease-out rounded-full"
                        style={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
                    />
                </div>
            </div>

            <div className="p-8 md:p-10 relative z-10">
                {/* Question */}
                <h2 className="text-2xl md:text-3xl font-bold text-slate-100 mb-10 leading-tight">
                    <LatexRenderer>{question.question}</LatexRenderer>
                </h2>

                {/* Question Input */}
                {renderQuestionInput()}

                {/* Footer / Actions */}
                <div className="mt-10 pt-8 border-t border-white/5 flex flex-wrap items-center justify-between gap-4">
                    {showHints && question.hint && (
                        <button
                            onClick={() => setShowHint(!showHint)}
                            className="text-sm font-medium text-slate-400 hover:text-primary transition-colors flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5"
                        >
                            <HelpCircle size={18} />
                            {showHint ? 'Hide Hint' : 'Show Hint'}
                        </button>
                    )}
                    {!showHints && <div></div>}

                    {isAnswered && (
                        <div className="flex items-center gap-3">
                            {countdown !== null && settings.autoAdvance && (
                                <button
                                    onClick={() => setCountdownPaused(!countdownPaused)}
                                    className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition-all flex items-center gap-2"
                                    title={countdownPaused ? "Resume countdown" : "Pause countdown"}
                                >
                                    {countdownPaused ? (
                                        <>
                                            <Play size={18} />
                                            <span className="hidden sm:inline">Resume</span>
                                        </>
                                    ) : (
                                        <>
                                            <Pause size={18} />
                                            <span className="hidden sm:inline">Pause</span>
                                        </>
                                    )}
                                </button>
                            )}
                            <button
                                onClick={handleNextClick}
                                className="px-8 py-3.5 bg-white text-slate-900 font-bold text-lg rounded-xl hover:bg-slate-200 transition-all transform hover:scale-105 hover:shadow-xl shadow-white/10 flex items-center gap-2 animate-fade-in relative"
                            >
                                {countdown !== null && settings.autoAdvance && !countdownPaused && (
                                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-primary text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                                        <Clock size={12} />
                                        {countdown}s
                                    </span>
                                )}
                                {countdownPaused && countdown !== null && settings.autoAdvance && (
                                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-yellow-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                                        <Pause size={12} />
                                        Paused
                                    </span>
                                )}
                                Next Question <ArrowRight size={20} />
                            </button>
                        </div>
                    )}
                </div>

                {/* Hint Display */}
                {showHint && showHints && question.hint && (
                    <div className="mt-6 p-5 bg-indigo-900/20 border border-primary/20 rounded-2xl text-sm text-indigo-200 animate-fade-in backdrop-blur-sm flex items-start gap-3">
                        <div className="bg-primary/20 p-2 rounded-lg text-primary">
                            <HelpCircle size={20} />
                        </div>
                        <div className="mt-1">
                            <span className="font-bold block mb-1 text-primary-dark">Hint</span>
                            <LatexRenderer>{question.hint}</LatexRenderer>
                        </div>
                    </div>
                )}

                {/* Explanation Display (after answering) */}
                {isAnswered && question.explanation && (
                    <div className="mt-4 p-5 bg-blue-900/20 border border-blue-500/20 rounded-2xl text-sm animate-fade-in backdrop-blur-sm flex items-start gap-3">
                        <div className="bg-blue-500/20 p-2 rounded-lg text-blue-500">
                            <HelpCircle size={20} />
                        </div>
                        <div className="mt-1 flex-1">
                            <span className="font-bold block mb-1 text-blue-400">Explanation</span>
                            <span className="text-slate-300">
                                <LatexRenderer>{question.explanation}</LatexRenderer>
                            </span>
                        </div>
                    </div>
                )}

                {/* Question Notes */}
                <QuestionNotes questionId={question.id} question={question} />
            </div>
        </div>
    );
}
