import { AIMode, WeakTopic, StudentContext, LearningStyle } from '../contexts/StudyBuddyContext';
import { getGroqResponse, getGroqQuizFeedback, getGroqSuggestedAction } from '../services/groqService';
import { findMatchingQA } from '../services/qaService';

interface AIResponseOptions {
  mode: AIMode;
  question: string;
  learningStyle: LearningStyle;
  weakTopics: WeakTopic[];
  context?: StudentContext;
  currentTopic?: string;
}

// Serious mode responses - clear, structured, educational
const seriousResponses = {
  greeting: (name: string) => `Hey ${name}! 👋 I'm Study Buddy. What can I help you with today?`,
  
  doublesolver: (topic: string, learningStyle: LearningStyle) => {
    const approaches = {
      visual: `Let me break down ${topic} visually:\n\n1. **Core Concept**: [Definition]\n2. **Visual Example**: [Diagram]\n3. **Real-world Application**: [Use case]`,
      coding: `Let's understand ${topic} through code:\n\n\`\`\`typescript\n// Example implementation\n\`\`\``,
      theory: `Here's the theoretical foundation of ${topic}:\n\n1. **Definition**\n2. **Key Principles**\n3. **Mathematical Framework**`
    };
    return approaches[learningStyle];
  },

  struggle: (topic: string, occurrences: number) => {
    if (occurrences === 2) {
      return `I noticed you had trouble with **${topic}** before. Want me to explain it differently this time?`;
    } else if (occurrences > 2) {
      return `This is the ${occurrences}th time **${topic}** is giving you trouble. Let's nail this—I have 3 approaches we haven't tried yet.`;
    }
    return `Stuck on **${topic}**? No problem, let's work through it step by step.`;
  },

  progress: (percent: number, weakAreas: string[]) => {
    if (percent < 30) {
      return `You're ${percent}% through. Noticed you're struggling with: ${weakAreas.join(', ')}. Want me to focus on those?`;
    } else if (percent < 70) {
      return `Nice! ${percent}% done. Keep the momentum. Let's work on ${weakAreas[0]} to push past 70%.`;
    } else {
      return `Crushing it! ${percent}% complete. Just need to solidify ${weakAreas[0] || 'a few final concepts'}.`;
    }
  },

  feedback: (score: number, topic: string) => {
    if (score >= 80) {
      return `Excellent work on **${topic}**! Your understanding is solid. Ready for the next level?`;
    } else if (score >= 60) {
      return `Good effort on **${topic}**. Let's clarify the concepts you found tricky.`;
    } else {
      return `**${topic}** needs more review. Here's a simplified breakdown:`;
    }
  }
};

// Savage mode responses - sarcastic, playful, motivating
const savageResponses = {
  greeting: (name: string) => `Yo ${name}! 🔥 Savage Mode activated. Let's actually learn something today.`,

  doublesolver: (topic: string, learningStyle: LearningStyle) => {
    const approaches = {
      visual: `Alright, visual learner—buckle up. Here's ${topic} without the boring stuff:\n\n[Clear visuals incoming]`,
      coding: `Time to code your way through **${topic}**. Stop overthinking, start building:\n\n\`\`\`typescript\n// The way it actually works\n\`\`\``,
      theory: `You want theory? Let's make **${topic}** so clear you'll wonder why you ever struggled.`
    };
    return approaches[learningStyle];
  },

  struggle: (topic: string, occurrences: number) => {
    const roasts = [
      `**${topic}** again? Come on, we've been through this ${occurrences} times. But okay, let's go again. 😏`,
      `Hold up—**${topic}** is still haunting you? Alright, I'm bringing out the big guns this time.`,
      `${topic}... again... FOR THE ${occurrences}TH TIME?! 💀 Fine, let's destroy this once and for all.`
    ];
    return roasts[Math.min(occurrences - 1, roasts.length - 1)];
  },

  progress: (percent: number, weakAreas: string[]) => {
    if (percent < 30) {
      return `${percent}%? We're just getting started, don't get comfortable. Let's tackle ${weakAreas[0]}.`;
    } else if (percent < 70) {
      return `${percent}%! The hardest part's behind you. Time to finish strong. Let me help with ${weakAreas[0]}.`;
    } else {
      return `${percent}% already?! Okay, I'm impressed. One more push on **${weakAreas[0] || 'the final boss'}**.`;
    }
  },

  feedback: (score: number, topic: string) => {
    if (score >= 80) {
      return `${score}% on **${topic}**? 🔥 Now THAT'S what I'm talking about. You're unstoppable.`;
    } else if (score >= 60) {
      return `${score}% is respectable, but let's be real—**${topic}** still has your number. Let's change that.`;
    } else {
      return `Ouch, ${score}% on **${topic}**. But hey, at least you know exactly what to fix. Let's do this.`;
    }
  }
};

