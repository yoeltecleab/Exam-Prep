import { useEffect } from 'react';

/**
 * Global keyboard shortcuts hook
 * Provides shortcuts for common actions in the app
 */

const SHORTCUTS = {
  'n': 'Next question',
  'p': 'Previous question',
  'h': 'Toggle hint',
  's': 'Submit answer',
  'Escape': 'Close modal/Pause',
  'r': 'Review mode',
  'b': 'Browse questions',
  '1-4': 'Select option (multiple choice)',
  'Space': 'Pause/Resume',
};

export function useKeyboardShortcuts({
  onNext,
  onPrev,
  onToggleHint,
  onSubmit,
  onPause,
  onEscape,
  onSelectOption,
  isEnabled = true,
  isQuizActive = false
}) {
  useEffect(() => {
    if (!isEnabled) return;

    const handleKeyDown = (e) => {
      // Ignore if user is typing in an input/textarea
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      // Prevent default for our shortcuts
      const key = e.key.toLowerCase();

      switch (key) {
        case 'n':
        case 'arrowright':
          e.preventDefault();
          onNext?.();
          break;

        case 'p':
        case 'arrowleft':
          e.preventDefault();
          onPrev?.();
          break;

        case 'h':
          e.preventDefault();
          onToggleHint?.();
          break;

        case 's':
        case 'enter':
          if (isQuizActive) {
            e.preventDefault();
            onSubmit?.();
          }
          break;

        case ' ':
          if (isQuizActive) {
            e.preventDefault();
            onPause?.();
          }
          break;

        case 'escape':
          e.preventDefault();
          onEscape?.();
          break;

        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
          if (isQuizActive) {
            e.preventDefault();
            const optionIndex = parseInt(key) - 1;
            onSelectOption?.(optionIndex);
          }
          break;

        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEnabled, isQuizActive, onNext, onPrev, onToggleHint, onSubmit, onPause, onEscape, onSelectOption]);

  return SHORTCUTS;
}

/**
 * Keyboard shortcuts help component
 */
export function KeyboardShortcutsHelp({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="glass-card rounded-3xl w-full max-w-md p-6 animate-fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white">Keyboard Shortcuts</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3">
          {Object.entries(SHORTCUTS).map(([key, description]) => (
            <div key={key} className="flex items-center justify-between py-2 border-b border-white/5">
              <span className="text-slate-300">{description}</span>
              <kbd className="px-3 py-1 bg-slate-800 border border-white/10 rounded-lg text-sm font-mono text-primary">
                {key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <p className="text-sm text-blue-300">
            <strong>Tip:</strong> Shortcuts are disabled when typing in input fields.
          </p>
        </div>
      </div>
    </div>
  );
}

