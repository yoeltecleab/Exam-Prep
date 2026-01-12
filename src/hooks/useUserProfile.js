import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useUserProfile(user) {
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState(null);
    const [customDecks, setCustomDecks] = useState([]);
    const [stats, setStats] = useState({
        totalQuizzes: 0,
        averageScore: 0,
        questionsAnswered: 0,
        streak: 0
    });

    // Load custom decks from localStorage
    useEffect(() => {
        const savedDecks = localStorage.getItem('custom_decks');
        if (savedDecks) {
            try {
                setCustomDecks(JSON.parse(savedDecks));
            } catch (e) {
                console.error('Failed to parse custom decks', e);
            }
        }
    }, []);

    // Sync custom decks to localStorage
    useEffect(() => {
        localStorage.setItem('custom_decks', JSON.stringify(customDecks));
    }, [customDecks]);

    // Load user profile and stats
    useEffect(() => {
        async function loadProfile() {
            if (!user) {
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                // 1. Get gamification stats from local storage (or sync from Supabase if we implemented that)
                // For now, we'll try to get from localStorage 'gamification_state' which useGamification uses
                const savedGamification = localStorage.getItem('gamification_state');
                if (savedGamification) {
                    const gameStats = JSON.parse(savedGamification);
                    setStats({
                        totalQuizzes: gameStats.totalQuizzes || 0,
                        averageScore: 0, // Not currently tracked in gamification, might need to add or calculate
                        questionsAnswered: gameStats.totalQuestionsAnswered || 0,
                        streak: gameStats.currentStreak || 0
                    });
                }

                // 2. We could fetch more from Supabase if available
                // const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
                // if (data) setProfile(data);

                setProfile({
                    email: user.email,
                    lastSignIn: user.last_sign_in_at,
                    id: user.id
                });

            } catch (error) {
                console.error('Error loading profile:', error);
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, [user]);

    const createDeck = useCallback((name, questionIds) => {
        const newDeck = {
            id: crypto.randomUUID(),
            name,
            questionIds,
            createdAt: new Date().toISOString(),
            lastUsed: null
        };
        setCustomDecks(prev => [...prev, newDeck]);
        return newDeck;
    }, []);

    const deleteDeck = useCallback((deckId) => {
        setCustomDecks(prev => prev.filter(d => d.id !== deckId));
    }, []);

    const updateDeck = useCallback((deckId, updates) => {
        setCustomDecks(prev => prev.map(d => d.id === deckId ? { ...d, ...updates } : d));
    }, []);

    return {
        profile,
        stats,
        customDecks,
        createDeck,
        deleteDeck,
        updateDeck,
        loading
    };
}
