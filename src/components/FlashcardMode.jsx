import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, RotateCcw, Brain, ChevronRight, ChevronLeft } from 'lucide-react';
import { useQuiz } from '../hooks/useQuiz';

// Simple Leitner System implementation
// Box 1: Every day, Box 2: Every 3 days, Box 3: Weekly, etc.
const BOX_INTERVALS = [0, 1, 3, 7, 14, 30];

export default function FlashcardMode() {
    const { questions } = useQuiz();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [direction, setDirection] = useState(0);
    const [boxData, setBoxData] = useState(() => {
        const saved = localStorage.getItem('flashcard_progress');
        return saved ? JSON.parse(saved) : {}; // { questionId: boxIndex }
    });

    // Filter questions that are "due" would go here in a full app
    // For now we just cycle through them all, or maybe sorted by box index (hardest first)
    // Let's sort by box index (ascending -> low box = needs practice)
    const [sortedQuestions, setSortedQuestions] = useState([]);

    useEffect(() => {
        const sorted = [...questions].sort((a, b) => {
            const boxA = boxData[a.id] || 0;
            const boxB = boxData[b.id] || 0;
            return boxA - boxB;
        });
        setSortedQuestions(sorted);
    }, [questions, boxData]);

    useEffect(() => {
        localStorage.setItem('flashcard_progress', JSON.stringify(boxData));
    }, [boxData]);

    const currentCard = sortedQuestions[currentIndex];

    // Card flip animation variants
    const variants = {
        enter: (d) => ({ x: d > 0 ? 300 : -300, opacity: 0, scale: 0.8 }),
        center: { x: 0, opacity: 1, scale: 1 },
        exit: (d) => ({ x: d > 0 ? -300 : 300, opacity: 0, scale: 0.8 })
    };

    const handleRating = (known) => {
        if (!currentCard) return;

        const currentBox = boxData[currentCard.id] || 0;
        let nextBox;

        if (known) {
            // Promote
            nextBox = Math.min(currentBox + 1, BOX_INTERVALS.length - 1);
        } else {
            // Reset to box 0
            nextBox = 0;
        }

        setBoxData(prev => ({ ...prev, [currentCard.id]: nextBox }));

        // Move to next card
        setDirection(known ? 1 : -1);
        setIsFlipped(false);
        setTimeout(() => {
            setCurrentIndex(prev => (prev + 1) % sortedQuestions.length);
        }, 200);
    };

    const handleFlip = () => setIsFlipped(!isFlipped);

    if (sortedQuestions.length === 0) return <div>Loading...</div>;

    return (
        <div className="flex flex-col items-center justify-start min-h-[80vh] w-full max-w-4xl mx-auto pt-8">
            <div className="mb-8 text-center">
                <h2 className="text-3xl font-bold flex items-center justify-center gap-3 text-white">
                    <Brain className="text-pink-500" size={32} />
                    Flashcards
                </h2>
                <p className="text-slate-400 mt-2">Spaced Repetition: Box {boxData[currentCard?.id] || 0 + 1}</p>
            </div>

            <div className="relative w-full max-w-xl h-96 perspective-1000">
                <AnimatePresence custom={direction} mode="wait">
                    <motion.div
                        key={currentCard?.id}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.3 }}
                        className="w-full h-full relative cursor-pointer group"
                        onClick={handleFlip}
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        {/* Front */}
                        <motion.div
                            className="absolute inset-0 backface-hidden bg-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center shadow-2xl border border-white/10"
                            animate={{ rotateX: isFlipped ? 180 : 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <span className="text-xs uppercase tracking-widest text-slate-500 font-bold mb-4">Question</span>
                            <div className="text-2xl text-center font-medium leading-relaxed">{currentCard?.question}</div>
                            <div className="mt-8 text-slate-500 text-sm flex items-center gap-2">
                                <RotateCcw size={14} /> Tap to flip
                            </div>
                        </motion.div>

                        {/* Back */}
                        <motion.div
                            className="absolute inset-0 backface-hidden bg-indigo-900 rounded-3xl p-8 flex flex-col items-center justify-center shadow-2xl border border-indigo-500/30"
                            initial={{ rotateX: 180 }}
                            animate={{ rotateX: isFlipped ? 0 : 180 }}
                            transition={{ duration: 0.6 }}
                        >
                            <span className="text-xs uppercase tracking-widest text-indigo-300 font-bold mb-4">Answer</span>
                            <div className="text-xl text-center leading-relaxed">
                                {currentCard?.type === 'multiple-choice' ? (
                                    currentCard.options[currentCard.correct_option_index]
                                ) : (
                                    currentCard?.correct_answer || "See explanation"
                                )}
                            </div>
                            {currentCard?.explanation && (
                                <div className="mt-6 p-4 bg-black/20 rounded-xl text-sm text-indigo-200">
                                    {currentCard.explanation}
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Controls */}
            <div className="mt-10 flex gap-6 w-full max-w-md justify-center">
                <button
                    onClick={(e) => { e.stopPropagation(); handleRating(false); }}
                    className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 text-red-400 rounded-2xl font-bold flex flex-col items-center gap-1 transition-all hover:scale-105 active:scale-95"
                >
                    <X size={24} />
                    Don't Know (Box 0)
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); handleRating(true); }}
                    className="flex-1 py-4 bg-slate-800 hover:bg-emerald-900/30 text-emerald-400 rounded-2xl font-bold flex flex-col items-center gap-1 transition-all hover:scale-105 active:scale-95"
                >
                    <Check size={24} />
                    Known (Promote)
                </button>
            </div>

            <div className="mt-6 text-slate-500 text-sm">
                Card {currentIndex + 1} of {sortedQuestions.length}
            </div>
        </div>
    );
}
