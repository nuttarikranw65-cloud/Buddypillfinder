
import React, { useState, useRef, useEffect } from 'react';
import { getClinicalAdvice } from '../services/geminiService';
import { ChatMessage } from '../types';

const ChatAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hello! I am your Buddy Pill Finder Assistant. How can I help you today with clinical medication data?', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await getClinicalAdvice(input);
      const assistantMsg: ChatMessage = { role: 'assistant', content: response, timestamp: new Date() };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Error processing clinical request. Please try again.', timestamp: new Date() }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-40">
      {isOpen ? (
        <div className="bg-white rounded-[2rem] shadow-2xl w-80 sm:w-[400px] flex flex-col border border-emerald-100 animate-in zoom-in duration-300 origin-bottom-right h-[550px] overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-500 to-sky-500 p-5 flex justify-between items-center text-white">
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 p-1.5 rounded-lg backdrop-blur-md">
                <i className="fa-solid fa-rabbit text-white"></i>
              </div>
              <div>
                <span className="font-black text-sm uppercase tracking-widest block">Buddy Assistant</span>
                <span className="text-[10px] font-bold opacity-80 uppercase tracking-tighter">Clinical Verified</span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-black/10 p-2 rounded-full transition-colors">
              <i className="fa-solid fa-chevron-down"></i>
            </button>
          </div>

          <div className="flex-grow overflow-y-auto p-6 space-y-6 bg-slate-50/30">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-[1.5rem] px-5 py-3 text-sm font-medium shadow-sm ${
                  m.role === 'user' 
                    ? 'bg-emerald-500 text-white rounded-br-none' 
                    : 'bg-white text-slate-800 rounded-bl-none border border-emerald-50'
                }`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                  <span className={`text-[9px] font-bold mt-2 block ${m.role === 'user' ? 'text-white/70' : 'text-slate-400'}`}>
                    {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-emerald-50 rounded-full px-5 py-3 flex space-x-1.5 items-center shadow-sm">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:-.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:-.5s]"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-5 bg-white border-t border-slate-100 flex items-center space-x-3">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask Buddy a clinical question..."
              className="flex-grow bg-slate-50 border-2 border-slate-100 rounded-2xl px-5 py-3 text-sm font-bold focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="bg-emerald-500 text-white w-12 h-12 rounded-2xl flex items-center justify-center hover:bg-emerald-600 disabled:opacity-50 transition-all shadow-lg shadow-emerald-100"
            >
              <i className="fa-solid fa-paper-plane text-sm"></i>
            </button>
          </div>
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-emerald-500 text-white w-16 h-16 rounded-[1.5rem] shadow-2xl flex items-center justify-center hover:bg-emerald-600 hover:scale-110 active:scale-95 transition-all animate-bounce shadow-emerald-200 group"
        >
          <div className="relative">
             <i className="fa-solid fa-rabbit text-2xl group-hover:rotate-12 transition-transform"></i>
             <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-white rounded-full"></div>
          </div>
        </button>
      )}
    </div>
  );
};

export default ChatAssistant;
