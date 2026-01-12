import {useCallback, useEffect, useMemo, useState} from 'react';
import {supabase} from '../lib/supabase';
import questionsData from '../data/Gemini.json';
import gemini from '../data/Gemini.json';
import gpt from '../data/ChatGPT.json';
import grok from '../data/Grok.json';
import perplexity from '../data/Perplexity.json';
import {calculatePartialCredit, validateAnswer} from '../utils/answerValidation';

const STORAGE_KEY = 'exam_prep_progress';
const SESSION_KEY = 'current_quiz_session';
const HISTORY_KEY = 'exam_prep_history';
const DATA_SOURCE_KEY = 'exam_prep_data_source';

// Data source mapping
const DATA_SOURCES = {
    gemini: { name: 'Gemini AI', data: gemini.filter(q => q["type"] === "multiple-choice")},
    gpt: { name: 'ChatGPT', data: gpt.filter(q => q["type"] === "multiple-choice") },
    grok: { name: 'Grok AI', data: grok.filter(q => q["type"] === "multiple-choice") },
    perplexity: { name: 'Perplexity AI', data: perplexity.filter(q => q["type"] === "multiple-choice") }
};

// Shuffle array helper
const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};

// Shuffle options for a question
const shuffleQuestionOptions = (question) => {
    if (question.type !== 'multiple-choice' || !question.options) {
        return question;
    }

    const optionsWithIndex = question.options.map((opt, idx) => ({opt, idx}));
    const shuffled = shuffleArray(optionsWithIndex);

    return {
        ...question,
        options: shuffled.map(item => item.opt),
        correct_option_index: shuffled.findIndex(item => item.idx === question.correct_option_index),
        originalQuestion: question // Store original for reference
    };
};

