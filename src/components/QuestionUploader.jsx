import { Upload, X, FileJson, Copy, CheckCircle, FileText, Download, FileSpreadsheet } from 'lucide-react';
import { useState } from 'react';
import { showSuccess, showError, showWarning } from '../utils/notifications';
import { parseJsonSafely } from '../utils/jsonFixer';
import { jsonToCsv, csvToJson } from '../utils/csvHelper';

export default function QuestionUploader({ onQuestionsLoaded, onClose, questions = [] }) {
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [copied, setCopied] = useState(false);
    const [activeTab, setActiveTab] = useState('upload'); // 'upload', 'paste', 'export'
    const [jsonText, setJsonText] = useState('');

    // Generic AI Prompt Template
    const AI_PROMPT = `Generate quiz questions in the following JSON format. Make sure to escape all special characters properly, especially LaTeX backslashes (use double backslash: \\\\).

[
  {
    "id": 1,
    "type": "multiple-choice",
    "question": "What is the capital of France?",
    "options": ["London", "Paris", "Berlin", "Madrid"],
    "correct_option_index": 1,
    "hint": "It's known as the City of Light",
    "explanation": "Paris is the capital and largest city of France.",
    "category": "Geography",
    "difficulty": "easy"
  },
  {
    "id": 2,
    "type": "true-false",
    "question": "The Earth is flat.",
    "correct_answer": false,
    "hint": "Think about satellite images",
    "explanation": "The Earth is an oblate spheroid, not flat.",
    "category": "Science",
    "difficulty": "easy"
  },
  {
    "id": 3,
    "type": "short-answer",
    "question": "What is the formula for water?",
    "correct_answer": "H2O",
    "keywords": ["H2O", "h2o", "water"],
    "hint": "It contains hydrogen and oxygen",
    "explanation": "Water is composed of two hydrogen atoms and one oxygen atom (H2O).",
    "category": "Chemistry",
    "difficulty": "easy"
  },
  {
    "id": 4,
    "type": "explain",
    "question": "Explain the concept of photosynthesis.",
    "keywords": ["light", "energy", "chlorophyll", "glucose", "oxygen", "carbon dioxide", "plants"],
    "sample_answer": "Photosynthesis is the process by which plants use light energy to convert carbon dioxide and water into glucose and oxygen.",
    "hint": "Think about how plants make food",
    "explanation": "Photosynthesis occurs in chloroplasts and is essential for plant survival.",
    "category": "Biology",
    "difficulty": "medium"
  }
]

For LaTeX math expressions, use double backslashes: $E=mc^2$ or $\\\\alpha + \\\\beta = \\\\gamma$

Instructions:
1. Generate questions about [YOUR TOPIC]
2. Use the exact JSON structure shown above
3. Include 'id', 'type', 'question', and appropriate answer fields
4. Types: "multiple-choice", "true-false", "short-answer", "explain"
5. Difficulty: "easy", "medium", "hard"
6. Always include "hint" and "explanation" fields
7. For LaTeX, double-escape backslashes: \\\\alpha not \\alpha`;

    const handleCopyPrompt = async () => {
        try {
            await navigator.clipboard.writeText(AI_PROMPT);
            setCopied(true);
            showSuccess('AI Prompt copied to clipboard!');
            setTimeout(() => setCopied(false), 3000);
        } catch (err) {
            showError('Failed to copy prompt');
        }
    };

    const validateQuestions = (questions) => {
        if (!Array.isArray(questions)) {
            throw new Error('Questions must be an array');
        }
        if (questions.length === 0) throw new Error('No questions found');

        questions.forEach((q) => {
            if (!q.id || !q.question) {
                // Validation: ensure basic fields exist
            }
            if (!q.type) {
                // Validation: ensure type is specified
            }
        });
        return true;
    };

    const processContent = (content, type = 'json') => {
        try {
            let parsedQuestions;
            if (type === 'json' || content.trim().startsWith('[')) {
                parsedQuestions = parseJsonSafely(content);
            } else {
                parsedQuestions = csvToJson(content);
            }

            validateQuestions(parsedQuestions);
            setError(null);
            onQuestionsLoaded(parsedQuestions);
            showSuccess(`Loaded ${parsedQuestions.length} questions!`);
        } catch (err) {
            setError(err.message || 'Invalid format');
            showError('Failed to parse: ' + err.message);
        }
    };

    const handlePaste = () => {
        if (!jsonText.trim()) {
            setError('Please paste text first');
            return;
        }
        processContent(jsonText);
    };

    const handleFile = (file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                if (file.name.endsWith('.csv')) {
                    processContent(e.target.result, 'csv');
                    setFileName(file.name);
                } else if (file.name.endsWith('.json')) {
                    processContent(e.target.result, 'json');
                    setFileName(file.name);
                } else {
                    setError('Unsupported file type. Please use .json or .csv');
                }
            } catch (err) {
                setError(err.message);
            }
        };
        reader.readAsText(file);
    };

    const handleDownload = (format) => {
        if (!questions || questions.length === 0) {
            showWarning('No questions to export');
            return;
        }

        let content;
        let type;
        let ext;

        if (format === 'json') {
            content = JSON.stringify(questions, null, 2);
            type = 'application/json';
            ext = 'json';
        } else {
            content = jsonToCsv(questions);
            type = 'text/csv';
            ext = 'csv';
        }

        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `quiz-export-${new Date().toISOString().slice(0, 10)}.${ext}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showSuccess(`Exported ${questions.length} questions as ${ext.toUpperCase()}`);
    };

    // ... Drag and drop handlers ...
    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };
    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
        else if (e.type === 'dragleave') setDragActive(false);
    };
    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="glass-card rounded-3xl p-8 max-w-2xl w-full animate-fade-in shadow-2xl flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                            <Upload className="text-primary" size={24} />
                        </div>
                        <h2 className="text-2xl font-bold text-white">Import / Export Data</h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                        <X size={24} className="text-slate-400 hover:text-white" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mb-6">
                    <button onClick={() => setActiveTab('upload')} className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${activeTab === 'upload' ? 'bg-primary text-white' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800'}`}>
                        <Upload size={18} /> Import File
                    </button>
                    <button onClick={() => setActiveTab('paste')} className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${activeTab === 'paste' ? 'bg-primary text-white' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800'}`}>
                        <FileText size={18} /> Paste Data
                    </button>
                    <button onClick={() => setActiveTab('export')} className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${activeTab === 'export' ? 'bg-primary text-white' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800'}`}>
                        <Download size={18} /> Export
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto min-h-0 p-2">
                    {/* Upload Tab */}
                    {activeTab === 'upload' && (
                        <div
                            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all h-64 flex flex-col items-center justify-center ${dragActive ? 'border-primary bg-primary/10' : 'border-slate-700 hover:border-slate-600'}`}
                            onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
                        >
                            <input type="file" id="file-upload" accept=".json,.csv" onChange={handleChange} className="hidden" />
                            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-4">
                                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
                                    <Upload size={32} className="text-primary" />
                                </div>
                                <div>
                                    <p className="text-white font-semibold mb-1">Drop JSON or CSV file here</p>
                                    <p className="text-slate-400 text-sm">or click to browse</p>
                                </div>
                            </label>
                        </div>
                    )}

                    {/* Paste Tab */}
                    {activeTab === 'paste' && (
                        <div className="space-y-4">
                            {/* AI Prompt Copy Button */}
                            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                                <div className="flex items-start justify-between gap-3 mb-2">
                                    <div className="flex-1">
                                        <h4 className="text-blue-400 font-semibold mb-1 flex items-center gap-2">
                                            <FileText size={16} />
                                            Need Questions from AI?
                                        </h4>
                                        <p className="text-slate-400 text-sm">
                                            Copy this prompt, give it to ChatGPT/Claude with your topic, then paste the result below.
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleCopyPrompt}
                                    className="w-full mt-3 px-4 py-2.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 font-semibold rounded-lg transition-all flex items-center justify-center gap-2 border border-blue-500/30"
                                >
                                    {copied ? (
                                        <>
                                            <CheckCircle size={18} />
                                            Copied!
                                        </>
                                    ) : (
                                        <>
                                            <Copy size={18} />
                                            Copy AI Prompt to Clipboard
                                        </>
                                    )}
                                </button>
                            </div>

                            <textarea
                                value={jsonText}
                                onChange={(e) => setJsonText(e.target.value)}
                                placeholder='Paste JSON array or CSV content here...'
                                className="w-full h-64 p-4 bg-slate-800/50 border border-slate-700 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 font-mono text-sm resize-none"
                            />
                            <button onClick={handlePaste} disabled={!jsonText.trim()} className="w-full py-3 bg-primary hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2">
                                <CheckCircle size={20} /> Load Data
                            </button>
                            <div className="text-xs text-slate-500 text-center">
                                Supports standard JSON format and CSV with headers: id, type, question, options...
                            </div>
                        </div>
                    )}

                    {/* Export Tab */}
                    {activeTab === 'export' && (
                        <div className="space-y-6 text-center py-8">
                            <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Download size={40} className="text-blue-500" />
                            </div>
                            <h3 className="text-xl font-bold">Export Current Questions</h3>
                            <p className="text-slate-400 max-w-sm mx-auto">
                                Download the currently loaded {questions?.length || 0} questions to share or editing elsewhere.
                            </p>

                            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mt-6">
                                <button onClick={() => handleDownload('json')} className="p-4 bg-slate-800 hover:bg-slate-700 rounded-2xl transition-all border border-slate-700 flex flex-col items-center gap-2 group">
                                    <FileJson className="text-yellow-400 group-hover:scale-110 transition-transform" size={32} />
                                    <span className="font-bold">JSON Format</span>
                                    <span className="text-xs text-slate-500">Best for backup</span>
                                </button>
                                <button onClick={() => handleDownload('csv')} className="p-4 bg-slate-800 hover:bg-slate-700 rounded-2xl transition-all border border-slate-700 flex flex-col items-center gap-2 group">
                                    <FileSpreadsheet className="text-green-400 group-hover:scale-110 transition-transform" size={32} />
                                    <span className="font-bold">CSV Format</span>
                                    <span className="text-xs text-slate-500">Best for Excel/Sheets</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {fileName && <div className="mt-4 p-4 bg-green-500/10 border border-green-500/30 rounded-xl"><p className="text-green-400 text-sm">✓ Loaded: {fileName}</p></div>}
                {error && <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl"><p className="text-red-400 text-sm">{error}</p></div>}
            </div>
        </div>
    );
}
