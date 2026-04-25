import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import api from '../utils/api';

interface Msg { id: string; role: 'user' | 'bot'; text: string; time: string; }

// ── Fallback rule-based engine ────────────────────────────────────────────────
const RULES: { patterns: RegExp[]; response: string }[] = [
  { patterns: [/nausea|morning sickness|vomit/i], response: "Morning sickness is very common in the first trimester 🤢\n\n• Eat small, frequent meals every 2-3 hours\n• Try ginger tea or ginger biscuits\n• Avoid spicy or fatty foods\n• Keep crackers by your bedside\n• Stay hydrated with small sips\n\nIf vomiting is severe, contact your doctor." },
  { patterns: [/iron|anemia|anaemia|hemoglobin/i], response: "Iron is crucial during pregnancy 🩸\n\nIron-rich Indian foods:\n• Ragi (finger millet) — best source\n• Drumstick leaves (moringa)\n• Spinach, methi, amaranth\n• Jaggery + sesame seeds\n• Dates and dried figs\n\n💡 Eat with Vitamin C (lemon juice) to double absorption." },
  { patterns: [/calcium|bone|milk/i], response: "Calcium builds your baby's bones 🦷\n\n• Ragi — 3x more calcium than milk!\n• Milk, curd, paneer\n• Sesame seeds (til)\n• Drumstick leaves\n\nYou need ~1000mg/day." },
  { patterns: [/exercise|yoga|walk|workout/i], response: "Exercise is safe and beneficial during pregnancy 🏃‍♀️\n\n• Walking 20-30 min daily\n• Prenatal yoga\n• Swimming\n• Kegel exercises\n\nAvoid contact sports and lying flat on back after 20 weeks." },
  { patterns: [/kick|movement|baby move/i], response: "Feeling your baby move is a wonderful sign! 👶\n\n• Feel kicks from week 18-25\n• Count kicks: 10 movements in 2 hours is normal\n• Best time: after meals or in the evening\n\n⚠️ Contact your doctor if movement reduces significantly." },
  { patterns: [/contraction|labor|labour|pain/i], response: "Understanding contractions 🏥\n\nReal labor: Regular, getting closer, stronger over time\n5-1-1 rule: 5 min apart, 1 min long, for 1 hour\n\n🚨 Go to hospital if: water breaks, heavy bleeding, or contractions every 5 min." },
  { patterns: [/nutrition|diet|eat|food/i], response: "Good nutrition is the foundation of a healthy pregnancy 🥗\n\n• Iron: Ragi, spinach, dates, jaggery\n• Calcium: Milk, curd, ragi, sesame\n• Folate: Green leafy veg, dal, citrus\n• Protein: Dal, eggs, paneer, fish\n\nDrink 8-10 glasses of water daily." },
  { patterns: [/sleep|rest|tired|fatigue/i], response: "Rest is essential during pregnancy 😴\n\n• Sleep on your LEFT side — improves blood flow to baby\n• Use a pillow between your knees\n• Aim for 8-9 hours of sleep\n• Short naps (20-30 min) are helpful" },
  { patterns: [/pmmvy|jsy|jssk|scheme|government/i], response: "Government schemes for pregnant women 🇮🇳\n\n🏛️ PMMVY: ₹5,000 cash benefit for first pregnancy\n🏥 JSY: Free institutional delivery + cash incentive\n💊 JSSK: Free ANC, delivery, medicines, transport\n\nContact your ASHA worker to apply!" },
  { patterns: [/hello|hi|hey|namaste|help/i], response: "Namaste! 🙏 I'm MamaCare AI, your pregnancy companion!\n\nI can help you with:\n• 🥗 Nutrition & diet advice\n• 🏃‍♀️ Safe exercises\n• 👶 Baby development info\n• 🏥 When to see a doctor\n• 🇮🇳 Government schemes\n\nWhat would you like to know today?" },
];

const QUICK_KEYS = ['Iron-rich foods 🩸', 'Morning sickness tips 🤢', 'Safe exercises 🏃‍♀️', 'Baby kick counting 👶', 'Government schemes 🇮🇳', 'Danger signs 🚨'];

function ruleResponse(input: string): string {
  const lower = input.toLowerCase();
  for (const rule of RULES) {
    if (rule.patterns.some(p => p.test(lower))) return rule.response;
  }
  return "I'm here to help with pregnancy-related questions 🤰\n\nYou can ask me about nutrition, exercise, baby development, symptoms, or government schemes. Try one of the quick questions below!";
}

