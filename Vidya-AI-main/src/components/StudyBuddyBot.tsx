import { useState, useEffect } from 'react';
import { Send, X, Maximize2, MessageCircle, Zap } from 'lucide-react';
import { useStudyBuddy } from '../contexts/StudyBuddyContext';
import { generateAIResponse, generateGreeting } from '../utils/aiResponseEngine';
import { useAuth } from '../contexts/AuthContext';

export default function StudyBuddyBot() {
  const {
    isOpen,
    setIsOpen,
    isExpanded,
    setIsExpanded,
    mode,
    setMode,
    messages,
    addMessage,
    studentContext,
    weakTopics,
    learningStyle,
  } = useStudyBuddy();
  const { profile: authProfile } = useAuth();

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showHint, setShowHint] = useState(true);

  // Auto-greet on first open
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setTimeout(() => {
        const greeting = generateGreeting(
          authProfile?.full_name?.split(' ')[0] || 'Friend',
          mode
        );
        addMessage({
          role: 'assistant',
          content: greeting,
          type: 'question',
        });
      }, 300);
    }
  }, [isOpen, messages.length, mode, authProfile?.full_name, addMessage]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    addMessage({
      role: 'user',
      content: input,
      type: 'question',
    });

    setInput('');
    setIsTyping(true);
    setShowHint(false);

    // Simulate typing delay (more human-like)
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
        content: "Hmm, I hit a snag. Try rephrasing that question!",
        type: 'question',
      });
    } finally {
      setIsTyping(false);
    }
  };

  const toggleMode = () => {
    const newMode = mode === 'serious' ? 'savage' : 'serious';
    setMode(newMode);
    addMessage({
      role: 'assistant',
      content:
        newMode === 'serious'
          ? 'Switching to Serious Mode. Let\'s keep things educational.'
          : 'Savage Mode activated. 🔥 Time to get real.',
      type: 'question',
    });
  };

  if (isExpanded) return null; // Don't show floating bot when expanded

  return (
    <>
      {/* Floating Bot */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 w-96 bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col z-40 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-8 h-8 bg-blue-400 rounded-full">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Study Buddy</h3>
                <p className="text-xs text-blue-100">
                  {mode === 'serious' ? '📚 Serious Mode' : '🔥 Savage Mode'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={toggleMode}
                className="p-2 hover:bg-blue-500 rounded-lg transition text-xs"
                title="Toggle mode"
              >
                <Zap className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsExpanded(true)}
                className="p-2 hover:bg-blue-500 rounded-lg transition"
                title="Expand"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-blue-500 rounded-lg transition"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 h-80">
            {messages.length === 0 && showHint && (
              <div className="text-center text-gray-500 text-sm pt-8">
                <p className="mb-2">🤔</p>
                <p>Ask me anything about this lesson!</p>
              </div>
            )}
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg text-sm ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-gray-100 text-gray-800 rounded-bl-none'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg rounded-bl-none">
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
          </div>

          {/* Input */}
          <form
            onSubmit={handleSendMessage}
            className="border-t border-gray-200 p-4 flex space-x-2"
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={isTyping || !input.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center z-40 ${
          isOpen
            ? 'bg-red-500 hover:bg-red-600'
            : 'bg-gradient-to-br from-blue-600 to-blue-700 hover:shadow-xl'
        }`}
        title="Study Buddy"
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <div className="relative">
            <MessageCircle className="w-6 h-6 text-white" />
            <div className="absolute top-0 right-0 w-3 h-3 bg-green-400 rounded-full border border-white animate-pulse" />
          </div>
        )}
      </button>
    </>
  );
}
