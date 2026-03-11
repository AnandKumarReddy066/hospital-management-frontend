/**
 * pages/patient/AIChatbot.jsx
 */
import { useState } from 'react';
import { aiAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function AIChatbotPage() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am HealthBot 🤖. How can I help you today?' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await aiAPI.chat(input, messages);
      setMessages((prev) => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">AI Health Bot</h2>
      <div className="card flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-3 mb-4 min-h-0" style={{ maxHeight: '55vh' }}>
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-sm px-4 py-2.5 rounded-2xl text-sm ${
                m.role === 'user'
                  ? 'bg-primary-500 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && <div className="text-slate-400 text-xs animate-pulse">HealthBot is typing...</div>}
        </div>
        <div className="flex gap-2">
          <input
            className="input-field flex-1"
            placeholder="Type your health question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          />
          <button onClick={sendMessage} disabled={loading} className="btn-primary">Send</button>
        </div>
      </div>
    </div>
  );
}
