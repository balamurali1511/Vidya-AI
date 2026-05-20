import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

export type AIMode = 'serious' | 'savage';
export type LearningStyle = 'visual' | 'coding' | 'theory';

export interface WeakTopic {
  id: string;
  topic: string;
  occurrences: number;
  lastOccurrence: string;
  relatedLesson?: string;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  type: 'question' | 'explanation' | 'quiz' | 'feedback';
}

export interface StudentContext {
  currentCourseId?: string;
  currentLessonId?: string;
  progress: number; // 0-100
  lastQuizScore?: number;
  timeSpentMinutes: number;
}

export interface StudyBuddyContextType {
  // Mode & UI
  mode: AIMode;
  setMode: (mode: AIMode) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  isExpanded: boolean;
  setIsExpanded: (expanded: boolean) => void;

  // Messages & Chat
  messages: AIMessage[];
  addMessage: (message: Omit<AIMessage, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;

  // Learning Data
  studentContext: StudentContext;
  setStudentContext: (context: Partial<StudentContext>) => void;
  weakTopics: WeakTopic[];
  addWeakTopic: (topic: string, lessonId?: string) => Promise<void>;
  learningStyle: LearningStyle;
  setLearningStyle: (style: LearningStyle) => void;

  // Interaction
  streak: number;
  badges: string[];
  isLoading: boolean;
  
  // Analytics
  totalInteractions: number;
  successRate: number;
}

const StudyBuddyContext = createContext<StudyBuddyContextType | undefined>(undefined);

export function StudyBuddyProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  // UI State
  const [mode, setMode] = useState<AIMode>('serious');
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Messages
  const [messages, setMessages] = useState<AIMessage[]>([]);

  // Learning Data
  const [studentContext, setStudentContextState] = useState<StudentContext>({
    progress: 0,
    timeSpentMinutes: 0,
  });
  const [weakTopics, setWeakTopics] = useState<WeakTopic[]>([]);
  const [learningStyle, setLearningStyle] = useState<LearningStyle>('theory');

  // Analytics
  const [streak, setStreak] = useState(0);
  const [badges, setBadges] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalInteractions, setTotalInteractions] = useState(0);
  const [successRate, setSuccessRate] = useState(0);

  // Load user's Study Buddy preferences on mount
  const loadUserPreferences = useCallback(async () => {
    if (!user?.id) return;
    try {
      const { data, error } = await supabase
        .from('study_buddy_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 = not found

      if (data) {
        setMode(data.mode || 'serious');
        setLearningStyle(data.learning_style || 'theory');
        setStreak(data.streak || 0);
        setBadges(data.badges || []);
      }

      // Load weak topics
      const { data: weakData } = await supabase
        .from('weak_topics')
        .select('*')
        .eq('user_id', user.id)
        .order('last_occurrence', { ascending: false });

      if (weakData) {
        setWeakTopics(weakData);
      }
    } catch (error) {
      console.error('Failed to load Study Buddy preferences:', error);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) {
      loadUserPreferences();
    }
  }, [user?.id, loadUserPreferences]);

  const addMessage = useCallback((message: Omit<AIMessage, 'id' | 'timestamp'>) => {
    const newMessage: AIMessage = {
      ...message,
      id: Math.random().toString(36).substring(7),
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newMessage]);
    setTotalInteractions(prev => prev + 1);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const setStudentContext = useCallback((context: Partial<StudentContext>) => {
    setStudentContextState(prev => ({ ...prev, ...context }));
  }, []);

  const addWeakTopic = useCallback(async (topic: string, lessonId?: string) => {
    if (!user?.id) return;

    try {
      const existing = weakTopics.find(
        t => t.topic.toLowerCase() === topic.toLowerCase()
      );

      if (existing) {
        // Update occurrence count
        const { error } = await supabase
          .from('weak_topics')
          .update({
            occurrences: existing.occurrences + 1,
            last_occurrence: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (error) throw error;
        setWeakTopics(prev =>
          prev.map(t =>
            t.id === existing.id
              ? {
                  ...t,
                  occurrences: t.occurrences + 1,
                  lastOccurrence: new Date().toISOString(),
                }
              : t
          )
        );
      } else {
        // Create new weak topic
        const { data, error } = await supabase
          .from('weak_topics')
          .insert({
            user_id: user.id,
            topic,
            lesson_id: lessonId,
            occurrences: 1,
            last_occurrence: new Date().toISOString(),
          })
          .select()
          .single();

        if (error) throw error;
        if (data) {
          setWeakTopics(prev => [...prev, data]);
        }
      }
    } catch (error) {
      console.error('Failed to add weak topic:', error);
    }
  }, [user?.id, weakTopics]);

  const value: StudyBuddyContextType = {
    mode,
    setMode,
    isOpen,
    setIsOpen,
    isExpanded,
    setIsExpanded,
    messages,
    addMessage,
    clearMessages,
    studentContext,
    setStudentContext,
    weakTopics,
    addWeakTopic,
    learningStyle,
    setLearningStyle,
    streak,
    badges,
    isLoading,
    totalInteractions,
    successRate,
  };

  return (
    <StudyBuddyContext.Provider value={value}>
      {children}
    </StudyBuddyContext.Provider>
  );
}

export function useStudyBuddy() {
  const context = useContext(StudyBuddyContext);
  if (context === undefined) {
    throw new Error('useStudyBuddy must be used within StudyBuddyProvider');
  }
  return context;
}
