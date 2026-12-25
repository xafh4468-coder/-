import React, { useState } from 'react';
import { Loader2, MessageCircle, Send } from 'lucide-react';
import { getAuthHeaders } from '../lib/firebase';
import { useApp } from '../components/AppContext';
import { tr } from '../lib/i18n';

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
}

export const AssistantChatPage: React.FC = () => {
  const { lang, user, openAuthModal } = useApp();
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }
    const text = input.trim();
    if (!text || loading) return;
    const nextHistory = [...messages, { role: 'user' as const, text }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const resp = await fetch('/api/nutrition-assistant', {
        method: 'POST',
        headers,
        body: JSON.stringify({ lang, message: text, history: messages.slice(-8) }),
      });
      const data = await resp.json().catch(() => ({}));
      const reply = resp.ok && data.reply ? data.reply : data.error || tr(lang, 'تعذر الرد حالياً.', 'Unable to respond right now.');
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: tr(lang, 'خطأ في الاتصال بالمساعد.', 'Connection error.') },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <MessageCircle className="w-6 h-6 text-[#176B45] dark:text-[#55C98B]" />
          {tr(lang, 'المساعد الغذائي التثقيفي', 'Educational Nutrition Assistant')}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {tr(
            lang,
            'لشرح المكونات والقيم الغذائية والوصفات فقط — لا يقدم تشخيصاً أو وصفات طبية.',
            'Explains ingredients, labels, and balanced recipes — not medical advice.'
          )}
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#14201A] border border-slate-200/80 dark:border-emerald-950 p-4 min-h-[380px] max-h-[55vh] overflow-y-auto space-y-3">
        {messages.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm text-slate-500">
              {tr(lang, 'اسألني عن أي وجبة، مكون، أو مقارنة غذائية.', 'Ask about any dish, ingredient, or label comparison.')}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {[
                tr(lang, 'ما الفرق بين الأرز الأبيض والبني؟', 'Difference between white and brown rice?'),
                tr(lang, 'كيف أخفف دهون الكشري المنزلي؟', 'How to make lighter homemade koshari?'),
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setInput(q)}
                  className="px-3 py-1.5 rounded-xl text-xs border border-slate-200 dark:border-emerald-900 hover:bg-slate-50 dark:hover:bg-white/5"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#176B45] text-white'
                    : 'bg-[#F5F8F6] dark:bg-[#0C1410] text-[#17251D] dark:text-[#EBF3EE]'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            {tr(lang, 'جارٍ التفكير...', 'Thinking...')}
          </div>
        )}
      </div>

      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={tr(lang, 'اكتب سؤالك الغذائي هنا...', 'Ask your nutrition question...')}
          className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-emerald-900 bg-white dark:bg-[#14201A] text-sm focus:outline-none focus:ring-2 focus:ring-[#176B45]/40"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#176B45] hover:bg-[#115235] text-white text-sm font-bold disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
