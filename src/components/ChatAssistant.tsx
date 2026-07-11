/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { MessageSquare, Send, Sparkles, RefreshCw, HelpCircle, HeartHandshake } from 'lucide-react';

interface ChatAssistantProps {
  language: string;
}

export function ChatAssistant({ language }: ChatAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Setup initial multilingual greeting
  useEffect(() => {
    let greeting = 'Hello! I am your Monsoon Guardian AI Companion. How can I assist you with safety, evacuation routes, or supply check-lists today?';
    if (language === 'Hindi') {
      greeting = 'नमस्ते! मैं आपका मानसून गार्जियन एआई सहायक हूं। आज मैं सुरक्षा, निकास मार्गों या आपूर्ति सूचियों में आपकी क्या मदद कर सकता हूं?';
    } else if (language === 'Telugu') {
      greeting = 'నమస్కారం! నేను మీ మన్సూన్ గార్డియన్ ఐ సహాయకుడిని. ఈ రోజు మీకు రక్షణ మరియు ప్రత్యామ్నಾಯ మార్గాల గురించిన సమాచారం ఎలా అందించగలను?';
    } else if (language === 'Tamil') {
      greeting = 'வணக்கம்! நான் உங்கள் பருவமழை காப்பாளர் எஐ உதவியாளர். உங்களுக்கு பாதுகாப்பு மற்றும் வெளியேற்ற வழிகளைப் பற்றி நான் எவ்வாறு உதவ முடியும்?';
    } else if (language === 'Kannada') {
      greeting = 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಮುಂಗಾರು ರಕ್ಷಕ ಎಐ ಸಹಾಯಕ. ಇಂದು ನಿಮಗೆ ಸುರಕ್ಷತೆ ಮತ್ತು ಸ್ಥಳಾಂತರ ಮಾರ್ಗಗಳ ಬಗ್ಗೆ ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?';
    } else if (language === 'Malayalam') {
      greeting = 'നമസ്കാരം! ഞാൻ നിങ്ങളുടെ മൺസൂൺ ഗാർഡിയൻ ഐ സഹായിയാണ്. ഇന്ന് നിങ്ങൾക്ക് സുരക്ഷാ മുൻകരുതലുകളെക്കുറിച്ച് ഞാൻ എങ്ങിനെയാണ് സഹായിക്കേണ്ടത്?';
    }

    setMessages([{ role: 'model', text: greeting }]);
  }, [language]);

  // Scroll to bottom on new message
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }]);

    try {
      setLoading(true);
      // Construct conversational history
      const historyPayload = messages.slice(-10); // Keep last 10 messages for token efficiency

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          history: historyPayload,
          language,
        }),
      });

      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'model', text: data.text }]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: 'I encountered an interruption communicating with our central meteorology network. Please stay indoors, keep auxiliary lights charged, and monitor emergency channels.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const selectPromptPreset = (p: string) => {
    setInput(p);
  };

  const getPresets = () => {
    switch (language) {
      case 'Hindi':
        return [
          'बाढ़ के दौरान क्या करें?',
          'इमरजेंसी किट में क्या होना चाहिए?',
          'घर में जलभराव होने पर क्या करें?'
        ];
      case 'Telugu':
        return [
          'వరద సమయంలో చేయవలసిన పనులు?',
          'అత్యవసర సామాగ్రి కిట్ లో ఏముండాలి?',
          'కరెంట్ పోయినప్పుడు తీసుకోవాల్సిన జాగ్రత్తలు?'
        ];
      case 'Tamil':
        return [
          'வெள்ளத்தின் போது என்ன செய்ய வேண்டும்?',
          'அவசரகால பெட்டியில் என்ன இருக்க வேண்டும்?',
          'மின் தடை ஏற்பட்டால் என்ன பாதுகாப்பு?'
        ];
      case 'Kannada':
        return [
          'ಪ್ರವಾಹದ ಸಮಯದಲ್ಲಿ ಏನು ಮಾಡಬೇಕು?',
          'ತುರ್ತು ಕಿಟ್‌ನಲ್ಲಿ ಏನಿರಬೇಕು?',
          'ವಿದ್ಯುತ್ ಕಡಿತದ ಸುರಕ್ಷತಾ ಕ್ರಮಗಳು?'
        ];
      case 'Malayalam':
        return [
          'വെള്ളപ്പൊക്ക സമയത്ത് എന്ത് ചെയ്യണം?',
          'എമർജൻസി കിറ്റിൽ എന്തൊക്കെ വേണം?',
          'വൈദ്യുതി തടസ്സപ്പെടുമ്പോൾ ഉള്ള സുരക്ഷ?'
        ];
      default:
        return [
          'What to do during heavy urban flooding?',
          'What is the ideal emergency kit checklist?',
          'How to secure house electrical mains?'
        ];
    }
  };

  return (
    <div className="p-6 bg-slate-950/40 border border-slate-900 rounded-2xl flex flex-col h-[520px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>Multilingual Crisis AI Assistant ({language})</span>
        </h3>
        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold">
          Live Connection
        </span>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 select-none">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'bg-emerald-500 text-slate-950 font-medium rounded-tr-none'
                  : 'bg-slate-900/60 border border-slate-850 text-slate-200 rounded-tl-none'
              }`}
            >
              <p className="whitespace-pre-wrap">{m.text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-900/40 border border-slate-850 rounded-2xl rounded-tl-none p-3 text-xs text-slate-500 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
              <span>AI Responder is thinking...</span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Presets Row */}
      {messages.length === 1 && (
        <div className="py-2 flex flex-wrap gap-2 mb-3">
          {getPresets().map((preset, i) => (
            <button
              key={i}
              type="button"
              onClick={() => selectPromptPreset(preset)}
              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-full text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer transition"
            >
              {preset}
            </button>
          ))}
        </div>
      )}

      {/* Form Input */}
      <form onSubmit={handleSend} className="flex gap-2 items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Ask Monsoon Helper a question"
          placeholder={`Type message in ${language}...`}
          disabled={loading}
          className="flex-1 px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="p-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 rounded-xl hover:opacity-90 active:scale-95 transition disabled:opacity-30 cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
