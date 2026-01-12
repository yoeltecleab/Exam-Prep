import { useState, useEffect } from 'react';
import { FileText, Save, X, Edit2, Trash2, Plus } from 'lucide-react';
import { showSuccess } from '../utils/notifications';
import LatexRenderer from './LatexRenderer';

const NOTES_KEY = 'question_notes';

export default function QuestionNotes({ questionId, question }) {
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem(NOTES_KEY);
    const allNotes = saved ? JSON.parse(saved) : {};
    return allNotes[questionId] || [];
  });

  const [isAdding, setIsAdding] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(NOTES_KEY);
    const allNotes = saved ? JSON.parse(saved) : {};
    allNotes[questionId] = notes;
    localStorage.setItem(NOTES_KEY, JSON.stringify(allNotes));
  }, [notes, questionId]);

  const addNote = () => {
    if (!newNote.trim()) return;

    const note = {
      id: Date.now(),
      text: newNote,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    setNotes(prev => [...prev, note]);
    setNewNote('');
    setIsAdding(false);
    showSuccess('Note added');
  };

  const updateNote = (id) => {
    if (!editText.trim()) return;

    setNotes(prev => prev.map(n =>
      n.id === id ? { ...n, text: editText, updatedAt: Date.now() } : n
    ));
    setEditingId(null);
    setEditText('');
    showSuccess('Note updated');
  };

  const deleteNote = (id) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    showSuccess('Note deleted');
  };

  const startEdit = (note) => {
    setEditingId(note.id);
    setEditText(note.text);
  };

  return (
    <div className="mt-6 bg-slate-900/30 rounded-2xl p-5 border border-white/5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <FileText className="text-blue-400" size={20} />
          My Notes {notes.length > 0 && `(${notes.length})`}
        </h3>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg text-sm font-medium flex items-center gap-1 transition-all"
          >
            <Plus size={16} /> Add Note
          </button>
        )}
      </div>

      {/* Add New Note */}
      {isAdding && (
        <div className="mb-4 animate-fade-in">
          <textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Write your note here... (You can include important points, mnemonics, or clarifications)"
            className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
            rows={3}
            autoFocus
          />
          <div className="flex gap-2 mt-2">
            <button
              onClick={addNote}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium flex items-center gap-1 transition-all"
            >
              <Save size={16} /> Save
            </button>
            <button
              onClick={() => { setIsAdding(false); setNewNote(''); }}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Notes List */}
      {notes.length === 0 && !isAdding ? (
        <p className="text-slate-500 text-sm text-center py-4">No notes yet. Add one to remember key points!</p>
      ) : (
        <div className="space-y-3">
          {notes.map(note => (
            <div key={note.id} className="bg-slate-800/50 rounded-lg p-4 border border-white/5">
              {editingId === note.id ? (
                <div className="animate-fade-in">
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
                    rows={3}
                    autoFocus
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => updateNote(note.id)}
                      className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium flex items-center gap-1 transition-all"
                    >
                      <Save size={14} /> Save
                    </button>
                    <button
                      onClick={() => { setEditingId(null); setEditText(''); }}
                      className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">{note.text}</p>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                    <span className="text-xs text-slate-500">
                      {new Date(note.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                      {note.updatedAt !== note.createdAt && ' (edited)'}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(note)}
                        className="p-1.5 hover:bg-slate-700 rounded text-slate-400 hover:text-blue-400 transition-all"
                        title="Edit note"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => deleteNote(note.id)}
                        className="p-1.5 hover:bg-slate-700 rounded text-slate-400 hover:text-red-400 transition-all"
                        title="Delete note"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

