import { useState, useEffect, useRef } from 'react';
import { Send, X, Zap, BookOpen, TrendingUp, Award } from 'lucide-react';
import { useStudyBuddy } from '../contexts/StudyBuddyContext';
import { generateAIResponse, generateQuizFeedback } from '../utils/aiResponseEngine';

interface Quiz {
  id: string;
  question: string;
  options: string[];
  correct: number;
}

export default function StudyBuddyStudio() {
  const {
    isExpanded,
    setIsExpanded,
    mode,
    setMode,
    messages,
    addMessage,
    studentContext,
    weakTopics,
    learningStyle,
    setLearningStyle,
    badges,
    streak,
    totalInteractions,
    successRate,
  } = useStudyBuddy();

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeTab, setActiveTab] = useState<
    'chat' | 'insights' | 'quiz' | 'weak-topics'
  >('chat');
  const [quizMode, setQuizMode] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    addMessage({
      role: 'user',
      content: input,
      type: 'question',
    });

    setInput('');
    inputRef.current?.focus();
    setIsTyping(true);

    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));

    try {
      const response = await generateAIResponse({
        mode,
        question: input,
        learningStyle,
        weakTopics,
        context: studentContext,
      });

      addMessage({
        role: 'assistant',
        content: response,
        type: 'question',
      });
    } catch (error) {
      console.error('Failed to generate response:', error);
      addMessage({
        role: 'assistant',
        content: "Oops! Something went wrong. Try again!",
        type: 'question',
      });
    } finally {
      setIsTyping(false);
    }
  };

  const generateQuiz = async () => {
    setQuizMode(true);
    setIsTyping(true);

    // Simulated quiz generation
    const quizzes: Quiz[] = [
      {
        id: '1',
        question: 'What is the primary concept of this lesson?',
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correct: 0,
      },
      {
        id: '2',
        question: 'How does this relate to previous lessons?',
        options: ['In multiple ways', 'Not at all', 'Only theoretically', 'Fundamentally'],
        correct: 0,
      },
    ];

    const quiz = quizzes[Math.floor(Math.random() * quizzes.length)];
    setCurrentQuiz(quiz);
    setIsTyping(false);
  };

  const handleQuizAnswer = async (answerIndex: number) => {
    if (!currentQuiz) return;

    const isCorrect = answerIndex === currentQuiz.correct;
    if (isCorrect) setQuizScore(prev => prev + 10);

    const feedback = await generateQuizFeedback(
      isCorrect ? 100 : 30,
      mode,
      isCorrect ? [] : ['Review the key concepts']
    );

    addMessage({
      role: 'assistant',
      content: feedback,
      type: 'feedback',
    });

    setCurrentQuiz(null);
    setQuizMode(false);
  };

  if (!isExpanded) return null;

  return (
    <div className="fixed inset-0 bg-gray-50 z-50 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-8 py-6 shadow-lg">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div>
            <h1 className="text-3xl font-bold">Study Buddy Studio</h1>
            <p className="text-blue-100 text-sm mt-1">
              {mode === 'serious'
                ? '📚 Let\'s focus and learn'
                : '🔥 Go hard or go home'}
            </p>
          </div>
          <button
            onClick={() => setIsExpanded(false)}
            className="p-3 hover:bg-blue-500 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto">
          {/* Stats */}
          <div className="p-6 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm">Your Stats</h3>
            <div className="space-y-3">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-3 rounded-lg">
                <div className="text-xs text-gray-600">Streak</div>
                <div className="text-2xl font-bold text-blue-600">{streak}</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-3 rounded-lg">
                <div className="text-xs text-gray-600">Success Rate</div>
                <div className="text-2xl font-bold text-green-600">{successRate}%</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-3 rounded-lg">
                <div className="text-xs text-gray-600">Interactions</div>
                <div className="text-2xl font-bold text-purple-600">
                  {totalInteractions}
                </div>
              </div>
            </div>
          </div>

          {/* Badges */}
          {badges.length > 0 && (
            <div className="p-6 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-4 text-sm flex items-center space-x-2">
                <Award className="w-4 h-4" />
                <span>Badges</span>
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {badges.map((badge, idx) => (
                  <div
                    key={idx}
                    className="bg-yellow-100 text-yellow-700 px-3 py-2 rounded text-xs font-semibold text-center"
                  >
                    {badge}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="p-4 border-b border-gray-200">
            <div className="space-y-2">
              {[
                { id: 'chat', label: 'Chat', icon: '💬' },
                { id: 'insights', label: 'Insights', icon: '📊' },
                { id: 'quiz', label: 'Quiz', icon: '❓' },
                { id: 'weak-topics', label: 'Weak Areas', icon: '⚠️' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm font-medium transition ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="p-4">
            <button
              onClick={() => setMode(mode === 'serious' ? 'savage' : 'serious')}
              className="w-full flex items-center space-x-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition font-semibold text-sm"
            >
              <Zap className="w-4 h-4" />
              <span>
                {mode === 'serious' ? 'Switch to Savage' : 'Go Serious'}
              </span>
            </button>
          </div>
        </div>

        {/* Main Panel */}
        <div className="flex-1 flex flex-col">
          {/* Chat Tab */}
          {activeTab === 'chat' && (
            <>
              <div className="flex-1 overflow-y-auto p-8 space-y-4">
                {messages.length === 0 && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600 text-lg">
                        Start a conversation with Study Buddy
                      </p>
                      <p className="text-gray-500 text-sm mt-2">
                        Ask anything about your current lesson or progress
                      </p>
                    </div>
                  </div>
                )}
                {messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-2xl px-6 py-4 rounded-lg ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white rounded-br-none'
                          : 'bg-gray-100 text-gray-800 rounded-bl-none'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 text-gray-800 px-6 py-4 rounded-lg rounded-bl-none">
                      <div className="flex space-x-2">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                        <div
                          className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: '0.2s' }}
                        />
                        <div
                          className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: '0.4s' }}
                        />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t border-gray-200 bg-white p-6">
                <form onSubmit={handleSendMessage} className="flex space-x-3">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Ask anything..."
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={isTyping}
                  />
                  <button
                    type="submit"
                    disabled={isTyping || !input.trim()}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg transition flex items-center justify-center"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </>
          )}

          {/* Insights Tab */}
          {activeTab === 'insights' && (
            <div className="flex-1 overflow-y-auto p-8">
              <div className="max-w-4xl space-y-6">
                <div className="bg-white rounded-lg p-6 border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    <span>Learning Insights</span>
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Progress</p>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-blue-600 h-3 rounded-full transition-all"
                          style={{ width: `${studentContext.progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        {studentContext.progress}% complete
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Learning Style</p>
                      <div className="flex space-x-2">
                        {['visual', 'coding', 'theory'].map(style => (
                          <button
                            key={style}
                            onClick={() => setLearningStyle(style as any)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                              learningStyle === style
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {style.charAt(0).toUpperCase() + style.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Suggested Next Actions */}
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
                  <p className="font-semibold text-gray-900 mb-3">Next Step</p>
                  <p className="text-gray-700 text-sm">
                    Keep pushing forward and focus on your weak areas!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Quiz Tab */}
          {activeTab === 'quiz' && (
            <div className="flex-1 flex flex-col p-8">
              {!quizMode ? (
                <div className="flex items-center justify-center h-full">
                  <button
                    onClick={generateQuiz}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition shadow-lg hover:shadow-xl"
                  >
                    Start Adaptive Quiz
                  </button>
                </div>
              ) : currentQuiz ? (
                <div className="max-w-2xl mx-auto w-full">
                  <h3 className="text-2xl font-semibold text-gray-900 mb-8">
                    {currentQuiz.question}
                  </h3>
                  <div className="space-y-3">
                    {currentQuiz.options.map((option, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleQuizAnswer(idx)}
                        className="w-full text-left px-6 py-4 border-2 border-gray-200 rounded-lg hover:border-blue-600 hover:bg-blue-50 transition text-gray-700 font-medium"
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4 mt-8">
                  <p className="text-lg font-semibold text-gray-900">
                    Quiz Complete! 🎉
                  </p>
                  <p className="text-gray-600">Score: {quizScore}%</p>
                </div>
              )}
            </div>
          )}

          {/* Weak Topics Tab */}
          {activeTab === 'weak-topics' && (
            <div className="flex-1 overflow-y-auto p-8">
              <div className="max-w-4xl">
                {weakTopics.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-600">No weak topics identified yet.</p>
                    <p className="text-gray-500 text-sm mt-2">
                      Keep learning and interacting!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {weakTopics.map(topic => (
                      <div
                        key={topic.id}
                        className="bg-white border border-gray-200 rounds-lg p-4 rounded-lg hover:shadow-md transition"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-gray-900">
                              {topic.topic}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {topic.occurrences} struggles •{' '}
                              {new Date(topic.lastOccurrence).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                              Review
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
