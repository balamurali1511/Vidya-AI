import { useState, useEffect } from 'react';
import { RotateCw, Check, X, TrendingUp } from 'lucide-react';
import { useStudyBuddy } from '../contexts/StudyBuddyContext';
import { getAdaptiveDifficulty, generateQuizFeedback } from '../utils/aiResponseEngine';

export interface QuizQuestion {
  id: string;
  question: string;
  topic: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  relatedWeakArea?: string;
}

interface QuizGeneratorProps {
  courseId?: string;
  onComplete?: (score: number, feedback: string) => void;
}

// Question bank - can be extended with real content
const QUESTION_BANK: QuizQuestion[] = [
  {
    id: '1',
    question: 'What is the primary purpose of this concept?',
    topic: 'general-understanding',
    options: [
      'Option A - Incorrect description',
      'Option B - Incorrect description',
      'Option C - Correct description',
      'Option D - Incorrect description',
    ],
    correctAnswer: 2,
    explanation: 'This is the correct answer because...',
    difficulty: 'easy',
  },
  {
    id: '2',
    question: 'How does this relate to the previous lesson?',
    topic: 'concept-linking',
    options: [
      'They are completely unrelated',
      'This builds upon the foundation from the previous lesson',
      'This contradicts the previous lesson',
      'There is a loose connection',
    ],
    correctAnswer: 1,
    explanation: 'This concept builds directly on...',
    difficulty: 'medium',
  },
  {
    id: '3',
    question: 'Which application best demonstrates this principle?',
    topic: 'application',
    options: [
      'Use case A',
      'Use case B',
      'Use case C',
      'Use case D',
    ],
    correctAnswer: 1,
    explanation: 'This use case demonstrates the principle because...',
    difficulty: 'medium',
  },
  {
    id: '4',
    question: 'What would happen if you violated this principle?',
    topic: 'edge-cases',
    options: [
      'Nothing significant would change',
      'The system would fail catastrophically',
      'Unexpected behavior would occur',
      'Performance would improve',
    ],
    correctAnswer: 2,
    explanation: 'Violating this principle leads to...',
    difficulty: 'hard',
  },
];

