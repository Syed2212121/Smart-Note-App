import React, { useState, useEffect } from 'react';
import { 
  Save, 
  Trash2, 
  Star, 
  Sparkles, 
  Tag, 
  Clock,
  Maximize2,
  Minimize2,
  Share2,
  MoreHorizontal,
  ChevronLeft,
  Loader2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Note } from '../types';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

interface NoteEditorProps {
  note: Note | null;
  onSave: (note: Partial<Note>) => void;
  onDelete: (noteId: string) => void;
  onSummarize: (noteId: string) => void;
  isSaving: boolean;
  isSummarizing: boolean;
}

export const NoteEditor: React.FC<NoteEditorProps> = ({ 
  note, 
  onSave, 
  onDelete, 
  onSummarize,
  isSaving,
  isSummarizing
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPreview, setIsPreview] = useState(false);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
    } else {
      setTitle('');
      setContent('');
    }
  }, [note]);

  const handleSave = () => {
    if (note) {
      onSave({ title, content });
    }
  };

  if (!note) {
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-center bg-zinc-50 p-12 text-center">
        <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center mb-6 border border-zinc-100">
          <FileText className="w-10 h-10 text-zinc-200" />
        </div>
        <h2 className="text-xl font-semibold text-zinc-900 mb-2 tracking-tight">Select a note to view or edit</h2>
        <p className="text-sm text-zinc-500 max-w-xs leading-relaxed">
          Choose a note from the list on the left, or create a new one to start capturing your thoughts.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 h-full flex flex-col bg-white overflow-hidden">
      <header className="h-16 border-b border-zinc-100 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
            <Clock className="w-3 h-3" />
            <span>Last edited {format(note.updatedAt, 'MMM d, h:mm a')}</span>
          </div>
          {isSaving && (
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-900 uppercase tracking-widest animate-pulse">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Saving...</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onSummarize(note.id)}
            disabled={isSummarizing || !content}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-zinc-900 bg-zinc-100 rounded-lg hover:bg-zinc-200 transition-colors disabled:opacity-50"
          >
            {isSummarizing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>Smart Summary</span>
          </button>
          <div className="w-px h-4 bg-zinc-200 mx-1" />
          <button 
            onClick={() => onSave({ isFavorite: !note.isFavorite })}
            className={cn(
              "p-2 rounded-lg transition-colors",
              note.isFavorite ? "text-amber-400 hover:bg-amber-50" : "text-zinc-400 hover:bg-zinc-100"
            )}
          >
            <Star className={cn("w-4 h-4", note.isFavorite && "fill-amber-400")} />
          </button>
          <button 
            onClick={() => onDelete(note.id)}
            className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button className="p-2 text-zinc-400 hover:bg-zinc-100 rounded-lg transition-colors">
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
        <div className="max-w-4xl w-full mx-auto p-8 md:p-12 lg:p-16">
          <input 
            type="text" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSave}
            placeholder="Note Title"
            className="w-full text-4xl font-bold text-zinc-900 placeholder:text-zinc-200 border-none outline-none mb-8 tracking-tight"
          />

          {note.aiSummary && (
            <div className="mb-10 p-6 bg-zinc-50 rounded-2xl border border-zinc-100 relative group">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-zinc-900" />
                <span className="text-[10px] font-bold text-zinc-900 uppercase tracking-widest">AI Summary</span>
              </div>
              <p className="text-sm text-zinc-600 leading-relaxed italic">
                "{note.aiSummary}"
              </p>
            </div>
          )}

          <div className="flex items-center gap-4 mb-8">
            <button 
              onClick={() => setIsPreview(!isPreview)}
              className="text-xs font-bold text-zinc-400 hover:text-zinc-900 uppercase tracking-widest transition-colors flex items-center gap-2"
            >
              {isPreview ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              {isPreview ? "Edit Mode" : "Preview Mode"}
            </button>
            <div className="flex items-center gap-2">
              {note.tags.map(tag => (
                <span key={tag} className="px-2 py-0.5 bg-zinc-100 text-zinc-500 text-[10px] font-bold rounded-md uppercase tracking-wider">
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div className="prose prose-zinc max-w-none">
            {isPreview ? (
              <div className="min-h-[500px]">
                <ReactMarkdown>{content || "*No content yet...*"}</ReactMarkdown>
              </div>
            ) : (
              <textarea 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onBlur={handleSave}
                placeholder="Start writing your thoughts..."
                className="w-full min-h-[500px] text-lg text-zinc-700 placeholder:text-zinc-200 border-none outline-none resize-none leading-relaxed"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const FileText = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <line x1="10" y1="9" x2="8" y2="9"/>
  </svg>
);
