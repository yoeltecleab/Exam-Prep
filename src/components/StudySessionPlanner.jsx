import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, Plus, Trash2, CheckCircle, Play, Bell, X } from 'lucide-react';
import { showSuccess, showError, showInfo } from '../utils/notifications';

const SESSIONS_KEY = 'study_sessions';

export default function StudySessionPlanner() {
  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem(SESSIONS_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [newSession, setNewSession] = useState({
    title: '',
    date: '',
    time: '',
    duration: 30,
    topics: '',
    reminder: true
  });

  useEffect(() => {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));

    // Check for upcoming sessions and show notifications
    const checkReminders = () => {
      const now = Date.now();
      sessions.forEach(session => {
        if (!session.notified && session.reminder) {
          const sessionTime = new Date(`${session.date}T${session.time}`).getTime();
          const timeDiff = sessionTime - now;

          // Notify 15 minutes before
          if (timeDiff > 0 && timeDiff <= 15 * 60 * 1000) {
            showInfo(`Study session "${session.title}" starts in ${Math.round(timeDiff / 60000)} minutes!`);
            markAsNotified(session.id);
          }
        }
      });
    };

    const interval = setInterval(checkReminders, 60000); // Check every minute
    checkReminders(); // Check immediately

    return () => clearInterval(interval);
  }, [sessions]);

  const markAsNotified = (id) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, notified: true } : s));
  };

  const addSession = () => {
    if (!newSession.title || !newSession.date || !newSession.time) {
      showError('Please fill in all required fields');
      return;
    }

    const session = {
      ...newSession,
      id: Date.now(),
      createdAt: Date.now(),
      completed: false,
      notified: false
    };

    setSessions(prev => [...prev, session].sort((a, b) =>
      new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`)
    ));

    setNewSession({
      title: '',
      date: '',
      time: '',
      duration: 30,
      topics: '',
      reminder: true
    });
    setShowAddModal(false);
    showSuccess('Study session scheduled!');
  };

  const deleteSession = (id) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    showSuccess('Session deleted');
  };

  const toggleComplete = (id) => {
    setSessions(prev => prev.map(s =>
      s.id === id ? { ...s, completed: !s.completed } : s
    ));
  };

  const startSession = (session) => {
    showInfo(`Starting study session: ${session.title}`);
    // Could integrate with quiz mode here
  };

  const now = new Date();
  const upcomingSessions = sessions.filter(s => {
    const sessionDate = new Date(`${s.date}T${s.time}`);
    return sessionDate >= now && !s.completed;
  });

  const pastSessions = sessions.filter(s => {
    const sessionDate = new Date(`${s.date}T${s.time}`);
    return sessionDate < now || s.completed;
  }).slice(-5); // Show last 5

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Study Planner</h2>
          <p className="text-slate-400 mt-1">Schedule and track your study sessions</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-semibold flex items-center gap-2 transition-all transform hover:scale-105"
        >
          <Plus size={20} /> New Session
        </button>
      </div>

      {/* Upcoming Sessions */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <CalendarIcon className="text-primary" size={24} />
          Upcoming Sessions ({upcomingSessions.length})
        </h3>

        {upcomingSessions.length === 0 ? (
          <p className="text-slate-400 text-center py-8">No upcoming sessions scheduled</p>
        ) : (
          <div className="space-y-3">
            {upcomingSessions.map(session => (
              <div key={session.id} className="bg-slate-800/50 rounded-xl p-4 border border-white/5 hover:border-primary/30 transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-white">{session.title}</h4>
                    <div className="flex flex-wrap gap-3 mt-2 text-sm text-slate-400">
                      <span className="flex items-center gap-1">
                        <CalendarIcon size={14} />
                        {new Date(session.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {session.time} ({session.duration} min)
                      </span>
                      {session.reminder && (
                        <span className="flex items-center gap-1 text-primary">
                          <Bell size={14} />
                          Reminder on
                        </span>
                      )}
                    </div>
                    {session.topics && (
                      <p className="text-sm text-slate-500 mt-2">{session.topics}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startSession(session)}
                      className="p-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-all"
                      title="Start session"
                    >
                      <Play size={18} />
                    </button>
                    <button
                      onClick={() => toggleComplete(session.id)}
                      className="p-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-all"
                      title="Mark as complete"
                    >
                      <CheckCircle size={18} />
                    </button>
                    <button
                      onClick={() => deleteSession(session.id)}
                      className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past Sessions */}
      {pastSessions.length > 0 && (
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Recent History</h3>
          <div className="space-y-2">
            {pastSessions.map(session => (
              <div key={session.id} className="bg-slate-900/50 rounded-lg p-3 border border-white/5 flex items-center justify-between opacity-75">
                <div>
                  <h4 className="text-sm font-medium text-slate-300">{session.title}</h4>
                  <span className="text-xs text-slate-500">
                    {new Date(session.date).toLocaleDateString()} at {session.time}
                  </span>
                </div>
                {session.completed && (
                  <CheckCircle className="text-green-500" size={18} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Session Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl w-full max-w-md p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-white">Schedule Study Session</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Session Title *
                </label>
                <input
                  type="text"
                  value={newSession.title}
                  onChange={(e) => setNewSession({ ...newSession, title: e.target.value })}
                  placeholder="e.g., Algorithms Review"
                  className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={newSession.date}
                    onChange={(e) => setNewSession({ ...newSession, date: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Time *
                  </label>
                  <input
                    type="time"
                    value={newSession.time}
                    onChange={(e) => setNewSession({ ...newSession, time: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  value={newSession.duration}
                  onChange={(e) => setNewSession({ ...newSession, duration: parseInt(e.target.value) })}
                  min="15"
                  step="15"
                  className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Topics to Cover
                </label>
                <textarea
                  value={newSession.topics}
                  onChange={(e) => setNewSession({ ...newSession, topics: e.target.value })}
                  placeholder="Optional: List topics or chapters to focus on"
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="reminder"
                  checked={newSession.reminder}
                  onChange={(e) => setNewSession({ ...newSession, reminder: e.target.checked })}
                  className="w-4 h-4 text-primary bg-slate-800 border-slate-600 rounded focus:ring-primary"
                />
                <label htmlFor="reminder" className="text-sm text-slate-300">
                  Send reminder 15 minutes before
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={addSession}
                className="flex-1 px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-xl font-semibold transition-all"
              >
                Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

