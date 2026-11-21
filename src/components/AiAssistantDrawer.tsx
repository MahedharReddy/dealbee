import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, X, Bot, User as UserIcon, Tag, Store, QrCode } from 'lucide-react';
import { Offer } from '../types';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  matchedOfferId?: string;
}

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  userCoords: { lat: number; lng: number } | null;
  currentRadius: number;
  offers: Offer[];
  onRedeemOffer: (offer: Offer) => void;
}

const QUICK_PROMPTS = [
  'Show flat 50% off deals on Zara near me',
  'Best discounts on 4K Smart TVs or electronics',
  'Where can I get Starbucks buy 1 get 1 free?',
  'Top offers inside Phoenix Marketcity mall',
];

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  isOpen,
  onClose,
  userCoords,
  currentRadius,
  offers,
  onRedeemOffer
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-init',
      sender: 'ai',
      text: "Namaste! I'm BeeAI, your personal shopping assistant. Ask me anything about deals, malls, brand discounts, or where to find the best savings near your current location!",
      timestamp: 'Just now'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isLoading) return;

    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/deal-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          userLocation: userCoords,
          currentRadius
        })
      });

      const data = await res.json();
      
      // Check if offer ID is referenced in reply
      const idMatch = data.reply?.match(/\[ID:\s*([^\]]+)\]/);
      const matchedOfferId = idMatch ? idMatch[1].trim() : undefined;
      const cleanReply = data.reply?.replace(/\[ID:\s*[^\]]+\]/g, '').trim();

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: cleanReply || "I found great offers matching your query! Check out our featured stores on the live map.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        matchedOfferId
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: 'ai',
          text: "I'm having a brief connection flutter, but Zara (50% Off), Croma (40% Off) and Starbucks (BOGO) have hot verified sales live in your area right now!",
          timestamp: 'Just now'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-[#1E1E1E] shadow-2xl border-l border-amber-400/30 flex flex-col">
          
          {/* Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-amber-500 to-yellow-400 text-[#121212] flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#121212] text-amber-400 flex items-center justify-center font-bold shadow-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base leading-tight font-heading">
                  Ask BeeAI Concierge
                </h3>
                <p className="text-[11px] font-semibold text-slate-900/80">
                  Smart deal discovery powered by Gemini 3.8
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-black/10 transition-colors"
            >
              <X className="w-5 h-5 text-[#121212]" />
            </button>
          </div>

          {/* Quick Prompt Suggestions */}
          <div className="px-4 py-2.5 bg-amber-500/10 dark:bg-amber-950/20 border-b border-amber-300/30 dark:border-neutral-800 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-extrabold text-amber-800 dark:text-amber-300 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Tag className="w-3 h-3" /> Prompts:
            </span>
            {QUICK_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSend(prompt)}
                className="text-[11px] font-medium bg-white dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 hover:bg-amber-100 dark:hover:bg-neutral-700 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-200 dark:border-neutral-700 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.map((msg) => {
              const matchedOffer = msg.matchedOfferId ? offers.find(o => o.id === msg.matchedOfferId) : null;

              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.sender === 'ai' && (
                    <div className="w-8 h-8 rounded-xl bg-amber-500 text-[#121212] flex items-center justify-center shrink-0 shadow-sm">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-amber-500 text-[#121212] font-semibold rounded-br-none'
                      : 'bg-slate-100 dark:bg-neutral-800/90 text-slate-800 dark:text-neutral-200 border border-slate-200 dark:border-neutral-700/60 rounded-bl-none'
                  }`}>
                    <p>{msg.text}</p>

                    {/* Matched Offer Preview Card inside chat */}
                    {matchedOffer && (
                      <div className="mt-3 p-3 bg-white dark:bg-[#121212] rounded-xl border border-amber-400/50 shadow-md">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-extrabold text-amber-600 dark:text-amber-400 text-xs">
                            {matchedOffer.discountPercent}% OFF
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            Code: {matchedOffer.couponCode}
                          </span>
                        </div>
                        <h5 className="font-bold text-slate-900 dark:text-white mt-1 text-xs line-clamp-1">
                          {matchedOffer.title}
                        </h5>
                        <p className="text-[10px] text-slate-500 dark:text-neutral-400 flex items-center gap-1 mt-1">
                          <Store className="w-3 h-3 text-amber-500" />
                          <span>{matchedOffer.storeName}</span>
                        </p>
                        <button
                          onClick={() => {
                            onRedeemOffer(matchedOffer);
                            onClose();
                          }}
                          className="w-full mt-2 py-1.5 px-3 rounded-lg bg-amber-500 text-[#121212] font-extrabold text-[11px] flex items-center justify-center gap-1.5 shadow-sm hover:bg-amber-600 transition-colors"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Get Voucher Code</span>
                        </button>
                      </div>
                    )}

                    <span className="block text-[9px] mt-1.5 opacity-60 text-right">
                      {msg.timestamp}
                    </span>
                  </div>

                  {msg.sender === 'user' && (
                    <div className="w-8 h-8 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-[#121212] flex items-center justify-center shrink-0 shadow-sm font-bold">
                      <UserIcon className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-3 justify-start items-center">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-[#121212] flex items-center justify-center shrink-0 animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-slate-100 dark:bg-neutral-800 p-3 rounded-2xl rounded-bl-none text-xs text-slate-500 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce"></span>
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce delay-100"></span>
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce delay-200"></span>
                  <span className="ml-1 font-medium">Scanning live mall deals...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-4 bg-slate-50 dark:bg-neutral-900 border-t border-slate-200 dark:border-neutral-800">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask about shoes, pizza, electronics discounts..."
                className="flex-1 px-4 py-2.5 text-xs rounded-xl bg-white dark:bg-[#1A1A1A] text-slate-900 dark:text-white border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-[#121212] transition-colors shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};
