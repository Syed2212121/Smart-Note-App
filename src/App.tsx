import React, { useState, useEffect, useMemo } from 'react';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  where, 
  orderBy,
  handleFirestoreError,
  OperationType
} from './firebase';
import { Note, UserProfile } from './types';
import { Sidebar } from './components/Sidebar';
import { NoteList } from './components/NoteList';
import { NoteEditor } from './components/NoteEditor';
import { Login } from './components/Login';
import { ErrorBoundary } from './components/ErrorBoundary';
import { summarizeNote, categorizeNote } from './services/geminiService';
import { Loader2 } from 'lucide-react';

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

function AppContent() {
  const [user, setUser] = useState<any>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsAuthReady(true);
      setIsLoading(false);
    });
    return unsubscribe;
  }, []);

  // Firestore listener
  useEffect(() => {
    if (!isAuthReady || !user) {
      setNotes([]);
      return;
    }

    const notesRef = collection(db, 'notes');
    const q = query(
      notesRef, 
      where('userId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Note[];
      setNotes(notesData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'notes');
    });

    return unsubscribe;
  }, [isAuthReady, user]);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    notes.forEach(note => {
      if (note.category && note.category !== 'General') {
        cats.add(note.category);
      }
    });
    return Array.from(cats);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    let filtered = notes;
    if (activeCategory === 'favorites') {
      filtered = notes.filter(n => n.isFavorite);
    } else if (activeCategory === 'trash') {
      // Logic for trash if implemented, for now just empty
      filtered = []; 
    } else if (activeCategory !== 'all') {
      filtered = notes.filter(n => n.category === activeCategory);
    }
    return filtered;
  }, [notes, activeCategory]);

  const selectedNote = useMemo(() => 
    notes.find(n => n.id === selectedNoteId) || null
  , [notes, selectedNoteId]);

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => signOut(auth);

  const handleNewNote = async () => {
    if (!user) return;
    
    const newNoteRef = doc(collection(db, 'notes'));
    const newNote: Note = {
      id: newNoteRef.id,
      userId: user.uid,
      title: '',
      content: '',
      tags: [],
      category: 'General',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isFavorite: false
    };

    try {
      await setDoc(newNoteRef, newNote);
      setSelectedNoteId(newNoteRef.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'notes');
    }
  };

  const handleSaveNote = async (updates: Partial<Note>) => {
    if (!selectedNoteId || !user) return;
    
    setIsSaving(true);
    try {
      const noteRef = doc(db, 'notes', selectedNoteId);
      const finalUpdates = {
        ...updates,
        updatedAt: Date.now()
      };
      await updateDoc(noteRef, finalUpdates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `notes/${selectedNoteId}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'notes', noteId));
      if (selectedNoteId === noteId) {
        setSelectedNoteId(null);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `notes/${noteId}`);
    }
  };

  const handleSummarize = async (noteId: string) => {
    const note = notes.find(n => n.id === noteId);
    if (!note || !note.content) return;

    setIsSummarizing(true);
    try {
      const [summary, categorization] = await Promise.all([
        summarizeNote(note.content),
        categorizeNote(note.content)
      ]);

      const noteRef = doc(db, 'notes', noteId);
      await updateDoc(noteRef, {
        aiSummary: summary,
        category: categorization.category,
        tags: categorization.tags,
        updatedAt: Date.now()
      });
    } catch (error) {
      console.error("AI processing failed:", error);
    } finally {
      setIsSummarizing(false);
    }
  };

  if (isLoading && !isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-10 h-10 text-zinc-900 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} isLoading={isLoading} />;
  }

  return (
    <div className="flex h-screen bg-white text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white">
      <Sidebar 
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        onNewNote={handleNewNote}
        onLogout={handleLogout}
        user={user}
      />
      
      <NoteList 
        notes={filteredNotes}
        selectedNoteId={selectedNoteId}
        onNoteSelect={setSelectedNoteId}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <NoteEditor 
        note={selectedNote}
        onSave={handleSaveNote}
        onDelete={handleDeleteNote}
        onSummarize={handleSummarize}
        isSaving={isSaving}
        isSummarizing={isSummarizing}
      />
    </div>
  );
}
