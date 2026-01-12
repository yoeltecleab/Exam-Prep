import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useQuiz } from './hooks/useQuiz';
import { useSpacedRepetition } from './hooks/useSpacedRepetition';
import Navbar from './components/layout/Navbar';
import QuizModeSelector from './components/QuizModeSelector';
import QuestionCard from './components/QuestionCard';
import Statistics from './components/Statistics';
import ReviewMode from './components/ReviewMode';
import QuestionUploader from './components/QuestionUploader';
import QuestionBrowser from './components/QuestionBrowser';
import Timer from './components/Timer';
import Settings from './components/Settings';
import PerformanceTracker from './components/PerformanceTracker';
import StudySessionPlanner from './components/StudySessionPlanner';
import { useState, useEffect } from 'react';
import { showConfirm, showSuccess, showInfo } from './utils/notifications';
import { Trophy, BookOpen, RotateCcw, ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { playCompletionSound } from './utils/sounds';
import FlashcardMode from './components/FlashcardMode';
import AnalyticsView from './components/AnalyticsView';
import { useGamification } from './hooks/useGamification';
import Leaderboard from './components/Leaderboard';
import InstallPWA from './components/InstallPWA';

import UserProfile from './components/UserProfile';
import allQuestions from './data/Gemini.json';

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const gamification = useGamification();
  const spacedRepetition = useSpacedRepetition();
  const hookProps = useQuiz(); // Lifted state
  const {
    questions,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    answers,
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
    dataSource,
    changeDataSource,
    availableDataSources,
  } = hookProps;

  // Local UI state
  const [showSettings, setShowSettings] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [showBrowser, setShowBrowser] = useState(false);
  const [timerActive, setTimerActive] = useState(false);
  const [timerRemaining, setTimerRemaining] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('quiz_settings');
    return saved ? JSON.parse(saved) : { soundEnabled: true, autoAdvance: true };
  });

  // Settings persistence
  useEffect(() => {
    localStorage.setItem('quiz_settings', JSON.stringify(settings));
  }, [settings]);

  // Derived state
  const isFinished = currentQuestionIndex >= questions.length;
  const currentQuestion = questions[currentQuestionIndex];
  const isCurrentAnswered = currentQuestion && answers[currentQuestion.id] !== undefined;
  const canGoNext = isCurrentAnswered || isFinished;
  const canGoPrev = currentQuestionIndex > 0;

  // Effects
  useEffect(() => {
    if (isFinished && quizStarted && settings.soundEnabled) {
      playCompletionSound();
    }
    if (isFinished && quizStarted) {
      gamification.updateProgress(score, questions.length, quizMode, Object.keys(answers).length);
    }
  }, [isFinished, quizStarted, settings.soundEnabled, gamification, score, questions.length, quizMode, answers]);

  // Redirect to quiz if started and not there
  useEffect(() => {
    if (quizStarted && !isFinished && location.pathname === '/') {
      navigate('/quiz');
    }
  }, [quizStarted, isFinished, location.pathname, navigate]);

  // Handlers
  const handleTimeUp = () => {
    if (currentQuestion && !answers[currentQuestion.id]) {
      handleAnswer(currentQuestion.id, -1);
    }
    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setTimerActive(true);
      } else {
        setTimerActive(false);
      }
    }, 500);
  };

  const handleNextQuestion = () => {
    if (canGoNext && currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      if (quizMode === 'timed') setTimerActive(true);
    }
  };

  const handlePrevQuestion = () => {
    if (canGoPrev) {
      setCurrentQuestionIndex((prev) => prev - 1);
      if (quizMode === 'timed') setTimerActive(false);
    }
  };

  const handlePauseToggle = () => {
    setIsPaused(!isPaused);
    if (quizMode === 'timed') setTimerActive(isPaused);
    if (!isPaused) showInfo('Quiz paused');
  };

  const handleClear = () => {
    showConfirm('Clear all progress? This cannot be undone.', () => {
      clearProgress();
      navigate('/');
      showSuccess('Progress cleared');
    });
  };

  const handleNewQuiz = () => {
    showConfirm('Start new quiz? Current progress will be lost.', () => {
      startNewQuiz();
      navigate('/quiz');
      showSuccess('New quiz started');
    });
  };

  const handleStartDeck = (deck) => {
    const deckQuestions = allQuestions.filter(q => deck.questionIds.includes(q.id));
    if (deckQuestions.length === 0) {
      showInfo('Deck is empty or questions not found.');
      return;
    }
    loadCustomQuestions(deckQuestions);
    setQuizMode('practice');
    setQuizStarted(true);
    navigate('/quiz');
    showSuccess(`Started deck: ${deck.name}`);
  };

  const handleLeaderboard = () => {
    navigate('/leaderboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 selection:bg-primary/30 relative overflow-hidden font-sans">
      <Toaster position="top-center" toastOptions={{ className: 'font-sans', style: { borderRadius: '12px', fontWeight: '600' } }} />

      {/* Background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1.5s' }}></div>
      </div>

      <Navbar
        user={user}
        quizStarted={quizStarted}
        isFinished={isFinished}
        isPaused={isPaused}
        onPause={handlePauseToggle}
        onSettings={() => setShowSettings(true)}
        onStats={() => navigate('/stats')}
        onLeaderboard={handleLeaderboard}
        onProfile={() => navigate('/profile')}
        onPerformance={() => navigate('/performance')}
        onPlanner={() => navigate('/planner')}
        onClear={handleClear}
        onBrowse={() => setShowBrowser(true)}
        onUpload={() => setShowUploader(true)}
        questionsCount={questions.length}
        answersCount={Object.keys(answers).length}
      />

      {/* Modals */}
      {showSettings && (
        <Settings
          settings={settings}
          shuffleSettings={shuffleSettings}
          dataSource={dataSource}
          availableDataSources={availableDataSources}
          onSettingsChange={setSettings}
          onShuffleChange={setShuffleSettings}
          onDataSourceChange={changeDataSource}
          onClose={() => setShowSettings(false)}
        />
      )}
      {showUploader && (
        <QuestionUploader
          questions={questions}
          onQuestionsLoaded={(q) => { loadCustomQuestions(q); setShowUploader(false); showSuccess('Questions loaded!'); }}
          onClose={() => setShowUploader(false)}
        />
      )}
      {showBrowser && <QuestionBrowser questions={questions} onClose={() => setShowBrowser(false)} />}

      {/* Pause Overlay */}
      {isPaused && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-8 max-w-md w-full text-center">
            <Pause size={48} className="text-primary mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-2">Paused</h2>
            <div className="space-y-3 mt-6">
              <button
                onClick={handlePauseToggle}
                className="w-full px-6 py-3 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Play size={20} /> Resume
              </button>
              <button
                onClick={() => {
                  setIsPaused(false);
                  setQuizStarted(false);
                  setCurrentQuestionIndex(0);
                  navigate('/');
                }}
                className="w-full px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition-all"
              >
                Exit to Menu
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="relative z-10 pt-20 pb-12 px-4 sm:px-6 max-w-5xl mx-auto min-h-screen flex flex-col">
        <Routes>
          <Route path="/" element={
            <div className="flex-1 flex items-center justify-center">
              <QuizModeSelector
                onSelectMode={setQuizMode}
                onReset={resetQuestions}
                dataSourceName={availableDataSources?.[dataSource]?.name}
                onStart={(mode) => {
                  startNewQuiz(mode);
                  if (mode === 'timed') setTimerRemaining(30);
                  navigate('/quiz');
                }}
              />
            </div>
          } />
          <Route path="/quiz" element={quizStarted && !isFinished ? (
            <div className="w-full animate-fade-in-up">
              <div className="mb-6 flex justify-between items-end">
                <div>
                  <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">Quiz In Progress</h1>
                  <p className="text-slate-400">Question {currentQuestionIndex + 1} of {questions.length}</p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 font-bold uppercase">Score</div>
                  <div className="text-3xl font-mono text-primary font-bold">{score}</div>
                </div>
              </div>
              {quizMode === 'timed' && (
                <div className="mb-6">
                  <Timer remainingTime={timerRemaining} isActive={timerActive && currentQuestion && !answers[currentQuestion.id]} onTimeUp={handleTimeUp} onTick={setTimerRemaining} />
                </div>
              )}
              <QuestionCard
                question={currentQuestion}
                questionIndex={currentQuestionIndex}
                totalQuestions={questions.length}
                selectedOption={answers[currentQuestion?.id]}
                onAnswer={(qId, optIdx) => { handleAnswer(qId, optIdx); if (quizMode === 'timed') setTimerActive(false); }}
                onNext={handleNextQuestion}
                showHints={quizMode !== 'timed' && quizMode !== 'challenge'}
                settings={settings}
                canGoNext={canGoNext}
              />
              <div className="flex justify-between mt-6">
                <button onClick={handlePrevQuestion} disabled={!canGoPrev} className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 transition-colors flex items-center gap-2">
                  <ChevronLeft /> Prev
                </button>
                <button onClick={handleNextQuestion} disabled={!canGoNext} className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark disabled:opacity-50 transition-colors flex items-center gap-2">
                  Next <ChevronRight />
                </button>
              </div>
            </div>
          ) : isFinished ? (
            <div className="w-full max-w-4xl animate-fade-in-up text-center mx-auto">
              <div className="glass-card p-10 rounded-3xl mb-8">
                <Trophy size={64} className="text-yellow-400 mx-auto mb-4" />
                <h2 className="text-4xl font-bold mb-4">Quiz Completed!</h2>
                <div className="text-6xl font-mono font-bold text-primary mb-2">{score} / {questions.length}</div>
                <div className="text-2xl text-slate-400 mb-8">{Math.round((score / questions.length) * 100)}% Accuracy</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto">
                  <button
                    onClick={() => navigate('/review')}
                    className="px-6 py-3 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <BookOpen /> Review Answers
                  </button>
                  <button
                    onClick={handleNewQuiz}
                    className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <RotateCcw /> New Quiz
                  </button>
                </div>
              </div>
              <Statistics answers={answers} questions={questions} />
            </div>
          ) : <Navigate to="/" />} />
          <Route path="/review" element={<ReviewMode questions={questions} answers={answers} onClose={() => navigate(isFinished ? '/quiz' : '/')} />} />
          <Route path="/stats" element={
            <div className="relative pt-8">
              <button
                onClick={() => navigate(-1)}
                className="fixed top-24 right-4 p-3 bg-slate-800/90 hover:bg-slate-700 text-white rounded-xl z-30 backdrop-blur-md transition-all shadow-lg border border-white/10"
                title="Close"
              >
                <X size={20} />
              </button>
              <AnalyticsView answers={answers} questions={questions} gamification={gamification} />
            </div>
          } />
          <Route path="/performance" element={
            <div className="relative pt-8">
              <button
                onClick={() => navigate(-1)}
                className="fixed top-24 right-4 p-3 bg-slate-800/90 hover:bg-slate-700 text-white rounded-xl z-30 backdrop-blur-md transition-all shadow-lg border border-white/10"
                title="Close"
              >
                <X size={20} />
              </button>
              <PerformanceTracker history={hookProps.history || {}} questions={questions} srData={spacedRepetition.srData} />
            </div>
          } />
          <Route path="/planner" element={
            <div className="relative pt-8">
              <button
                onClick={() => navigate(-1)}
                className="fixed top-24 right-4 p-3 bg-slate-800/90 hover:bg-slate-700 text-white rounded-xl z-30 backdrop-blur-md transition-all shadow-lg border border-white/10"
                title="Close"
              >
                <X size={20} />
              </button>
              <StudySessionPlanner />
            </div>
          } />
          <Route path="/flashcards" element={<FlashcardMode />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/profile" element={<UserProfile user={user} questions={allQuestions} onStartDeck={handleStartDeck} />} />
        </Routes>
      </main>

      {/* PWA Install Prompt */}
      <InstallPWA />
    </div>
  );
}

export default App;
