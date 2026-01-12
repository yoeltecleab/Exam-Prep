import { useState, useEffect, useCallback } from 'react';

/**
 * Spaced Repetition Hook using SM-2 Algorithm
 * Optimizes learning by showing questions at optimal intervals
 */

const STORAGE_KEY = 'spaced_repetition_data';

// SM-2 Algorithm implementation
function calculateNextReview(quality, easeFactor, interval, repetitions) {
  // quality: 0-5 (0 = complete blackout, 5 = perfect response)
  // easeFactor: minimum 1.3
  // interval: days until next review
  // repetitions: number of consecutive correct responses

  let newEaseFactor = Math.max(1.3, easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  let newInterval = interval;
  let newRepetitions = repetitions;

  if (quality < 3) {
    // Wrong answer - reset
    newRepetitions = 0;
    newInterval = 1;
  } else {
    // Correct answer
    newRepetitions = repetitions + 1;
    if (newRepetitions === 1) {
      newInterval = 1;
    } else if (newRepetitions === 2) {
      newInterval = 6;
    } else {
      newInterval = Math.round(interval * newEaseFactor);
    }
  }

  return {
    easeFactor: newEaseFactor,
    interval: newInterval,
    repetitions: newRepetitions,
    nextReview: Date.now() + newInterval * 24 * 60 * 60 * 1000
  };
}

export function useSpacedRepetition() {
  const [srData, setSrData] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  });

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(srData));
  }, [srData]);

  // Record a review
  const recordReview = useCallback((questionId, wasCorrect) => {
    setSrData(prev => {
      const existing = prev[questionId] || {
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0,
        nextReview: Date.now(),
        totalReviews: 0,
        lastReview: null
      };

      // Convert correctness to quality (0-5 scale)
      // We'll use a simple mapping: wrong = 2, correct = 5
      const quality = wasCorrect ? 5 : 2;

      const updated = calculateNextReview(
        quality,
        existing.easeFactor,
        existing.interval,
        existing.repetitions
      );

      return {
        ...prev,
        [questionId]: {
          ...updated,
          totalReviews: existing.totalReviews + 1,
          lastReview: Date.now()
        }
      };
    });
  }, []);

  // Get questions that are due for review
  const getDueQuestions = useCallback((allQuestionIds) => {
    const now = Date.now();
    return allQuestionIds.filter(id => {
      const data = srData[id];
      if (!data) return true; // Never reviewed = due
      return data.nextReview <= now;
    });
  }, [srData]);

  // Get next review date for a question
  const getNextReviewDate = useCallback((questionId) => {
    const data = srData[questionId];
    return data ? new Date(data.nextReview) : new Date();
  }, [srData]);

  // Get mastery level (0-100)
  const getMasteryLevel = useCallback((questionId) => {
    const data = srData[questionId];
    if (!data || data.totalReviews === 0) return 0;

    // Base mastery on repetitions and interval
    const repetitionScore = Math.min(data.repetitions * 20, 60);
    const intervalScore = Math.min(data.interval / 30 * 40, 40);

    return Math.round(repetitionScore + intervalScore);
  }, [srData]);

  // Get statistics
  const getStatistics = useCallback(() => {
    const questionIds = Object.keys(srData);
    const now = Date.now();

    const due = questionIds.filter(id => srData[id].nextReview <= now).length;
    const mastered = questionIds.filter(id => srData[id].repetitions >= 3).length;
    const total = questionIds.length;

    return { due, mastered, total, learning: total - mastered };
  }, [srData]);

  // Reset data for a specific question
  const resetQuestion = useCallback((questionId) => {
    setSrData(prev => {
      const { [questionId]: removed, ...rest } = prev;
      return rest;
    });
  }, []);

  // Reset all data
  const resetAll = useCallback(() => {
    setSrData({});
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    recordReview,
    getDueQuestions,
    getNextReviewDate,
    getMasteryLevel,
    getStatistics,
    resetQuestion,
    resetAll,
    srData
  };
}

