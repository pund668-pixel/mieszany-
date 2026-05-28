import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles, AlertCircle } from 'lucide-react';
import { useLanguage } from './LanguageContext';

export const Chatbot: React.FC = () => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
    {
      role: 'model',
      text: t(
        "Hi! Welcome to Mieszany Mieszany's virtual house. 🥟 I am your premium AI host. Ask me about our legendary handcrafted steamed Momos, delicious flame-fried Pita Rolls, gluten-free items, spicy details, or book a table directly with me! How can I assist you today?",
        "Cześć! Witaj w wirtualnym domu Mieszany Mieszany. 🥟 Jestem Twoim gospodarzem AI. Zapytaj mnie o nasze ręcznie lepione Momo, aromatyczne Pita Rolle, ostrość potraw lub poproś o stolik! W czym mogę pomóc?"
      )
    }
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    // Add user message
    const newMessages = [...messages, { role: 'user' as const, text }];
    setMessages(newMessages);
    setInputMsg('');
    setLoading(true);

    try {
      // Map history format to match endpoint expectation
      const history = messages.slice(-8); // send last 8 messages for context

      const res = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history })
      });

      if (res.ok) {
        const data = await res.json();
        // Check language return
        const responseText = data.text;
        setMessages([...newMessages, { role: 'model' as const, text: responseText }]);
      } else {
        throw new Error("Chat failed");
      }
    } catch (error) {
      console.error(error);
      setMessages([
        ...newMessages,
        {
          role: 'model' as const,
          text: t(
            "Apologies! I hit a quick hiccup with my network core. We serve giant kebab rolls and juicy Momos at Złota 44, Warsaw! Feel free to ask again in a moment.",
            "Przepraszam! Straciłem połączenie z centralną bazą AI. Serwujemy pyszny kebab i pierożki Momo na Złotej 44 w Warszawie! Spróbuj ponownie za chwilę."
          )
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    t("🌶️ Recommend something spicy!", "🌶️ Poleć coś pikantnego!"),
    t("🥟 Tell me about Nepalese Momo", "🥟 Opowiedz o nepalskim Momo"),
    t("📦 What is the minimum delivery charge?", "📦 Ile kosztuje dostawa?"),
    t("🕒 What are the opening hours?", "🕒 W jakich godzinach jesteście otwarci?")
  ];

  return (
    <>
      {/* Floating launcher bubble */}
      {!isOpen && (
        <button
          id="chatbot-launcher"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-amber-500 hover:bg-amber-600 text-black p-4 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center gap-2 group cursor-pointer border border-amber-400"
        >
          <div className="relative">
            <MessageSquare className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
          </div>
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 font-bold uppercase font-mono text-sm tracking-wide">
            AI Assistant
          </span>
        </button>
      )}

      {/* Expanded chat panel */}
      {isOpen && (
        <div
          id="chatbot-container"
          className="fixed bottom-6 right-6 z-50 w-full sm:max-w-[420px] h-[580px] bg-zinc-950/95 backdrop-blur-xl border border-amber-500/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-zinc-900 to-black px-4 py-3.5 border-b border-amber-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center border border-amber-400">
                <Bot className="w-4.5 h-4.5 text-black" />
              </div>
              <div>
                <h3 className="text-white text-xs font-bold font-mono tracking-wider flex items-center gap-1">
                  MIESZANY AI HOST <Sparkles className="w-3 h-3 text-amber-400 animate-bounce" />
                </h3>
                <span className="text-[10px] text-green-400 flex items-center gap-1 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping"></span> Live Assistant
                </span>
              </div>
            </div>
            <button
               onClick={() => setIsOpen(false)}
               className="text-zinc-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages list */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-black/40">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-3 max-w-[85%] ${
                  m.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                <div
                  className={`w-6.5 h-6.5 rounded-full flex items-center justify-center shrink-0 border ${
                    m.role === 'user' ? 'bg-amber-500/10 border-amber-500/30' : 'bg-white/5 border-white/10'
                  }`}
                >
                  {m.role === 'user' ? (
                    <User className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <Bot className="w-3.5 h-3.5 text-white" />
                  )}
                </div>
                <div
                  className={`rounded-2xl px-3.5 py-2.5 text-xs font-sans leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-amber-500 text-black font-medium rounded-tr-none'
                      : 'bg-zinc-900 border border-white/5 text-zinc-100 rounded-tl-none'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2 mr-auto max-w-[70%] text-zinc-400 items-center text-xs italic bg-zinc-900/60 py-2.5 px-4 rounded-xl border border-white/5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce delay-200"></span>
                <span>{t("AI Host is thinking...", "Gospodarz AI analizuje menu...")}</span>
              </div>
            )}
          </div>

          {/* Quick replies prompts */}
          <div className="border-t border-white/5 px-4 py-2 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none bg-zinc-950">
            {quickPrompts.map((q, i) => (
              <button
                key={i}
                onClick={() => sendMessage(q)}
                className="text-[10px] border border-amber-500/20 hover:border-amber-500/40 text-amber-300 bg-amber-500/5 hover:bg-amber-500/15 px-2.5 py-1.5 rounded-full font-mono transition-all cursor-pointer inline-block"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input field footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(inputMsg);
            }}
            className="p-3 border-t border-amber-500/20 bg-zinc-950 flex gap-2"
          >
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder={t("Ask me anything about food or reservations...", "Zadaj pytanie o jedzenie, stoliki...")}
              className="flex-1 bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-sans"
            />
            <button
              type="submit"
              disabled={loading || !inputMsg.trim()}
              className="bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/30 text-black font-bold p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center border border-amber-400"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
