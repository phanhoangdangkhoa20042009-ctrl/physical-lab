import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Note, Flashcard } from '@/src/domain/types';
import { SEED_NOTES, SEED_FLASHCARDS } from '@/src/components/second_brain/initialData';

interface UserProfile {
    name: string;
    level: number;
    xp: number;
    xpToNextLevel: number;
    rank: string;
    dayStreak: number;
    accuracy: number;
    totalXp: number;
    lastActiveDate: string;
}

interface SecondBrainState {
    currentView: string;
    userProfile: UserProfile | null;
    notes: Note[];
    flashcards: Flashcard[];
    
    setCurrentView: (view: string) => void;
    initializeProfile: () => void;
    addNote: (note: Note) => void;
    updateNote: (id: string, updates: Partial<Note>) => void;
    deleteNote: (id: string) => void;
    addFlashcard: (card: Flashcard) => void;
    deleteFlashcard: (id: string) => void;
    updateFlashcard: (id: string, updates: Partial<Flashcard>) => void;
    addXP: (amount: number) => void;
    reset: () => void;
}

export const useSecondBrainStore = create<SecondBrainState>()(
    persist(
        (set) => ({
            currentView: 'dashboard',
            userProfile: null,
            notes: SEED_NOTES,
            flashcards: SEED_FLASHCARDS,
            
            setCurrentView: (view) => set({ currentView: view }),
            
            initializeProfile: () => set((state) => {
                if (state.userProfile) return {};
                const today = new Date().toISOString().split('T')[0];
                return {
                    userProfile: {
                        name: 'Học sinh', level: 1, xp: 0, xpToNextLevel: 1000,
                        rank: 'Explorer', dayStreak: 1, accuracy: 85,
                        totalXp: 0, lastActiveDate: today
                    }
                };
            }),
            
            addNote: (note) => set((state) => ({ notes: [...state.notes, note] })),
            updateNote: (id, updates) => set((state) => ({
                notes: state.notes.map(n => n.id === id ? { ...n, ...updates } : n)
            })),
            deleteNote: (id) => set((state) => ({ notes: state.notes.filter(n => n.id !== id) })),
            addFlashcard: (card) => set((state) => ({ flashcards: [...state.flashcards, card] })),
            deleteFlashcard: (id) => set((state) => ({ flashcards: state.flashcards.filter(f => f.id !== id) })),
            updateFlashcard: (id, updates) => set((state) => ({
                flashcards: state.flashcards.map(f => f.id === id ? { ...f, ...updates } : f)
            })),
            
            addXP: (amount) => set((state) => {
                if (!state.userProfile) return {};
                const newXp = state.userProfile.xp + amount;
                const levelUp = newXp >= state.userProfile.xpToNextLevel;
                return {
                    userProfile: {
                        ...state.userProfile,
                        xp: levelUp ? newXp - state.userProfile.xpToNextLevel : newXp,
                        level: levelUp ? state.userProfile.level + 1 : state.userProfile.level,
                        totalXp: state.userProfile.totalXp + amount,
                    }
                };
            }),
            reset: () => set({
                currentView: 'dashboard',
                userProfile: null,
                notes: SEED_NOTES,
                flashcards: SEED_FLASHCARDS,
            }),
        }),
        { 
            name: 'physical-lab-second-brain-v15',
            version: 15,
            merge: (persistedState: any, currentState) => {
                if (!persistedState) return currentState;
                
                // Merge Seed Notes with user created notes
                const existingNotes: Note[] = persistedState.notes || [];
                const mergedNotes = [...SEED_NOTES];
                existingNotes.forEach(userNote => {
                    const idx = mergedNotes.findIndex(n => n.id === userNote.id);
                    if (idx >= 0) {
                        // Keep enriched seed note content while preserving user tags or updates if any
                        mergedNotes[idx] = { ...mergedNotes[idx], ...userNote, content: mergedNotes[idx].content };
                    } else {
                        mergedNotes.push(userNote);
                    }
                });

                // Merge Seed Flashcards
                const existingCards: Flashcard[] = persistedState.flashcards || [];
                const mergedCards = [...SEED_FLASHCARDS];
                existingCards.forEach(userCard => {
                    const idx = mergedCards.findIndex(c => c.id === userCard.id);
                    if (idx >= 0) {
                        mergedCards[idx] = { ...mergedCards[idx], streak: userCard.streak, status: userCard.status, nextReview: userCard.nextReview };
                    } else {
                        mergedCards.push(userCard);
                    }
                });

                return {
                    ...currentState,
                    ...persistedState,
                    notes: mergedNotes,
                    flashcards: mergedCards,
                };
            }
        }
    )
);

export default useSecondBrainStore;