export function useQuiz() {
    const [quizMode, setQuizMode] = useState('practice');
    const [quizStarted, setQuizStarted] = useState(false);
    const [dataSource, setDataSource] = useState(() => {
        const saved = localStorage.getItem(DATA_SOURCE_KEY);
        return saved && DATA_SOURCES[saved] ? saved : 'gemini';
    });
    const [originalQuestions, setOriginalQuestions] = useState(() => DATA_SOURCES[dataSource || 'gemini'].data);
    const [activeQuestionIds, setActiveQuestionIds] = useState([]); // Store IDs of questions in current quiz
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState({}); // { questionId: selectedAnswer }
    const [validationResults, setValidationResults] = useState({}); // { questionId: validationResult }
    const [history, setHistory] = useState({}); // { questionId: { correct: n, attempts: n, lastSeen: ts } }
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quizSessionId, setQuizSessionId] = useState(null);
    const [shuffleSettings, setShuffleSettings] = useState(() => {
        const saved = localStorage.getItem('shuffle_settings');
        return saved ? JSON.parse(saved) : {
            shuffleQuestions: false,
            shuffleOptions: false
        };
    });
    const [timerRemaining, setTimerRemaining] = useState(null);

    // Load History
    useEffect(() => {
        const savedHistory = localStorage.getItem(HISTORY_KEY);
        if (savedHistory) {
            try {
                setHistory(JSON.parse(savedHistory));
            } catch (e) {
                console.error('Failed to load history', e);
            }
        }
    }, []);

    // Save History
    useEffect(() => {
        if (Object.keys(history).length > 0) {
            localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
        }
    }, [history]);

    // Save Shuffle Settings
    useEffect(() => {
        localStorage.setItem('shuffle_settings', JSON.stringify(shuffleSettings));
    }, [shuffleSettings]);

    // Save Data Source
    useEffect(() => {
        localStorage.setItem(DATA_SOURCE_KEY, dataSource);
    }, [dataSource]);

    // Derive active questions from IDs Logic
    const questions = useMemo(() => {
        if (!quizStarted) return originalQuestions;

        // If we have active IDs, map them to questions (and apply option shuffling if needed)
        if (activeQuestionIds.length > 0) {
            return activeQuestionIds.map(id => {
                const q = originalQuestions.find(oq => oq.id === id);
                if (!q) return null;
                // Apply option shuffle if enabled
                if (shuffleSettings.shuffleOptions) {
                    return shuffleQuestionOptions(q);
                }
                return q;
            }).filter(Boolean);
        }

        // Fallback if no active IDs (should generally not happen if started properly)
        return originalQuestions;
    }, [quizStarted, activeQuestionIds, originalQuestions, shuffleSettings.shuffleOptions]);


    // Load Uploaded Questions / Restore Default
    const loadCustomQuestions = useCallback((customQuestions) => {
        setOriginalQuestions(customQuestions);
    }, []);

    const resetQuestions = useCallback(() => {
        setOriginalQuestions(questionsData);
    }, []);

    // Session Management
    useEffect(() => {
        if (quizStarted && !quizSessionId) {
            const sessionId = Date.now().toString();
            setQuizSessionId(sessionId);
            sessionStorage.setItem(SESSION_KEY, sessionId);
        }
    }, [quizStarted, quizSessionId]);

    // Persistence
    useEffect(() => {
        if (!loading && quizSessionId) {
            const stateToSave = {
                answers,
                validationResults,
                sessionId: quizSessionId,
                timestamp: Date.now(),
                quizStarted,
                quizMode,
                currentQuestionIndex,
                timerRemaining,
                activeQuestionIds
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
        }
    }, [answers, validationResults, loading, quizSessionId, quizStarted, quizMode, currentQuestionIndex, timerRemaining, activeQuestionIds]);

    // Recovery
    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (parsed.sessionId) {
                    setAnswers(parsed.answers || {});
                    setValidationResults(parsed.validationResults || {});
                    setQuizStarted(parsed.quizStarted || false);
                    setQuizMode(parsed.quizMode || 'practice');
                    setCurrentQuestionIndex(parsed.currentQuestionIndex || 0);
                    setQuizSessionId(parsed.sessionId);
                    if (parsed.activeQuestionIds) {
                        setActiveQuestionIds(parsed.activeQuestionIds);
                    }
                    if (parsed.timerRemaining !== undefined) {
                        setTimerRemaining(parsed.timerRemaining);
                    }
                    sessionStorage.setItem(SESSION_KEY, parsed.sessionId);
                }
            } catch (e) {
                console.error('Error loading saved progress:', e);
            }
        }
        setLoading(false);
    }, []);

    // Helper: Calculate Score
    const score = useMemo(() => {
        let s = 0;
        // Check active questions to calculate score?
        // Or check *answered* questions against original?
        // Use active list
        questions.forEach(q => {
            const validation = validationResults[q.id];
            if (validation) {
                s += calculatePartialCredit(validation);
            }
        });
        return Math.round(s * 10) / 10;
    }, [questions, validationResults]);


    // Sync Logic: kept similar but using history logic too?
    const syncProgress = useCallback(async (userId, localAnswers, localScore) => {
        if (!supabase) return;
        try {
            // ... (Simple sync logic for now, keeping it same as before)
            // Note: History is synced to localStorage. Syncing fine-grained history to Supabase 'user_progress'
            // would require schema change. We stick to simple score sync for now.
            await supabase.from('user_progress').upsert({
                user_id: userId,
                answered_questions: localAnswers,
                scores: localScore,
                last_updated: new Date().toISOString()
            });
        } catch (error) {
            console.error('Sync error:', error);
        }
    }, []);

    // Auth Listener
    useEffect(() => {
        if (!supabase) return;
        const {data: {subscription}} = supabase.auth.onAuthStateChange(async (event, session) => {
            const currentUser = session?.user ?? null;
            setUser(currentUser);
            if (currentUser && quizSessionId) {
                const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
                await syncProgress(currentUser.id, saved.answers || {}, score);
            }
        });
        return () => subscription.unsubscribe();
    }, [score, quizSessionId, syncProgress]);


    // Handle Answer with History Update
    const handleAnswer = (questionId, answer) => {
        setAnswers(prev => ({...prev, [questionId]: answer}));

        const question = questions.find(q => q.id === questionId);
        if (question) {
            const result = validateAnswer(question, answer);
            setValidationResults(prev => ({...prev, [questionId]: result}));

            // Update History
            setHistory(prev => {
                const prevStats = prev[questionId] || {correct: 0, attempts: 0, lastSeen: 0};
                const isCorrect = result.isCorrect;
                // Note: partial credit might be considered correct or not?
                // Let's count full correctness for mastery.
                return {
                    ...prev,
                    [questionId]: {
                        correct: prevStats.correct + (isCorrect ? 1 : 0),
                        attempts: prevStats.attempts + 1,
                        lastSeen: Date.now()
                    }
                };
            });
        }
    };

    // Update cloud debounced
    useEffect(() => {
        if (user && !loading && questions.length > 0 && quizSessionId) {
            const timer = setTimeout(() => {
                syncProgress(user.id, answers, score).then(() => {
                });
            }, 1000);
            return () => clearTimeout(timer);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [answers, user, loading, questions.length, quizSessionId, syncProgress]);

    const clearProgress = useCallback(() => {
        localStorage.removeItem(STORAGE_KEY);
        sessionStorage.removeItem(SESSION_KEY);
        setAnswers({});
        setValidationResults({});
        setCurrentQuestionIndex(0);
        setQuizStarted(false);
        setQuizMode('practice');
        setQuizSessionId(null);
        setActiveQuestionIds([]);
        // Do NOT clear history (it's long term)
        if (user && supabase) {
            supabase.from('user_progress').delete().eq('user_id', user.id).then(() => {
            });
        }
    }, [user]);

    const startNewQuiz = useCallback((modeOverride) => {
        setAnswers({});
        setValidationResults({});
        setCurrentQuestionIndex(0);

        const effectiveMode = modeOverride || quizMode;
        if (modeOverride) setQuizMode(modeOverride);

        // Determine Active Questions based on Mode
        let nextQuestions = [...originalQuestions];

        if (effectiveMode === 'challenge') {
            nextQuestions = nextQuestions.filter(q => q.difficulty === 'hard');
        } else if (effectiveMode === 'smart') {
            // Adaptive Logic
            nextQuestions.sort((a, b) => {
                const statsA = history[a.id] || {correct: 0, attempts: 0};
                const statsB = history[b.id] || {correct: 0, attempts: 0};

                // Score: 0 (Unseen), 0-1 (Mastery).
                // We want to prioritize Unseen slightly less than Failed?
                // Or: Failed (0.0) < Unseen (0.3) < Mastered (1.0).
                // Prioritize finding failures.

                const masteryA = statsA.attempts === 0 ? 0.3 : (statsA.correct / statsA.attempts);
                const masteryB = statsB.attempts === 0 ? 0.3 : (statsB.correct / statsB.attempts);

                // Add slight randomness to prevent identical order every time
                return (masteryA + Math.random() * 0.1) - (masteryB + Math.random() * 0.1);
            });
            // Take top N? Or all sorted?
            // Let's keep all but sorted. User can stop anytime.
        }

        // Shuffle if setting enabled OR random mode
        if (shuffleSettings.shuffleQuestions || effectiveMode === 'random') {
            nextQuestions = shuffleArray(nextQuestions);
        }

        setActiveQuestionIds(nextQuestions.map(q => q.id));
        setQuizStarted(true);

        const sessionId = Date.now().toString();
        setQuizSessionId(sessionId);
        sessionStorage.setItem(SESSION_KEY, sessionId);
        localStorage.removeItem(STORAGE_KEY); // Clear progress for new session
    }, [originalQuestions, quizMode, history, shuffleSettings.shuffleQuestions]);

    const changeDataSource = useCallback((newSource) => {
        if (DATA_SOURCES[newSource]) {
            setDataSource(newSource);
            setOriginalQuestions(DATA_SOURCES[newSource].data);
            // Clear current quiz state when switching sources
            setAnswers({});
            setValidationResults({});
            setCurrentQuestionIndex(0);
            setQuizStarted(false);
            setActiveQuestionIds([]);
        }
    }, []);

    return {
        questions,
        currentQuestionIndex,
        setCurrentQuestionIndex,
        answers,
        validationResults,
        handleAnswer,
        score,
        user,
        loading,
        quizMode,
        setQuizMode,
        quizStarted,
        setQuizStarted,
        clearProgress,
        startNewQuiz,
        shuffleSettings,
        setShuffleSettings,
        loadCustomQuestions,
        resetQuestions,
        timerRemaining,
        setTimerRemaining,
        history,
        dataSource,
        changeDataSource,
        availableDataSources: DATA_SOURCES
    };
}
