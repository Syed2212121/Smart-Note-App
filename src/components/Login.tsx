import React from 'react';
import { Sparkles, LogIn } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
  isLoading: boolean;
}

export const Login: React.FC<LoginProps> = ({ onLogin, isLoading }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-6">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl shadow-zinc-200/50 border border-zinc-100 p-12 text-center">
        <div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-lg shadow-zinc-900/20">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-zinc-900 mb-4 tracking-tight">SmartNotes AI</h1>
        <p className="text-zinc-500 mb-10 leading-relaxed">
          The intelligent note-taking companion that organizes your thoughts and syncs across all your devices.
        </p>
        
        <button 
          onClick={onLogin}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-3 bg-zinc-900 text-white py-4 rounded-2xl font-semibold hover:bg-zinc-800 transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none shadow-lg shadow-zinc-900/10"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <LogIn className="w-5 h-5" />
              <span>Continue with Google</span>
            </>
          )}
        </button>
        
        <div className="mt-10 pt-8 border-t border-zinc-100 grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-lg font-bold text-zinc-900">AI</p>
            <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest">Powered</p>
          </div>
          <div className="text-center border-x border-zinc-100">
            <p className="text-lg font-bold text-zinc-900">Sync</p>
            <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest">Real-time</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-zinc-900">Secure</p>
            <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest">Encrypted</p>
          </div>
        </div>
      </div>
    </div>
  );
};
