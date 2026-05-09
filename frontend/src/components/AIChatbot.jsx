import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User } from 'lucide-react';
import api from '../api';

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Halo! Saya AI Assistant. Ada yang bisa saya bantu terkait penyewaan motor?", sender: "ai" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input;
    setMessages(prev => [...prev, { text: userText, sender: "user" }]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await api.post('/ai/chat', { message: userText });
      setMessages(prev => [...prev, { text: res.data.reply, sender: "ai" }]);
    } catch (err) {
      setMessages(prev => [...prev, { text: "Maaf, terjadi kesalahan saat menghubungi AI.", sender: "ai" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Trigger Button */}
      <div className="chatbot-trigger" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="chatbot-window glass">
          <div className="chat-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bot size={20} color="var(--primary-color)" />
              <span style={{ fontWeight: '600' }}>AI Assistant</span>
            </div>
            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((msg, index) => (
              <div 
                key={index} 
                className={`chat-bubble ${msg.sender === 'user' ? 'chat-user' : 'chat-ai'}`}
              >
                {msg.text}
              </div>
            ))}
            {isLoading && (
              <div className="chat-bubble chat-ai" style={{ fontStyle: 'italic', opacity: 0.7 }}>
                Mengetik...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-input-area" onSubmit={handleSend}>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Tanya stok motor..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0 12px' }} disabled={isLoading || !input.trim()}>
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