function now() { return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

interface Props { onClose: () => void; }

export const MamaChat: React.FC<Props> = ({ onClose }) => {
  const { apiKey, language, t, profileId } = useAppContext();
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: '0', role: 'bot', text: t('chatTitle') + ' 🙏\n\n' + "Ask me anything about pregnancy, nutrition, or baby care!", time: now() },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, typing]);

  const LANG_NAMES: Record<string, string> = { en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', mr: 'Marathi' };

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setInput('');
    const userMsg: Msg = { id: Date.now().toString(), role: 'user', text: trimmed, time: now() };
    setMsgs(prev => [...prev, userMsg]);
    setTyping(true);

    try {
      if (apiKey) {
        // Use Anthropic via backend proxy
        const res = await api.post(`/chat/${profileId}`, {
          message: `You are MamaCare AI, a maternal health assistant. Respond ONLY in ${LANG_NAMES[language] || 'English'}. Keep responses concise, warm, and medically accurate for pregnant women in India. User asks: ${trimmed}`,
          apiKey,
        });
        const botText = res.data?.content || res.data?.message || ruleResponse(trimmed);
        setMsgs(prev => [...prev, { id: (Date.now()+1).toString(), role: 'bot', text: botText, time: now() }]);
      } else {
        // Rule-based fallback
        await new Promise(r => setTimeout(r, 600 + Math.random() * 400));
        setMsgs(prev => [...prev, { id: (Date.now()+1).toString(), role: 'bot', text: ruleResponse(trimmed), time: now() }]);
      }
    } catch {
      await new Promise(r => setTimeout(r, 400));
      setMsgs(prev => [...prev, { id: (Date.now()+1).toString(), role: 'bot', text: ruleResponse(trimmed), time: now() }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1500,
      display: 'flex', flexDirection: 'column', maxWidth: '430px', margin: '0 auto',
      background: 'var(--bg)',
    }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, var(--pink-dark), var(--lavender))', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', fontSize: '22px', cursor: 'pointer' }}>←</button>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🤰</div>
        <div style={{ flex: 1 }}>
          <p style={{ color: 'white', fontWeight: 700, fontSize: '16px', margin: 0 }}>{t('chatTitle')}</p>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '12px', margin: 0 }}>● {t('chatSubtitle')}</p>
        </div>
        {!apiKey && <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', fontSize: '10px', padding: '3px 8px', borderRadius: '10px' }}>Rule-based</span>}
        {apiKey && <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', fontSize: '10px', padding: '3px 8px', borderRadius: '10px' }}>AI ✨</span>}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {msgs.map(m => (
          <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              maxWidth: '82%', padding: '10px 14px', lineHeight: 1.55, fontSize: '14px',
              borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              background: m.role === 'user' ? '#DCF8C6' : 'var(--white)',
              boxShadow: '0 1px 4px rgba(0,0,0,0.08)', whiteSpace: 'pre-line', color: 'var(--text)',
            }}>
              {m.role === 'bot' && <span style={{ marginRight: '4px' }}>🤖</span>}
              {m.text}
            </div>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px', padding: '0 4px' }}>{m.time}</span>
          </div>
        ))}
        {typing && (
          <div style={{ display: 'flex' }}>
            <div style={{ background: 'var(--white)', borderRadius: '18px 18px 18px 4px', padding: '12px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', display: 'flex', gap: '4px', alignItems: 'center' }}>
              {[0,1,2].map(i => <div key={i} style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--lavender)', animation: `typingDot 1.2s ${i*0.2}s infinite` }} />)}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick replies */}
      <div style={{ display: 'flex', overflowX: 'auto', gap: '8px', padding: '8px 16px 4px', scrollbarWidth: 'none' }}>
        {QUICK_KEYS.map(q => (
          <button key={q} onClick={() => send(q)} style={{ flexShrink: 0, background: 'var(--white)', border: '1px solid var(--pink)', color: 'var(--pink-dark)', borderRadius: '20px', padding: '6px 12px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--app-font)', whiteSpace: 'nowrap' }}>{q}</button>
        ))}
      </div>

      {/* Input */}
      <div style={{ padding: '10px 16px 16px', background: 'var(--nav-bg, #F0F0F0)', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          style={{ flex: 1, padding: '10px 16px', borderRadius: '24px', border: 'none', outline: 'none', fontSize: '15px', fontFamily: 'var(--app-font)', background: 'var(--white)', boxShadow: '0 1px 4px rgba(0,0,0,0.1)', color: 'var(--text)' }}
          placeholder={t('chatPlaceholder')}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send(input)}
        />
        <button onClick={() => send(input)} disabled={!input.trim() || typing} style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--pink), var(--lavender))', border: 'none', color: 'white', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: !input.trim() || typing ? 0.5 : 1 }}>➤</button>
      </div>
      <style>{`@keyframes typingDot{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-6px)}}`}</style>
    </div>
  );
};
