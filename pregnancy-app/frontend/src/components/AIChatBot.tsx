import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { ChatMessage } from '../types';
import api from '../utils/api';

interface AIChatBotProps {
  onClose: () => void;
}

const QUICK_REPLIES = [
  "What should I eat today? 🥗",
  "Is cramping normal? 😟",
  "Iron-rich Indian foods 🩸",
  "When to go to hospital? 🏥",
  "Tell me about PMMVY scheme 🇮🇳",
  "Safe exercises this week 🤸",
  "How to manage morning sickness? 🤢",
  "Baby movement tips 👶",
];

export const AIChatBot: React.FC<AIChatBotProps> = ({ onClose }) => {
  const { profileId, apiKey, showToast } = useAppContext();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profileId) {
      api.get(`/chat/${profileId}`).then(res => setMessages(res.data)).catch(console.error);
    }
  }, [profileId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (!apiKey) {
      showToast('Add API Key in Profile Settings to use ChatBot', 'error');
      return;
    }

    setInput('');
    setLoading(true);

    const tempMsg: ChatMessage = {
      id: Math.random().toString(), profileId, role: 'user', content: trimmed, timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempMsg]);

    try {
      const res = await api.post(`/chat/${profileId}`, { message: trimmed, apiKey });
      setMessages(prev => [...prev.filter(m => m.id !== tempMsg.id), tempMsg, res.data]);
    } catch {
      showToast('Failed to send message. Check your API key.', 'error');
      setMessages(prev => prev.filter(m => m.id !== tempMsg.id));
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    if (confirm('Clear chat history?')) {
      await api.delete(`/chat/${profileId}`);
      setMessages([]);
    }
  };

  const formatTime = (ts: string) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: '#ECE5DD', zIndex: 1000,
      display: 'flex', flexDirection: 'column',
      maxWidth: '430px', margin: '0 auto',
    }}>
      {/* Header - WhatsApp style */}
      <div style={{
        padding: '12px 16px',
        background: 'linear-gradient(135deg, var(--pink-dark), var(--lavender))',
        display: 'flex', alignItems: 'center', gap: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
      }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', fontSize: '20px', cursor: 'pointer', padding: '4px' }}>←</button>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🤰</div>
        <div style={{ flex: 1 }}>
          <p style={{ color: 'white', fontWeight: 700, fontSize: '16px', margin: 0 }}>MamaCare AI</p>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px', margin: 0 }}>Your pregnancy companion</p>
        </div>
        <button onClick={clearChat} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', fontSize: '12px', padding: '6px 10px', borderRadius: '12px', cursor: 'pointer' }}>Clear</button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>🤰</div>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '16px' }}>
              Hi! I'm your pregnancy companion. Ask me anything about your health, nutrition, or baby care.
            </p>
            {!apiKey && (
              <div style={{ backgroundColor: '#FFF3CD', border: '1px solid #FFB74D', borderRadius: '12px', padding: '12px', marginBottom: '16px', fontSize: '13px', color: '#856404' }}>
                ⚠️ Add your Anthropic API Key in Profile → API Settings to enable AI responses.
              </div>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
              {QUICK_REPLIES.map(qr => (
                <button
                  key={qr}
                  onClick={() => handleSend(qr)}
                  style={{
                    backgroundColor: 'white', border: '1px solid var(--pink)',
                    color: 'var(--pink-dark)', borderRadius: '20px',
                    padding: '8px 14px', fontSize: '13px', cursor: 'pointer',
                    fontFamily: 'Nunito, sans-serif', fontWeight: 600,
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--pink-light)')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'white')}
                >
                  {qr}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          const showTime = idx === messages.length - 1 || messages[idx + 1]?.role !== msg.role;
          return (
            <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '80%',
                padding: '10px 14px',
                borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                backgroundColor: isUser ? '#DCF8C6' : 'white',
                boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
                lineHeight: 1.5,
                fontSize: '14px',
                color: 'var(--text)',
              }}>
                {!isUser && <span style={{ marginRight: '6px' }}>🤖</span>}
                {msg.content}
              </div>
              {showTime && (
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px', padding: '0 4px' }}>
                  {formatTime(msg.timestamp)} {isUser ? '✓✓' : ''}
                </span>
              )}
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <div style={{
              backgroundColor: 'white', borderRadius: '18px 18px 18px 4px',
              padding: '12px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
              display: 'flex', alignItems: 'center', gap: '4px',
            }}>
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick reply chips when there are messages */}
      {messages.length > 0 && !loading && (
        <div className="scroll-x" style={{ padding: '8px 16px 0', backgroundColor: 'transparent' }}>
          {QUICK_REPLIES.slice(0, 4).map(qr => (
            <button
              key={qr}
              onClick={() => handleSend(qr)}
              style={{
                flexShrink: 0, backgroundColor: 'white', border: '1px solid var(--pink)',
                color: 'var(--pink-dark)', borderRadius: '20px',
                padding: '6px 12px', fontSize: '12px', cursor: 'pointer',
                fontFamily: 'Nunito, sans-serif', fontWeight: 600, whiteSpace: 'nowrap',
              }}
            >
              {qr}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ padding: '12px 16px', backgroundColor: '#F0F0F0', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          ref={inputRef}
          style={{
            flex: 1, padding: '10px 16px', borderRadius: '24px',
            border: 'none', outline: 'none', fontSize: '15px',
            fontFamily: 'Nunito, sans-serif', backgroundColor: 'white',
            boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
          }}
          placeholder="Type a message..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !loading && handleSend(input)}
        />
        <button
          onClick={() => handleSend(input)}
          disabled={loading || !input.trim()}
          style={{
            width: '44px', height: '44px', borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--pink), var(--lavender))',
            border: 'none', color: 'white', fontSize: '18px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: loading || !input.trim() ? 0.5 : 1,
            transition: 'opacity 0.2s',
          }}
        >
          ➤
        </button>
      </div>
    </div>
  );
};
