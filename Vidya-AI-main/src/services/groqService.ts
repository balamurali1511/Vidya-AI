import { createClient } from '@supabase/supabase-js';
import { AIMode, StudentContext, LearningStyle } from '../contexts/StudyBuddyContext';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export interface GroqResponseOptions {
  mode: AIMode;
  question: string;
  learningStyle: LearningStyle;
  weakTopics?: Array<{ topic: string; occurrences: number }>;
  context?: StudentContext & { currentLessonTitle?: string };
}

/**
 * Get AI response from Groq API via Supabase Edge Function (secure backend proxy)
 */
export async function getGroqResponse(options: GroqResponseOptions): Promise<string> {
  const { mode, question, learningStyle, weakTopics = [], context } = options;

  try {
    const { data, error } = await supabase.functions.invoke(
      'study-buddy-ai',
      {
        body: {
          mode,
          question,
          learningStyle,
          weakTopics: weakTopics || [],
          context: context || {},
        },
      }
    );

    if (error) {
      console.error('Edge Function Error:', error);
      throw new Error(error.message || 'Failed to get AI response');
    }

    return data?.response || 'I had trouble understanding that.';
  } catch (error) {
    console.error('Study Buddy AI Error:', error);
    throw new Error('Failed to get AI response. Please try again.');
  }
}


/**
 * Get quiz feedback from Groq via Edge Function
 */
export async function getGroqQuizFeedback(
  score: number,
  topic: string,
  wrongAnswers: string[],
  mode: AIMode
): Promise<string> {
  try {
    const { data, error } = await supabase.functions.invoke(
      'study-buddy-ai',
      {
        body: {
          mode,
          question: `Student scored ${score}% on a quiz about "${topic}". 
Wrong answers: ${wrongAnswers.join(', ')}
Give brief, actionable feedback on what to review.`,
          learningStyle: 'theory',
          context: {},
        },
      }
    );

    if (error) throw new Error(error.message);
    return data?.response || 'Great effort! Review the key concepts and try again.';
  } catch (error) {
    console.error('Quiz Feedback Error:', error);
    throw error;
  }
}

/**
 * Get next suggested action from Groq via Edge Function
 */
export async function getGroqSuggestedAction(
  context: StudentContext,
  weakTopics: Array<{ topic: string }>,
  mode: AIMode
): Promise<string> {
  try {
    const { data, error } = await supabase.functions.invoke(
      'study-buddy-ai',
      {
        body: {
          mode,
          question: `Progress: ${context.progress}%. Weak areas: ${weakTopics.map(t => t.topic).join(', ') || 'None yet'}. 
What should the student do next?`,
          learningStyle: 'theory',
          context,
        },
      }
    );

    if (error) throw new Error(error.message);
    return data?.response || 'Keep pushing forward!';
  } catch (error) {
    console.error('Suggested Action Error:', error);
    throw error;
  }
}
