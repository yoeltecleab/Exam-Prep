import { useState, useEffect, useMemo } from 'react';
import { TrendingUp, TrendingDown, Award, Target, Calendar, Clock, Brain, Zap } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

export default function PerformanceTracker({ history, questions, srData }) {
  const [timeRange, setTimeRange] = useState('week'); // week, month, all

  // Calculate performance metrics
  const metrics = useMemo(() => {
    if (!history || Object.keys(history).length === 0) {
      return null;
    }

    const now = Date.now();
    const timeRanges = {
      week: 7 * 24 * 60 * 60 * 1000,
      month: 30 * 24 * 60 * 60 * 1000,
      all: Infinity
    };

    const cutoff = now - timeRanges[timeRange];

    // Filter history by time range
    const recentHistory = Object.entries(history).filter(
      ([_, data]) => data.lastSeen >= cutoff
    );

    if (recentHistory.length === 0) return null;

    // Calculate metrics
    const totalAttempts = recentHistory.reduce((sum, [_, data]) => sum + data.attempts, 0);
    const totalCorrect = recentHistory.reduce((sum, [_, data]) => sum + data.correct, 0);
    const accuracy = totalAttempts > 0 ? (totalCorrect / totalAttempts) * 100 : 0;

    // Calculate streak
    const sortedHistory = [...recentHistory].sort((a, b) => b[1].lastSeen - a[1].lastSeen);
    let currentStreak = 0;
    for (const [_, data] of sortedHistory) {
      if (data.correct > 0) currentStreak++;
      else break;
    }

    // Calculate by category
    const byCategory = {};
    recentHistory.forEach(([id, data]) => {
      const question = questions.find(q => q.id === parseInt(id));
      if (question && question.category) {
        if (!byCategory[question.category]) {
          byCategory[question.category] = { correct: 0, attempts: 0 };
        }
        byCategory[question.category].correct += data.correct;
        byCategory[question.category].attempts += data.attempts;
      }
    });

    // Calculate by difficulty
    const byDifficulty = { easy: { correct: 0, attempts: 0 }, medium: { correct: 0, attempts: 0 }, hard: { correct: 0, attempts: 0 } };
    recentHistory.forEach(([id, data]) => {
      const question = questions.find(q => q.id === parseInt(id));
      if (question && question.difficulty) {
        byDifficulty[question.difficulty].correct += data.correct;
        byDifficulty[question.difficulty].attempts += data.attempts;
      }
    });

    // Time series data (last 7 days or 30 days)
    const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 90;
    const timeSeriesData = [];
    for (let i = days - 1; i >= 0; i--) {
      const dayStart = now - i * 24 * 60 * 60 * 1000;
      const dayEnd = dayStart + 24 * 60 * 60 * 1000;

      const dayHistory = recentHistory.filter(
        ([_, data]) => data.lastSeen >= dayStart && data.lastSeen < dayEnd
      );

      const dayAttempts = dayHistory.reduce((sum, [_, data]) => sum + data.attempts, 0);
      const dayCorrect = dayHistory.reduce((sum, [_, data]) => sum + data.correct, 0);

      timeSeriesData.push({
        date: new Date(dayStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        accuracy: dayAttempts > 0 ? Math.round((dayCorrect / dayAttempts) * 100) : 0,
        questions: dayAttempts
      });
    }

    return {
      totalAttempts,
      totalCorrect,
      accuracy,
      currentStreak,
      questionsAnswered: recentHistory.length,
      byCategory,
      byDifficulty,
      timeSeriesData
    };
  }, [history, questions, timeRange]);

  if (!metrics) {
    return (
      <div className="glass-card rounded-3xl p-8 text-center">
        <Brain className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <p className="text-slate-400 text-lg">Start answering questions to see your performance metrics!</p>
      </div>
    );
  }

  const categoryData = Object.entries(metrics.byCategory).map(([category, data]) => ({
    category,
    accuracy: data.attempts > 0 ? Math.round((data.correct / data.attempts) * 100) : 0,
    questions: data.attempts
  }));

  const difficultyData = Object.entries(metrics.byDifficulty).map(([level, data]) => ({
    level: level.charAt(0).toUpperCase() + level.slice(1),
    accuracy: data.attempts > 0 ? Math.round((data.correct / data.attempts) * 100) : 0,
    fullMark: 100
  }));

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex gap-2 justify-end">
        {['week', 'month', 'all'].map((range) => (
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              timeRange === range
                ? 'bg-primary text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {range === 'week' ? 'Last 7 Days' : range === 'month' ? 'Last 30 Days' : 'All Time'}
          </button>
        ))}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <Target className="text-green-500" size={20} />
            </div>
            <span className="text-slate-400 text-sm">Accuracy</span>
          </div>
          <div className="text-3xl font-bold text-white">{Math.round(metrics.accuracy)}%</div>
          <div className="text-xs text-slate-500 mt-1">{metrics.totalCorrect} / {metrics.totalAttempts} correct</div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Zap className="text-blue-500" size={20} />
            </div>
            <span className="text-slate-400 text-sm">Current Streak</span>
          </div>
          <div className="text-3xl font-bold text-white">{metrics.currentStreak}</div>
          <div className="text-xs text-slate-500 mt-1">consecutive correct</div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Award className="text-purple-500" size={20} />
            </div>
            <span className="text-slate-400 text-sm">Questions</span>
          </div>
          <div className="text-3xl font-bold text-white">{metrics.questionsAnswered}</div>
          <div className="text-xs text-slate-500 mt-1">attempted</div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-yellow-500/20 rounded-lg">
              <Brain className="text-yellow-500" size={20} />
            </div>
            <span className="text-slate-400 text-sm">Mastery</span>
          </div>
          <div className="text-3xl font-bold text-white">
            {srData ? Object.values(srData).filter(d => d.repetitions >= 3).length : 0}
          </div>
          <div className="text-xs text-slate-500 mt-1">questions mastered</div>
        </div>
      </div>

      {/* Accuracy Over Time */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <TrendingUp size={24} className="text-primary" />
          Accuracy Trend
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={metrics.timeSeriesData}>
            <defs>
              <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              labelStyle={{ color: '#e2e8f0' }}
            />
            <Area type="monotone" dataKey="accuracy" stroke="#6366f1" fillOpacity={1} fill="url(#colorAccuracy)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Performance by Category and Difficulty */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Category */}
        {categoryData.length > 0 && (
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">Performance by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={12} angle={-45} textAnchor="end" height={80} />
                <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#e2e8f0' }}
                />
                <Bar dataKey="accuracy" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* By Difficulty */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Performance by Difficulty</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={difficultyData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="level" stroke="#94a3b8" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#94a3b8" />
              <Radar name="Accuracy" dataKey="accuracy" stroke="#6366f1" fill="#6366f1" fillOpacity={0.6} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                labelStyle={{ color: '#e2e8f0' }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