const getResponseSet = (mode: AIMode) => {
  return mode === 'serious' ? seriousResponses : savageResponses;
};

export async function generateAIResponse(options: AIResponseOptions): Promise<string> {
  const { mode, question, learningStyle, weakTopics, context } = options;

  try {
    // First, try to find matching Q&A from database (temporary solution)
    console.log('[Study Buddy] Searching Q&A database for:', question);
    const matchedQA = await findMatchingQA(question);
    
    if (matchedQA) {
      console.log('[Study Buddy] Found matching Q&A, relevance:', matchedQA.relevanceScore);
      
      // Wrap the answer with a personality greeting
      const greeting = mode === 'serious'
        ? `Great question! Here's what I found:\n\n`
        : `Oh, interesting! Let me break this down:\n\n`;
      
      return greeting + matchedQA.answer;
    }
    
    console.log('[Study Buddy] No matching Q&A found, trying Groq API...');
    // Fallback to Groq API if no match found
    const response = await getGroqResponse({
      mode,
      question,
      learningStyle,
      weakTopics,
      context,
    });

    return response;
  } catch (error) {
    console.error('Error getting AI response:', error);
    // Fallback to static response if everything fails
    const responses = getResponseSet(mode);
    return responses.doublesolver(options.currentTopic || 'this topic', learningStyle);
  }
}

// Generate a contextual greeting
export function generateGreeting(name: string, mode: AIMode): string {
  const responses = getResponseSet(mode);
  return responses.greeting(name);
}

// Generate quiz feedback
export async function generateQuizFeedback(
  score: number,
  mode: AIMode,
  wrongAnswers: string[] = []
): Promise<string> {
  try {
    const feedback = await getGroqQuizFeedback(score, 'this topic', wrongAnswers, mode);
    return feedback;
  } catch (error) {
    console.error('Error generating quiz feedback:', error);
    // Fallback to static feedback
    const baseFeedback = [
      mode === 'serious'
        ? `Score: ${score}%. Here's what needs work:`
        : `${score}%? Alright, here's the reality check:`,
    ];

    wrongAnswers.forEach(answer => {
      baseFeedback.push(`• ${answer}`);
    });

    if (mode === 'savage') {
      if (score >= 80) {
        baseFeedback.push("You're on fire! 🔥");
      } else if (score >= 60) {
        baseFeedback.push("Not bad, but let's get that higher.");
      } else {
        baseFeedback.push("Time to hit the books and come back stronger!");
      }
    }

    return baseFeedback.join('\n');
  }
}

// Adaptive difficulty for quizzes
export function getAdaptiveDifficulty(recentScores: number[]): 'easy' | 'medium' | 'hard' {
  if (recentScores.length === 0) return 'medium';

  const avgScore = recentScores.reduce((a, b) => a + b) / recentScores.length;

  if (avgScore >= 80) return 'hard';
  if (avgScore >= 60) return 'medium';
  return 'easy';
}

// Suggest next action based on context
export async function suggestNextAction(
  context: StudentContext,
  weakTopics: WeakTopic[],
  mode: AIMode
): Promise<string> {
  try {
    const suggestion = await getGroqSuggestedAction(context, weakTopics, mode);
    return suggestion;
  } catch (error) {
    console.error('Error getting suggested action:', error);
    // Fallback to static suggestions
    const suggestions = {
      serious: {
        quiz: "Ready to test your knowledge? I can generate a quiz from your weak areas.",
        review: "Let's review your weak topics to solidify the concepts.",
        next: "Feeling confident? Let's move to the next lesson.",
      },
      savage: {
        quiz: "Time for a ruthless quiz on your weak spots? 😤",
        review: "Let's go back and demolish those weak topics.",
        next: "Crushed this level? Let's get to the next one!",
      },
    };

    const sug = suggestions[mode];

    if (weakTopics.length > 0 && (context.lastQuizScore || 0) < 70) {
      return sug.review;
    } else if (context.progress > 50) {
      return sug.next;
    } else {
      return sug.quiz;
    }
  }
}
