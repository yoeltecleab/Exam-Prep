import { useState } from 'react';
import { X, Search, Filter, BookOpen, ChevronDown, ChevronUp, Download, FileJson, FileSpreadsheet } from 'lucide-react';
import LatexRenderer from './LatexRenderer';
import { jsonToCsv } from '../utils/csvHelper';
import { showSuccess, showWarning } from '../utils/notifications';

export default function QuestionBrowser({ questions, onClose }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterDifficulty, setFilterDifficulty] = useState('all');
    const [filterType, setFilterType] = useState('all');
    const [expandedQuestions, setExpandedQuestions] = useState(new Set());

    // Get unique categories, difficulties, and types
    const categories = ['all', ...new Set(questions.map(q => q.category).filter(Boolean))];
    const difficulties = ['all', 'easy', 'medium', 'hard'];
    const types = ['all', ...new Set(questions.map(q => q.type).filter(Boolean))];

    // Filter questions
    const filteredQuestions = questions.filter(q => {
        const matchesSearch = !searchTerm ||
            q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (q.options && q.options.some(opt => opt.toLowerCase().includes(searchTerm.toLowerCase())));

        const matchesCategory = filterCategory === 'all' || q.category === filterCategory;
        const matchesDifficulty = filterDifficulty === 'all' || q.difficulty === filterDifficulty;
        const matchesType = filterType === 'all' || q.type === filterType;

        return matchesSearch && matchesCategory && matchesDifficulty && matchesType;
    });

    const toggleExpand = (questionId) => {
        const newExpanded = new Set(expandedQuestions);
        if (newExpanded.has(questionId)) {
            newExpanded.delete(questionId);
        } else {
            newExpanded.add(questionId);
        }
        setExpandedQuestions(newExpanded);
    };

    const expandAll = () => {
        setExpandedQuestions(new Set(filteredQuestions.map(q => q.id)));
    };

    const collapseAll = () => {
        setExpandedQuestions(new Set());
    };

    const handleExport = (format) => {
        if (filteredQuestions.length === 0) {
            showWarning('No questions to export');
            return;
        }

        let content = '';
        let type = '';
        let ext = '';

        if (format === 'json') {
            content = JSON.stringify(filteredQuestions, null, 2);
            type = 'application/json';
            ext = 'json';
        } else {
            content = jsonToCsv(filteredQuestions);
            type = 'text/csv';
            ext = 'csv';
        }

        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `questions-export-${format}-${new Date().toISOString().slice(0, 10)}.${ext}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showSuccess(`Exported ${filteredQuestions.length} questions`);
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-hidden">
            <div className="glass-card rounded-3xl w-full max-w-5xl h-[90vh] flex flex-col animate-fade-in shadow-2xl">
                {/* Header */}
                <div className="p-6 border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
                            <BookOpen className="text-primary" size={24} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">Question Browser</h2>
                            <p className="text-slate-400 text-sm">
                                Viewing {filteredQuestions.length} of {questions.length} questions
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <X size={24} className="text-slate-400 hover:text-white" />
                    </button>
                </div>

                {/* Filters */}
                <div className="p-6 border-b border-white/10 space-y-4">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search questions or options..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    {/* Filters Row */}
                    <div className="flex flex-wrap gap-4 items-end">
                        <div className="flex-1 min-w-[150px]">
                            <label className="block text-sm font-medium text-slate-400 mb-2">Category</label>
                            <select
                                value={filterCategory}
                                onChange={(e) => setFilterCategory(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-primary"
                            >
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>
                                        {cat === 'all' ? 'All Categories' : cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex-1 min-w-[150px]">
                            <label className="block text-sm font-medium text-slate-400 mb-2">Difficulty</label>
                            <select
                                value={filterDifficulty}
                                onChange={(e) => setFilterDifficulty(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-primary"
                            >
                                {difficulties.map(diff => (
                                    <option key={diff} value={diff}>
                                        {diff === 'all' ? 'All Difficulties' : diff.charAt(0).toUpperCase() + diff.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex-1 min-w-[150px]">
                            <label className="block text-sm font-medium text-slate-400 mb-2">Type</label>
                            <select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-primary"
                            >
                                {types.map(t => (
                                    <option key={t} value={t}>
                                        {t === 'all' ? 'All Types' : t.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => handleExport('json')}
                                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-yellow-400 border border-slate-700 rounded-lg transition-colors flex items-center gap-2"
                                title="Export as JSON"
                            >
                                <FileJson size={18} />
                            </button>
                            <button
                                onClick={() => handleExport('csv')}
                                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-green-400 border border-slate-700 rounded-lg transition-colors flex items-center gap-2"
                                title="Export as CSV"
                            >
                                <FileSpreadsheet size={18} />
                            </button>
                        </div>
                    </div>
                    <div className="flex justify-between items-center text-xs text-slate-500 px-1">
                        <span>Showing {filteredQuestions.length} results</span>
                        <div className="flex gap-2">
                            <button onClick={expandAll} className="hover:text-white transition-colors">Expand All</button>
                            <span>|</span>
                            <button onClick={collapseAll} className="hover:text-white transition-colors">Collapse All</button>
                        </div>
                    </div>
                </div>

                {/* Question List */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {filteredQuestions.length === 0 ? (
                        <div className="text-center py-12">
                            <Filter className="mx-auto text-slate-600 mb-4" size={48} />
                            <p className="text-slate-400">No questions match your filters</p>
                        </div>
                    ) : (
                        filteredQuestions.map((question, index) => {
                            const isExpanded = expandedQuestions.has(question.id);
                            const questionType = question.type || 'multiple-choice';

                            return (
                                <div
                                    key={question.id}
                                    className="glass-card rounded-2xl p-6 border border-white/5 hover:border-primary/30 transition-all"
                                >
                                    {/* Question Header */}
                                    <div
                                        className="flex items-start justify-between gap-4 cursor-pointer"
                                        onClick={() => toggleExpand(question.id)}
                                    >
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-3">
                                                <span className="text-primary font-bold">#{question.id}</span>
                                                <span className="text-xs font-bold tracking-widest text-primary uppercase bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
                                                    {questionType.replace('-', ' ')}
                                                </span>
                                                {question.category && (
                                                    <span className="text-xs font-bold tracking-widest text-slate-400 uppercase bg-slate-800/50 px-3 py-1 rounded-full border border-white/5">
                                                        {question.category}
                                                    </span>
                                                )}
                                                {question.difficulty && (
                                                    <span className={`text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full ${question.difficulty === 'easy' ? 'text-green-400 bg-green-500/10 border border-green-500/20' :
                                                            question.difficulty === 'medium' ? 'text-yellow-400 bg-yellow-500/10 border border-yellow-500/20' :
                                                                'text-red-400 bg-red-500/10 border border-red-500/20'
                                                        }`}>
                                                        {question.difficulty}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-white text-lg">
                                                <LatexRenderer>{question.question}</LatexRenderer>
                                            </div>
                                        </div>
                                        <button className="text-slate-400 hover:text-white transition-colors flex-shrink-0">
                                            {isExpanded ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                                        </button>
                                    </div>

                                    {/* Expanded Content */}
                                    {isExpanded && (
                                        <div className="mt-6 space-y-4 animate-fade-in">
                                            {/* Options for multiple choice */}
                                            {questionType === 'multiple-choice' && question.options && (
                                                <div className="space-y-2">
                                                    <p className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Options:</p>
                                                    {question.options.map((option, idx) => (
                                                        <div
                                                            key={idx}
                                                            className={`p-4 rounded-xl border ${idx === question.correct_option_index
                                                                    ? 'bg-green-500/10 border-green-500/50'
                                                                    : 'bg-slate-800/40 border-slate-700'
                                                                }`}
                                                        >
                                                            <div className="flex items-start gap-3">
                                                                <span className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-sm font-bold ${idx === question.correct_option_index
                                                                        ? 'bg-green-500 text-white'
                                                                        : 'bg-slate-700 text-slate-300'
                                                                    }`}>
                                                                    {String.fromCharCode(65 + idx)}
                                                                </span>
                                                                <span className="text-slate-200 flex-1">
                                                                    <LatexRenderer>{option}</LatexRenderer>
                                                                </span>
                                                                {idx === question.correct_option_index && (
                                                                    <span className="text-green-400 text-sm font-semibold">✓ Correct</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {/* True/False answer */}
                                            {questionType === 'true-false' && (
                                                <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/50">
                                                    <p className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Correct Answer:</p>
                                                    <p className="text-green-400 font-bold text-lg">
                                                        {question.correct_answer ? 'True' : 'False'}
                                                    </p>
                                                </div>
                                            )}

                                            {/* Short answer/Explain */}
                                            {(questionType === 'short-answer' || questionType === 'explain') && (
                                                <div className="space-y-3">
                                                    {question.correct_answer && (
                                                        <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/50">
                                                            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Correct Answer:</p>
                                                            <p className="text-slate-200">
                                                                <LatexRenderer>{question.correct_answer}</LatexRenderer>
                                                            </p>
                                                        </div>
                                                    )}
                                                    {question.correct_keywords && question.correct_keywords.length > 0 && (
                                                        <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/50">
                                                            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Keywords:</p>
                                                            <div className="flex flex-wrap gap-2">
                                                                {question.correct_keywords.map((keyword, idx) => (
                                                                    <span key={idx} className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-lg text-sm">
                                                                        {keyword}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Hint */}
                                            {question.hint && (
                                                <div className="p-4 rounded-xl bg-indigo-900/20 border border-primary/20">
                                                    <p className="text-sm font-semibold text-primary uppercase tracking-wide mb-2">Hint:</p>
                                                    <p className="text-slate-300">
                                                        <LatexRenderer>{question.hint}</LatexRenderer>
                                                    </p>
                                                </div>
                                            )}

                                            {/* Explanation */}
                                            {question.explanation && (
                                                <div className="p-4 rounded-xl bg-blue-900/20 border border-blue-500/20">
                                                    <p className="text-sm font-semibold text-blue-400 uppercase tracking-wide mb-2">Explanation:</p>
                                                    <p className="text-slate-300">
                                                        <LatexRenderer>{question.explanation}</LatexRenderer>
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
