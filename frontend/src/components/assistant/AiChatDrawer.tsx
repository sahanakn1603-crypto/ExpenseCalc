import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  Send,
  X,
  Bot,
  User as UserIcon,
  Trash2,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface AiChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeGroupId?: string;
}

export const AiChatDrawer: React.FC<AiChatDrawerProps> = ({
  isOpen,
  onClose,
  activeGroupId,
}) => {
  const { aiMessages, isAiThinking, sendAiQuery, clearAiChat, currentUser, groups } = useApp();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const promptsRef = useRef<HTMLDivElement>(null);

  // Scroll the suggested prompts left (-1) or right (1)
  const scrollPrompts = (direction: -1 | 1) => {
    const row = promptsRef.current;
    row?.scrollBy({ left: direction * row.clientWidth * 0.7, behavior: 'smooth' });
  };

  const activeGroup = groups.find((g) => g.id === activeGroupId);

  const suggestedPrompts = [
    'Who owes me money?',
    'What do I owe?',
    'How much did we spend on food?',
    'What payments are pending?',
    'Show biggest expenses',
    activeGroup ? `Summary for ${activeGroup.name}` : 'Goa Trip spending summary',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, aiMessages, isAiThinking]);

  if (!isOpen) return null;

  const handleSend = (text: string) => {
    const query = text.trim();
    if (!query) return;
    setInput('');
    sendAiQuery(query, activeGroupId);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-lg bg-white shadow-2xl h-full flex flex-col z-10 sm:rounded-l-3xl overflow-hidden animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="px-4 py-4 sm:px-5 bg-gradient-to-br from-indigo-700 via-violet-700 to-purple-700 text-white flex items-center justify-between gap-3 shadow-lg shadow-indigo-900/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 shrink-0 rounded-2xl bg-white/15 ring-1 ring-white/30 flex items-center justify-center text-white">
              <Sparkles className="w-5 h-5 animate-pulse text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="font-bold text-base tracking-tight">AI Expense Assistant</h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100 ring-1 ring-emerald-300/50">
                  Active Model
                </span>
              </div>
              <p className="text-xs text-indigo-100 mt-0.5 truncate">
                {activeGroup ? `Scoped to: ${activeGroup.name}` : `Conversational financial ledger queries`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={clearAiChat}
              title="Clear conversation"
              className="w-9 h-9 flex items-center justify-center rounded-full text-indigo-100 hover:text-white hover:bg-white/15 transition-colors focus-visible:outline-2 focus-visible:outline-white"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-full text-indigo-100 hover:text-white hover:bg-white/15 transition-colors focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-3 py-5 sm:px-5 space-y-5 bg-slate-50">
          {aiMessages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`min-w-0 max-w-[85%] break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-tr-sm shadow-sm'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-tl-sm shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {/* Structured data rendering per Module 11 */}
                  {msg.relatedData && (
                    <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5">
                      {msg.relatedData.breakdown && (
                        <div className="bg-slate-50 rounded-xl px-3 py-1 border border-slate-200 divide-y divide-slate-200 text-xs">
                          {msg.relatedData.breakdown.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-4 py-2">
                              <span className="font-medium text-slate-600">{item.label}</span>
                              <span className="font-bold text-slate-900 tabular-nums text-right">{item.value}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {msg.relatedData.actions && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {msg.relatedData.actions.map((act, idx) => (
                            <button
                              key={idx}
                              onClick={() => {
                                onClose();
                                if (act.actionType === 'NAVIGATE') {
                                  navigate(act.payload);
                                }
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white border border-indigo-200 transition-colors"
                            >
                              {act.label}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <span
                    className={`block text-[10px] font-medium mt-1.5 ${
                      isUser ? 'text-blue-100 text-right' : 'text-slate-500'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center shrink-0 mt-0.5 overflow-hidden ring-2 ring-white shadow-sm">
                    {currentUser.avatar ? (
                      <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-4 h-4" />
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {isAiThinking && (
            <div className="flex gap-2.5 items-center text-xs text-violet-700">
              <div className="w-8 h-8 rounded-full bg-violet-100 text-purple-700 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 animate-spin text-purple-600" />
              </div>
              <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm border border-slate-200 shadow-sm flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 shrink-0 bg-violet-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="inline-block w-1.5 h-1.5 shrink-0 bg-violet-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="inline-block w-1.5 h-1.5 shrink-0 bg-violet-500 rounded-full animate-bounce"></span>
                <span className="text-slate-600 ml-1.5 text-xs font-medium">Reading authorized ledger records...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Prompts Carousel */}
        <div className="px-2 sm:px-3 py-2.5 bg-white border-t border-slate-200 flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => scrollPrompts(-1)}
            aria-label="Scroll suggestions left"
            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full bg-white border border-slate-300 text-slate-600 shadow-sm hover:bg-indigo-600 hover:border-indigo-600 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={promptsRef}
            className="flex-1 min-w-0 flex gap-2 overflow-x-auto snap-x px-1 py-1 [&::-webkit-scrollbar]:hidden"
            style={{ scrollbarWidth: 'none' }}
          >
            {suggestedPrompts.map((prompt, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => handleSend(prompt)}
                className="snap-start shrink-0 whitespace-nowrap text-xs font-semibold px-3.5 py-2 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-100 hover:bg-indigo-100 hover:border-indigo-300 active:scale-95 transition"
              >
                {prompt}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollPrompts(1)}
            aria-label="Scroll suggestions right"
            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full bg-white border border-slate-300 text-slate-600 shadow-sm hover:bg-indigo-600 hover:border-indigo-600 hover:text-white transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Input Bar */}
        <div className="px-3 pb-3 sm:px-4 sm:pb-4 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center gap-2 p-1.5 bg-slate-50 border border-slate-300 rounded-2xl transition focus-within:bg-white focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-100"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about expenses, who owes whom..."
              className="flex-1 min-w-0 bg-transparent px-3 py-2 text-sm text-slate-900 font-medium placeholder:text-slate-400 focus:outline-hidden"
            />
            <button
              type="submit"
              disabled={!input.trim() || isAiThinking}
              className="w-10 h-10 flex items-center justify-center bg-gradient-to-br from-violet-600 to-indigo-600 text-white rounded-xl hover:from-violet-700 hover:to-indigo-700 disabled:from-slate-300 disabled:to-slate-300 disabled:cursor-not-allowed transition-all shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="text-[11px] text-center text-slate-500 mt-2">
            Protected by backend RBAC. Only authorized group records are queried.
          </p>
        </div>
      </div>
    </div>
  );
};