export default function QuizGenerator({ courseId, onComplete }: QuizGeneratorProps) {
  const { mode, weakTopics, addMessage, addWeakTopic } = useStudyBuddy();

  const [quizState, setQuizState] = useState<'idle' | 'in-progress' | 'completed'>(
    'idle'
  );
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [stats, setStats] = useState({ correct: 0, incorrect: 0, skipped: 0 });

  // Initialize quiz with adaptive difficulty
  useEffect(() => {
    if (quizState === 'idle') {
      const difficulty = getAdaptiveDifficulty(
        [75, 80, 65] // Example recent scores - in real app, get from DB
      );

      // Select questions based on difficulty and weak areas
      const selectedQuestions = selectAdaptiveQuestions(difficulty);
      setQuestions(selectedQuestions);
      setAnswers(new Array(selectedQuestions.length).fill(null));
    }
  }, [quizState]);

  const selectAdaptiveQuestions = (difficulty: 'easy' | 'medium' | 'hard'): QuizQuestion[] => {
    // Filter questions by difficulty with some variation
    let filtered = QUESTION_BANK.filter(q => {
      if (difficulty === 'easy') return q.difficulty === 'easy';
      if (difficulty === 'medium') return q.difficulty !== 'hard';
      return true; // hard includes all
    });

    // Prioritize weak topics if any
    if (weakTopics.length > 0) {
      const weakTopicNames = weakTopics.map(wt => wt.topic.toLowerCase());
      filtered = filtered.sort((a, b) => {
        const aIsWeak = weakTopicNames.some(wt => a.topic.includes(wt));
        const bIsWeak = weakTopicNames.some(wt => b.topic.includes(wt));
        return (aIsWeak ? -1 : 1) - (bIsWeak ? -1 : 1);
      });
    }

    return filtered.slice(0, 5); // Generate 5 questions
  };

  const handleAnswerSelect = (optionIndex: number) => {
    setSelectedAnswer(optionIndex);
  };

  const handleSubmitAnswer = async () => {
    if (selectedAnswer === null) return;

    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = selectedAnswer;
    setAnswers(newAnswers);

    if (isCorrect) {
      setScore(prev => prev + 10);
      setStats(prev => ({ ...prev, correct: prev.correct + 1 }));
    } else {
      setStats(prev => ({ ...prev, incorrect: prev.incorrect + 1 }));
      // Track this as a weak topic
      await addWeakTopic(currentQuestion.topic);
    }

    setShowFeedback(true);
    setSelectedAnswer(null);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setShowFeedback(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    const finalScore = Math.round((score / (questions.length * 10)) * 100);
    setQuizState('completed');

    const feedback = await generateQuizFeedback(finalScore, mode, [
      ...Array(stats.incorrect)
        .fill(null)
        .map(() => 'Review key concepts'),
    ]);

    addMessage({
      role: 'assistant',
      content: feedback,
      type: 'feedback',
    });

    onComplete?.(finalScore, feedback);
  };

  if (questions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Loading adaptive quiz...</p>
        </div>
      </div>
    );
  }

  if (quizState === 'idle') {
    return (
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-8 text-center">
        <TrendingUp className="w-12 h-12 text-blue-600 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Ready for a Quiz?</h3>
        <p className="text-gray-700 mb-6">
          {weakTopics.length > 0
            ? "I've customized this quiz based on your weak areas."
            : "Let's test your knowledge with an adaptive quiz."}
        </p>
        <button
          onClick={() => setQuizState('in-progress')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition"
        >
          Start Quiz
        </button>
      </div>
    );
  }

  if (quizState === 'completed') {
    return (
      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-8 text-center">
        <Check className="w-12 h-12 text-green-600 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Quiz Complete! 🎉</h3>
        <div className="grid grid-cols-3 gap-4 my-6">
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600">Correct</p>
            <p className="text-2xl font-bold text-green-600">{stats.correct}</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600">Incorrect</p>
            <p className="text-2xl font-bold text-red-600">{stats.incorrect}</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600">Score</p>
            <p className="text-2xl font-bold text-blue-600">{Math.round((score / (questions.length * 10)) * 100)}%</p>
          </div>
        </div>
        <button
          onClick={() => {
            setQuizState('idle');
            setCurrentQuestionIndex(0);
            setScore(0);
            setStats({ correct: 0, incorrect: 0, skipped: 0 });
            setShowFeedback(false);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition inline-flex items-center gap-2"
        >
          <RotateCw className="w-5 h-5" />
          Take Another Quiz
        </button>
      </div>
    );
  }

  // Quiz in progress
  const currentQuestion = questions[currentQuestionIndex];
  const isAnswered = selectedAnswer !== null;
  const isCorrect = isAnswered && selectedAnswer === currentQuestion.correctAnswer;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-gray-700">
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
          <span className="text-sm font-semibold text-blue-600">
            Score: {score} / {questions.length * 10}
          </span>
        </div>
        <div className="w-full bg-gray-300 rounded-full h-2 overflow-hidden">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-white rounded-lg p-8 shadow-md">
        <h3 className="text-lg font-bold text-gray-900 mb-6">{currentQuestion.question}</h3>

        {/* Options */}
        <div className="space-y-3 mb-8">
          {currentQuestion.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => !showFeedback && handleAnswerSelect(idx)}
              disabled={showFeedback}
              className={`w-full text-left p-4 rounded-lg border-2 transition ${
                showFeedback
                  ? idx === currentQuestion.correctAnswer
                    ? 'border-green-500 bg-green-50'
                    : idx === selectedAnswer
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-300 text-gray-500'
                  : selectedAnswer === idx
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-300 hover:border-blue-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>{option}</span>
                {showFeedback && (
                  <>
                    {idx === currentQuestion.correctAnswer && (
                      <Check className="w-5 h-5 text-green-600" />
                    )}
                    {idx === selectedAnswer && !isCorrect && (
                      <X className="w-5 h-5 text-red-600" />
                    )}
                  </>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Feedback */}
        {showFeedback && (
          <div
            className={`p-4 rounded-lg mb-6 ${
              isCorrect
                ? 'bg-green-100 border border-green-300 text-green-800'
                : 'bg-red-100 border border-red-300 text-red-800'
            }`}
          >
            <p className="font-semibold mb-2">
              {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
            </p>
            <p className="text-sm">{currentQuestion.explanation}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          {!showFeedback ? (
            <button
              onClick={handleSubmitAnswer}
              disabled={!isAnswered}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition"
            >
              Submit Answer
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
            >
              {currentQuestionIndex === questions.length - 1
                ? 'Finish Quiz'
                : 'Next Question'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
