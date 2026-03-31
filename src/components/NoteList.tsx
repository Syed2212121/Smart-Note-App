import React from 'react';
import { 
  Search, 
  Clock, 
  Tag, 
  Sparkles,
  Star,
  MoreVertical,
  Filter
} from 'lucide-react';
import { Note } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '../lib/utils';

interface NoteListProps {
  notes: Note[];
  selectedNoteId: string | null;
  onNoteSelect: (noteId: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const NoteList: React.FC<NoteListProps> = ({ 
  notes, 
  selectedNoteId, 
  onNoteSelect,
  searchQuery,
  onSearchChange
}) => {
  const filteredNotes = notes.filter(note => 
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="w-80 h-full border-r border-zinc-200 flex flex-col bg-white">
      <div className="p-4 border-b border-zinc-200">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Search notes..." 
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
          />
        </div>
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
            {filteredNotes.length} Notes
          </span>
          <button className="p-1 hover:bg-zinc-100 rounded-md transition-colors">
            <Filter className="w-3.5 h-3.5 text-zinc-400" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <div className="w-12 h-12 bg-zinc-50 rounded-full flex items-center justify-center mb-4">
              <Search className="w-6 h-6 text-zinc-300" />
            </div>
            <p className="text-sm font-medium text-zinc-900">No notes found</p>
            <p className="text-xs text-zinc-500 mt-1">Try a different search or create a new note.</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {filteredNotes.map(note => (
              <NoteCard 
                key={note.id} 
                note={note} 
                active={selectedNoteId === note.id} 
                onClick={() => onNoteSelect(note.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface NoteCardProps {
  note: Note;
  active: boolean;
  onClick: () => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ note, active, onClick }) => (
  <button 
    onClick={onClick}
    className={cn(
      "w-full p-4 text-left transition-all duration-200 group relative",
      active ? "bg-zinc-50" : "hover:bg-zinc-50/50"
    )}
  >
    {active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-zinc-900" />}
    <div className="flex items-start justify-between mb-1">
      <h3 className={cn(
        "text-sm font-semibold truncate flex-1 pr-2",
        active ? "text-zinc-900" : "text-zinc-700"
      )}>
        {note.title || "Untitled Note"}
      </h3>
      {note.isFavorite && <Star className="w-3 h-3 text-amber-400 fill-amber-400" />}
    </div>
    <p className="text-xs text-zinc-500 line-clamp-2 mb-3 leading-relaxed">
      {note.content || "No content yet..."}
    </p>
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 font-medium">
        <Clock className="w-3 h-3" />
        <span>{formatDistanceToNow(note.updatedAt)} ago</span>
      </div>
      {note.aiSummary && (
        <div className="flex items-center gap-1 text-[10px] text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded-full font-semibold">
          <Sparkles className="w-2.5 h-2.5" />
          <span>AI</span>
        </div>
      )}
    </div>
  </button>
);
