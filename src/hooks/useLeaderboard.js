import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

/**
 * Hook to fetch top scores for the leaderboard.
 * Returns an array of { user_id, display_name, score, streak, updated_at }.
 */
export function useLeaderboard() {
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!supabase) {
            setError('Supabase client not initialized');
            setLoading(false);
            return;
        }
        const fetchLeaderboard = async () => {
            try {
                const { data, error } = await supabase
                    .from('leaderboard')
                    .select('user_id, display_name, score, streak, updated_at')
                    .order('score', { ascending: false })
                    .limit(10);
                if (error) throw error;
                setLeaderboard(data);
            } catch (e) {
                console.error('Error fetching leaderboard:', e);
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, []);

    return { leaderboard, loading, error };
}
