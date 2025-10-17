import { useState, useRef, useEffect } from "react";
import "@/App.css";
import axios from "axios";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        message: userMessage
      });
      
      setMessages(prev => [
        ...prev,
        { role: "assistant", content: response.data.response }
      ]);
    } catch (error) {
      console.error("Error:", error);
      setMessages(prev => [
        ...prev,
        { role: "assistant", content: "Bir hata oluştu. Lütfen tekrar deneyin." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="app-container">
      <div className="chat-container">
        <div className="header">
          <h1 data-testid="app-title">7/B Zeka</h1>
          <p data-testid="app-subtitle">Yapay Zeka Asistanı</p>
        </div>

        <ScrollArea className="messages-area" ref={scrollRef}>
          <div className="messages-content">
            {messages.length === 0 ? (
              <div className="empty-state" data-testid="empty-state">
                <p>Merhaba! Size nasıl yardımcı olabilirim?</p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`message ${msg.role}`}
                  data-testid={`message-${msg.role}-${idx}`}
                >
                  <div className="message-content">{msg.content}</div>
                </div>
              ))
            )}
            {loading && (
              <div className="message assistant" data-testid="loading-indicator">
                <div className="message-content loading">Yazıyor...</div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="input-area">
          <Textarea
            data-testid="message-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Mesajınızı yazın..."
            className="message-input"
            rows={2}
            disabled={loading}
          />
          <Button
            data-testid="send-button"
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="send-button"
          >
            <Send size={20} />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default App;