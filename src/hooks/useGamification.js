import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const BADGES = [
    { id: 'first_win', name: 'First Steps', description: 'Complete your first quiz', icon: '🎯' },
    { id: 'perfect_score', name: 'Perfectionist', description: 'Get 100% on a quiz', icon: '🌟' },
    { id: 'speed_demon', name: 'Speed Demon', description: 'Complete time mode with > 10s left', icon: '⚡' },
    { id: 'streak_3', name: 'On Fire', description: '3 Day Streak', icon: '🔥' },
    { id: 'scholar', name: 'Scholar', description: 'Answer 50 questions total', icon: '🎓' },
];

export function useGamification() {
    const [gamificationState, setGamificationState] = useState(() => {
        const saved = localStorage.getItem('gamification_state');
        return saved ? JSON.parse(saved) : {
            badges: [], // IDs of unlocked badges
            streak: 0,
            lastLogin: null,
            totalQuestionsAnswered: 0
        };
    });

    useEffect(() => {
        localStorage.setItem('gamification_state', JSON.stringify(gamificationState));
    }, [gamificationState]);

    const checkStreak = () => {
        const today = new Date().toDateString();
        const last = gamificationState.lastLogin;

        if (last === today) return; // Already logged today

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        let newStreak = gamificationState.streak;
        if (last === yesterday.toDateString()) {
            newStreak++;
            toast.success(`🔥 ${newStreak} Day Streak!`);
        } else {
            newStreak = 1; // Reset or start
        }

        setGamificationState(prev => ({
            ...prev,
            streak: newStreak,
            lastLogin: today
        }));

        // Check streak badge
        if (newStreak >= 3) unlockBadge('streak_3');
    };

    const unlockBadge = (badgeId) => {
        setGamificationState(prev => {
            if (prev.badges.includes(badgeId)) return prev; // Already unlocked

            const badge = BADGES.find(b => b.id === badgeId);
            if (badge) {
                toast(`${badge.icon} Badge Unlocked: ${badge.name}!`, {
                    style: {
                        background: '#334155',
                        color: '#fff',
                        border: '2px solid #f59e0b'
                    },
                    duration: 4000
                });
            }
            return { ...prev, badges: [...prev.badges, badgeId] };
        });
    };

    const updateProgress = (score, total, mode, answersCount) => {
        setGamificationState(prev => {
            const newTotal = prev.totalQuestionsAnswered + answersCount;

            // Check badges in a separate timeout to avoid state update conflicts or just check logic here
            if (newTotal >= 50 && !prev.badges.includes('scholar')) {
                setTimeout(() => unlockBadge('scholar'), 500);
            }

            return { ...prev, totalQuestionsAnswered: newTotal };
        });

        setTimeout(() => {
            unlockBadge('first_win');
            if (score === total) unlockBadge('perfect_score');
        }, 100);
    };

    // Initialize streak on mount
    useEffect(() => {
        checkStreak();
    }, []);

    return {
        gamificationState,
        unlockBadge,
        updateProgress,
        badgesList: BADGES
    };
}
