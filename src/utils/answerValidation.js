/**
 * Validates user answers based on question type
 */

/**
 * Normalize text for comparison
 */
export function normalizeText(text, caseSensitive = false) {
    if (!text) return '';
    let normalized = text.trim();
    if (!caseSensitive) {
        normalized = normalized.toLowerCase();
    }
    // Remove extra spaces
    normalized = normalized.replace(/\s+/g, ' ');
    return normalized;
}

/**
 * Check if answer contains required keywords
 */
export function checkKeywords(userAnswer, keywords, minRequired = 1, caseSensitive = false) {
    const normalized = normalizeText(userAnswer, caseSensitive);

    let matchedCount = 0;
    const matchedKeywords = [];

    keywords.forEach(keyword => {
        const normalizedKeyword = normalizeText(keyword, caseSensitive);
        if (normalized.includes(normalizedKeyword)) {
            matchedCount++;
            matchedKeywords.push(keyword);
        }
    });

    return {
        isCorrect: matchedCount >= minRequired,
        matchedCount,
        requiredCount: minRequired,
        matchedKeywords,
        totalKeywords: keywords.length,
        percentage: Math.round((matchedCount / keywords.length) * 100)
    };
}

/**
 * Validate answer based on question type
 */
export function validateAnswer(question, userAnswer) {
    const type = question.type || 'multiple-choice';

    switch (type) {
        case 'multiple-choice':
            return {
                isCorrect: userAnswer === question.correct_option_index,
                type: 'multiple-choice',
                correctAnswer: question.options?.[question.correct_option_index] || 'N/A'
            };

        case 'true-false':
            return {
                isCorrect: userAnswer === question.correct_answer,
                type: 'true-false',
                correctAnswer: question.correct_answer
            };

        case 'short-answer': {
            const shortResult = checkKeywords(
                userAnswer,
                question.correct_keywords || [],
                question.min_keywords_required || 1,
                question.case_sensitive || false
            );
            return {
                ...shortResult,
                type: 'short-answer',
                correctAnswer: question.correct_answer || 'See explanation',
                userAnswer: userAnswer
            };
        }

        case 'explain': {
            const explainResult = checkKeywords(
                userAnswer,
                question.correct_keywords || [],
                question.min_keywords_required || 2,
                question.case_sensitive || false
            );
            return {
                ...explainResult,
                type: 'explain',
                correctAnswer: question.sample_answer || 'See explanation',
                userAnswer: userAnswer
            };
        }

        default:
            return {
                isCorrect: false,
                type: 'unknown',
                error: 'Unknown question type'
            };
    }
}

/**
 * Get feedback message based on validation result
 */
export function getFeedbackMessage(result) {
    if (result.type === 'multiple-choice' || result.type === 'true-false') {
        return result.isCorrect
            ? 'Correct! Great job! 🎉'
            : 'Not quite right. Try again! 💪';
    }

    if (result.type === 'short-answer' || result.type === 'explain') {
        if (result.isCorrect) {
            return `Excellent! You included ${result.matchedCount} key concepts. 🎉`;
        } else {
            const needed = result.requiredCount - result.matchedCount;
            return `You're on the right track! Include ${needed} more key concept${needed > 1 ? 's' : ''} for full credit. (${result.matchedCount}/${result.requiredCount} found)`;
        }
    }

    return 'Answer submitted';
}

/**
 * Calculate partial credit for open-ended questions
 */
export function calculatePartialCredit(result) {
    if (result.type === 'short-answer' || result.type === 'explain') {
        // Full credit if all requirements met
        if (result.isCorrect) return 1.0;

        // Partial credit based on percentage of keywords found
        // Minimum 20% credit if any keywords found
        if (result.matchedCount > 0) {
            return Math.max(0.2, result.percentage / 100);
        }

        return 0;
    }

    // Binary for multiple choice and true/false
    return result.isCorrect ? 1.0 : 0;
}

