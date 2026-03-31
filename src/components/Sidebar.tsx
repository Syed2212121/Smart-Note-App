import React from 'react';
import { 
  Plus, 
  Search, 
  LayoutGrid, 
  Star, 
  Trash2, 
  Settings, 
  LogOut,
  FileText,
  Tag,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  categories: string[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  onNewNote: () => void;
  onLogout: () => void;
  user: any;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  categories, 
  activeCategory, 
  onCategoryChange, 
  onNewNote,
  onLogout,
  user
}) => {
  return (
    <div className="w-64 h-full bg-zinc-50 border-r border-zinc-200 flex flex-col p-4">
      <div className="flex items-center gap-2 mb-8 px-2">
        <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <h1 className="font-semibold text-lg tracking-tight">SmartNotes</h1>
      </div>

      <button 
        onClick={onNewNote}
        className="w-full flex items-center justify-center gap-2 bg-zinc-900 text-white py-2.5 rounded-xl hover:bg-zinc-800 transition-colors mb-8 shadow-sm"
      >
        <Plus className="w-4 h-4" />
        <span className="text-sm font-medium">New Note</span>
      </button>

      <div className="flex-1 overflow-y-auto space-y-6">
        <div>
          <h2 className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-3 px-2">Library</h2>
          <nav className="space-y-1">
            <NavItem 
              icon={<FileText className="w-4 h-4" />} 
              label="All Notes" 
              active={activeCategory === 'all'} 
              onClick={() => onCategoryChange('all')}
            />
            <NavItem 
              icon={<Star className="w-4 h-4" />} 
              label="Favorites" 
              active={activeCategory === 'favorites'} 
              onClick={() => onCategoryChange('favorites')}
            />
            <NavItem 
              icon={<Trash2 className="w-4 h-4" />} 
              label="Trash" 
              active={activeCategory === 'trash'} 
              onClick={() => onCategoryChange('trash')}
            />
          </nav>
        </div>

        <div>
          <h2 className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-3 px-2">Categories</h2>
          <nav className="space-y-1">
            {categories.map(category => (
              <NavItem 
                key={category}
                icon={<Tag className="w-4 h-4" />} 
                label={category} 
                active={activeCategory === category} 
                onClick={() => onCategoryChange(category)}
              />
            ))}
          </nav>
        </div>
      </div>

      <div className="pt-4 border-t border-zinc-200">
        <div className="flex items-center gap-3 px-2 mb-4">
          <img 
            src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}`} 
            alt="Profile" 
            className="w-8 h-8 rounded-full border border-zinc-200"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-zinc-900 truncate">{user?.displayName}</p>
            <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-2 py-2 text-zinc-500 hover:text-zinc-900 transition-colors text-sm"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-200",
      active 
        ? "bg-zinc-200 text-zinc-900 font-medium" 
        : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
    )}
  >
    <span className={cn(active ? "text-zinc-900" : "text-zinc-400")}>{icon}</span>
    <span className="flex-1 text-left truncate">{label}</span>
    {active && <ChevronRight className="w-3 h-3 text-zinc-400" />}
  </button>
);
