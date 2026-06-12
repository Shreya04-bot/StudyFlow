import { create } from 'zustand'

export const useStore = create((set, get) => ({
  // Subjects
  subjects: [],
  setSubjects: (subjects) => set({ subjects }),
  addSubject: (subject) => set((s) => ({ subjects: [...s.subjects, subject] })),
  updateSubject: (id, data) => set((s) => ({
    subjects: s.subjects.map(sub => sub.id === id ? { ...sub, ...data } : sub)
  })),
  removeSubject: (id) => set((s) => ({ subjects: s.subjects.filter(sub => sub.id !== id) })),

  // Bookmarks
  bookmarks: [],
  setBookmarks: (bookmarks) => set({ bookmarks }),
  addBookmark: (bookmark) => set((s) => ({ bookmarks: [...s.bookmarks, bookmark] })),
  removeBookmark: (id) => set((s) => ({ bookmarks: s.bookmarks.filter(b => b.id !== id) })),

  // Files
  files: [],
  setFiles: (files) => set({ files }),
  addFile: (file) => set((s) => ({ files: [...s.files, file] })),
  removeFile: (id) => set((s) => ({ files: s.files.filter(f => f.id !== id) })),

  // Sessions
  sessions: [],
  setSessions: (sessions) => set({ sessions }),
  addSession: (session) => set((s) => ({ sessions: [session, ...s.sessions] })),

  // Stats
  stats: null,
  setStats: (stats) => set({ stats }),

  // Timer state
  timerRunning: false,
  timerMode: 'focus', // focus | shortBreak | longBreak
  timerSeconds: 25 * 60,
  selectedSubjectId: null,
  pomodoroCount: 0,
  setTimerRunning: (v) => set({ timerRunning: v }),
  setTimerMode: (mode) => set({ timerMode: mode }),
  setTimerSeconds: (v) => set({ timerSeconds: v }),
  setSelectedSubjectId: (id) => set({ selectedSubjectId: id }),
  incrementPomodoro: () => set((s) => ({ pomodoroCount: s.pomodoroCount + 1 })),

  // UI
  sidebarOpen: true,
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
  activeTab: 'dashboard',
  setActiveTab: (tab) => set({ activeTab: tab }),
}))
