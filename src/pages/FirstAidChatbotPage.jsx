import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  RotateCcw,
  AlertTriangle,
  BookOpen,
  Sparkles,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Info,
} from 'lucide-react';
import SafetyBanner from '../components/common/SafetyBanner';

const BACKEND_URL = import.meta.env.VITE_CHATBOT_API_URL || 'http://127.0.0.1:8000';

const SUGGESTED_PROMPTS = [
  'A dog has a bleeding wound on its leg',
  'A cat is choking and cannot breathe',
  'My dog ate chocolate or rat poison',
  'How to safely bandage an injured paw',
  'What should I do if a dog suffers heatstroke?',
  'Can I give my dog paracetamol or Tylenol?',
];

export default function FirstAidChatbotPage() {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "Hello! I am your **ARM Dog & Cat First-Aid Assistant**.\n\n" +
        "I provide instant, safety-conscious first-aid instructions grounded in certified veterinary literature.\n\n" +
        "💡 *Important: I exclusively provide guidance for **dogs and cats**.* If you are facing an emergency, please describe what happened or what symptoms you observe.",
      sources: [],
      is_emergency: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [backendError, setBackendError] = useState(null);
  const [sessionId, setSessionId] = useState(() => {
    return 'arm_' + Math.random().toString(36).substring(2, 10);
  });
  const [backendHealth, setBackendHealth] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Check backend health on mount
  useEffect(() => {
    fetch(`${BACKEND_URL}/health`)
      .then((res) => {
        if (!res.ok) throw new Error('Backend health check returned non-200');
        return res.json();
      })
      .then((data) => {
        setBackendHealth(data);
        setBackendError(null);
      })
      .catch((err) => {
        console.warn('Backend offline check:', err);
        setBackendError(
          'First-Aid AI backend is currently starting or offline at ' +
            BACKEND_URL +
            '. Make sure the FastAPI service is running.'
        );
      });
  }, []);

  const handleSendMessage = async (textToSend = null) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    setBackendError(null);
    const userMsg = {
      id: 'user_' + Date.now(),
      role: 'user',
      content: text,
      sources: [],
      is_emergency: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          session_id: sessionId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server responded with status ${response.status}`);
      }

      const data = await response.json();
      const botMsg = {
        id: 'bot_' + Date.now(),
        role: 'assistant',
        content: data.reply,
        sources: data.sources || [],
        is_emergency: Boolean(data.is_emergency),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
      if (data.session_id) {
        setSessionId(data.session_id);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setBackendError(
        'Unable to connect to First-Aid AI backend. ' +
          (err.message || 'Please check your connection.') +
          ' In an emergency, please contact an emergency veterinarian or animal rescue directly.'
      );
      setMessages((prev) => [
        ...prev,
        {
          id: 'bot_err_' + Date.now(),
          role: 'assistant',
          content:
            "⚠️ **Connection Issue:** I couldn't reach the first-aid knowledge base server.\n\n" +
            "If your dog or cat is in immediate distress or bleeding severely, **please transport them to the nearest veterinary hospital or call ASPCA Poison Control (888-426-4435) immediately.**",
          sources: [],
          is_emergency: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleResetConversation = async () => {
    try {
      await fetch(`${BACKEND_URL}/reset-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId }),
      });
    } catch {}

    const newId = 'arm_' + Math.random().toString(36).substring(2, 10);
    setSessionId(newId);
    setBackendError(null);
    setMessages([
      {
        id: 'welcome_' + Date.now(),
        role: 'assistant',
        content:
          "Conversation reset. I am ready to assist with **dog and cat first aid**.\n\n" +
          "Describe any injury, symptom, or situation, and I'll retrieve grounded guidance from our veterinary handbook.",
        sources: [],
        is_emergency: false,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      {/* Safety Notice Banner */}
      <SafetyBanner />

      {/* Main Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-card flex flex-col h-[750px] overflow-hidden">
        {/* Chatbot Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                  ARM First-Aid AI
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 border border-brand-200">
                  Dogs & Cats Only
                </span>
                {backendHealth?.knowledge_base_loaded && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 font-medium">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    RAG Ready
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 line-clamp-1">
                Grounded in Wholistic Paws Veterinary Handbook & Disaster Preparedness protocols.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetConversation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold shadow-sm transition-colors"
              title="Start New Conversation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Chat</span>
            </button>
          </div>
        </div>

        {/* Backend Error Banner if any */}
        {backendError && (
          <div className="px-4 py-2.5 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{backendError}</span>
            </div>
            <button
              onClick={() => setBackendError(null)}
              className="text-xs font-bold underline hover:text-rose-900 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-slate-50/50">
          {messages.map((msg) => (
            <MessageItem key={msg.id} message={msg} />
          ))}

          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-600" />
                  <span>Consulting Veterinary Handbook & Generating Grounded Guidance...</span>
                </div>
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Queries Tray (Shown if conversation has fewer than 3 messages) */}
        {messages.length <= 3 && !isLoading && (
          <div className="px-4 py-2.5 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto text-xs no-scrollbar">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Info className="w-3 h-3" /> Quick Prompts:
            </span>
            {SUGGESTED_PROMPTS.map((promptText, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(promptText)}
                className="shrink-0 px-3 py-1 bg-slate-100 hover:bg-brand-50 hover:text-brand-700 hover:border-brand-300 border border-slate-200 rounded-full text-slate-600 font-medium transition-colors"
              >
                {promptText}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-end gap-2.5"
          >
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                rows={2}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Describe your dog or cat's condition (e.g. bleeding cut, choking, ate poison)..."
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none leading-relaxed"
                disabled={isLoading}
              />
              <span className="absolute bottom-2 right-3 text-[10px] text-slate-400 hidden sm:inline">
                Enter to send, Shift+Enter for new line
              </span>
            </div>

            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="p-3 sm:px-5 sm:py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-brand-500/20 transition-all flex items-center justify-center gap-1.5 shrink-0"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Send</span>
                </>
              )}
            </button>
          </form>

          {/* Legal / Medical Micro-Disclaimer */}
          <p className="mt-2 text-[10px] text-center text-slate-400">
            ARM First-Aid AI is an informational triage aid. It cannot definitively diagnose illnesses or prescribe medication. In serious trauma or acute distress, contact an emergency veterinarian immediately.
          </p>
        </div>
      </div>
    </div>
  );
}

function MessageItem({ message }) {
  const isUser = message.role === 'user';
  const [sourcesOpen, setSourcesOpen] = useState(false);

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}>
      <div className={`flex items-start gap-2.5 max-w-[90%] sm:max-w-[80%]`}>
        {!isUser && (
          <div className="w-8 h-8 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
        )}

        <div
          className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm ${
            isUser
              ? 'bg-brand-600 text-white rounded-tr-none'
              : message.is_emergency
              ? 'bg-rose-50/90 border border-rose-300 text-slate-900 rounded-tl-none'
              : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
          }`}
        >
          {message.is_emergency && !isUser && (
            <div className="flex items-center gap-1.5 text-rose-700 font-extrabold text-xs mb-2 pb-2 border-b border-rose-200">
              <ShieldAlert className="w-4 h-4" />
              <span>CRITICAL EMERGENCY TRIAGE</span>
            </div>
          )}

          {/* Render formatted message content */}
          <div className="space-y-2 whitespace-pre-wrap font-sans">
            <FormattedContent content={message.content} />
          </div>

          {/* Verified Source Citations Pill/Accordion */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-100/80">
              <button
                type="button"
                onClick={() => setSourcesOpen(!sourcesOpen)}
                className="flex items-center justify-between w-full text-[11px] font-bold text-slate-600 hover:text-brand-600 py-1 transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-brand-600" />
                  <span>Verified Veterinary Sources ({message.sources.length})</span>
                </div>
                {sourcesOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {sourcesOpen && (
                <div className="mt-2 space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[11px]">
                  {message.sources.map((src, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-slate-600">
                      <span className="font-bold text-brand-700 shrink-0">[{i + 1}]</span>
                      <div>
                        <span className="font-semibold text-slate-800">{src.title}</span>
                        <span className="text-slate-500"> — Page {src.page}</span>
                        {src.section && (
                          <span className="text-slate-400 block text-[10px]">Topic: {src.section} ({src.species || 'BOTH'})</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <span className="text-[10px] text-slate-400 px-2">{message.timestamp}</span>
    </div>
  );
}

function FormattedContent({ content }) {
  // Simple, safe markdown bold & paragraph formatter
  const formatted = content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>');

  return (
    <div
      className="prose prose-sm max-w-none text-inherit leading-relaxed"
      dangerouslySetInnerHTML={{ __html: formatted }}
    />
  );
}

