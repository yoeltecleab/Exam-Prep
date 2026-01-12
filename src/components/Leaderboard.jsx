import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, ArrowLeft } from 'lucide-react';
import { useLeaderboard } from '../hooks/useLeaderboard';

export default function Leaderboard() {
    const navigate = useNavigate();
    const { leaderboard, loading, error } = useLeaderboard();

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center pt-20 p-4">
            <button
                onClick={() => navigate(-1)}
                className="self-end mb-4 flex items-center gap-2 bg-slate-800/80 hover:bg-slate-700 text-white rounded-xl p-2"
            >
                <ArrowLeft size={16} /> Back
            </button>
            <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
                <Trophy size={32} className="text-yellow-400" /> Leaderboard
            </h1>
            {loading && <p>Loading...</p>}
            {error && <p className="text-red-500">Error: {error}</p>}
            {!loading && !error && (
                <table className="w-full max-w-2xl table-auto bg-slate-800 rounded-xl overflow-hidden">
                    <thead className="bg-slate-700">
                        <tr>
                            <th className="px-4 py-2 text-left">Rank</th>
                            <th className="px-4 py-2 text-left">User</th>
                            <th className="px-4 py-2 text-left">Score</th>
                            <th className="px-4 py-2 text-left">Streak</th>
                        </tr>
                    </thead>
                    <tbody>
                        {leaderboard.map((item, idx) => (
                            <tr key={item.user_id} className={idx % 2 === 0 ? 'bg-slate-800' : 'bg-slate-750'}>
                                <td className="px-4 py-2">{idx + 1}</td>
                                <td className="px-4 py-2">{item.display_name || item.user_id}</td>
                                <td className="px-4 py-2">{item.score}</td>
                                <td className="px-4 py-2">{item.streak}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
