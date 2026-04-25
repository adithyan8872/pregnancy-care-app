import React, { useState } from 'react';
import { Send, Bot, User } from 'lucide-react';

export default function Chatbot() {
  const [apiKey, setApiKey] = useState('');
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState<{role: string, content: string}[]>([
    { role: 'assistant', content: 'Hi! I am your AI pregnancy assistant. How can I help you today?' }
  ]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !apiKey) return;

    const userMessage = message;
    setChat(prev => [...prev, { role: 'user', content: userMessage }]);
    setMessage('');
    setLoading(true);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerously-allow-browser': 'true'
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 1024,
          messages: [{ role: 'user', content: userMessage }],
          system: "You are a helpful, empathetic pregnancy care assistant."
        })
      });

      const data = await response.json();
      if (data.content && data.content[0].text) {
        setChat(prev => [...prev, { role: 'assistant', content: data.content[0].text }]);
      } else {
         console.error(data);
         setChat(prev => [...prev, { role: 'assistant', content: 'Sorry, there was an error.' }]);
      }
    } catch (err) {
      console.error(err);
      setChat(prev => [...prev, { role: 'assistant', content: 'Network error or invalid API key.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      <div className="bg-white p-4 rounded-xl shadow-sm border border-pink-100 mb-4">
        <label className="text-xs text-gray-500 block mb-1">Claude API Key (Required)</label>
        <input 
          type="password" 
          value={apiKey} 
          onChange={e => setApiKey(e.target.value)} 
          placeholder="sk-ant-..."
          className="w-full p-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-pink-500"
        />
      </div>

      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-4 overflow-y-auto mb-4 flex flex-col gap-4">
        {chat.map((msg, i) => (
          <div key={i} className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'self-end flex-row-reverse' : 'self-start'}`}>
             <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-pink-100 text-pink-600' : 'bg-teal-100 text-teal-600'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
             </div>
             <div className={`p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-pink-500 text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                {msg.content}
             </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3 max-w-[85%] self-start">
             <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center shrink-0"><Bot size={16} /></div>
             <div className="p-3 rounded-2xl text-sm bg-gray-100 text-gray-500 rounded-tl-none flex gap-1 items-center">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></span>
             </div>
          </div>
        )}
      </div>

      <form onSubmit={sendMessage} className="flex gap-2">
        <input 
          type="text" 
          value={message} 
          onChange={e => setMessage(e.target.value)} 
          placeholder="Ask a question..." 
          className="flex-1 p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-pink-500"
          disabled={loading || !apiKey}
        />
        <button type="submit" disabled={loading || !apiKey} className="bg-pink-500 text-white p-3 rounded-xl hover:bg-pink-600 disabled:opacity-50 transition-colors">
          <Send size={24} />
        </button>
      </form>
    </div>
  );
}
