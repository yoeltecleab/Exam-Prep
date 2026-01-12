/**
 * Sound effects utility for quiz feedback
 */

// Create audio context for better control
let audioContext = null;

const initAudioContext = () => {
  if (!audioContext && typeof window !== 'undefined') {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioContext;
};

/**
 * Play a correct answer sound (cheerful ascending melody)
 */
export const playCorrectSound = () => {
  try {
    const context = initAudioContext();
    if (!context) return;

    // Cheerful ascending melody: C-E-G (major triad)
    const notes = [
      { freq: 523.25, start: 0, duration: 0.15 },      // C5
      { freq: 659.25, start: 0.12, duration: 0.15 },   // E5
      { freq: 783.99, start: 0.24, duration: 0.25 }    // G5
    ];

    notes.forEach(note => {
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      oscillator.frequency.value = note.freq;
      oscillator.type = 'sine';

      const startTime = context.currentTime + note.start;
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.25, startTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + note.duration);

      oscillator.start(startTime);
      oscillator.stop(startTime + note.duration);
    });
  } catch (error) {
    console.warn('Could not play correct sound:', error);
  }
};

/**
 * Play an incorrect answer sound (sad beep)
 */
export const playIncorrectSound = () => {
  try {
    const context = initAudioContext();
    if (!context) return;

    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);

    // Sad descending tone
    oscillator.frequency.setValueAtTime(300, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(150, context.currentTime + 0.3);
    oscillator.type = 'sawtooth';

    // Envelope
    gainNode.gain.setValueAtTime(0, context.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.2, context.currentTime + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.3);

    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + 0.3);
  } catch (error) {
    console.warn('Could not play incorrect sound:', error);
  }
};

/**
 * Play a completion sound (fanfare)
 */
export const playCompletionSound = () => {
  try {
    const context = initAudioContext();
    if (!context) return;

    const notes = [523.25, 659.25, 783.99]; // C, E, G
    let time = context.currentTime;

    notes.forEach((freq, index) => {
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      oscillator.frequency.value = freq;
      oscillator.type = 'sine';

      const startTime = time + (index * 0.15);
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);

      oscillator.start(startTime);
      oscillator.stop(startTime + 0.4);
    });
  } catch (error) {
    console.warn('Could not play completion sound:', error);
  }
};

