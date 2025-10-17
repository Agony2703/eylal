import { useState, useRef, useEffect } from "react";
import "@/App.css";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Send, Copy, Check, Trash2, User, Bot } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AI_PERSONALITIES = {
  default: "Sen 7/B Zeka adında yardımcı bir yapay zeka asistanısın. Kullanıcılara Türkçe olarak yardımcı ol.",
  friendly: "Sen 7/B Zeka adında çok arkadaş canlısı ve eğlenceli bir yapay zeka asistanısın. Samimi ve sıcak bir dille konuş.",
  professional: "Sen 7/B Zeka adında profesyonel bir yapay zeka danışmanısın. Resmi ve detaylı yanıtlar ver.",
  creative: "Sen 7/B Zeka adında yaratıcı ve ilham verici bir yapay zeka asistanısın. İlginç ve özgün fikirler üret.",
  teacher: "Sen 7/B Zeka adında sabırlı ve açıklayıcı bir öğretmen yapay zeka asistanısın. Her şeyi adım adım anlat."
};

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [personality, setPersonality] = useState("default");
  const scrollRef = useRef(null);
  const [typingText, setTypingText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typingText]);

  const typewriterEffect = (text, callback) => {
    setIsTyping(true);
    setTypingText("");
    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        setTypingText((prev) => prev + text.charAt(index));
        index++;
      } else {
        clearInterval(interval);
        setIsTyping(false);
        callback();
      }
    }, 20);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        message: userMessage,
        personality: AI_PERSONALITIES[personality]
      });

      typewriterEffect(response.data.response, () => {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: response.data.response },
        ]);
        setTypingText("");
      });
    } catch (error) {
      console.error("Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Bir hata oluştu. Lütfen tekrar deneyin.",
        },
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

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success("Mesaj kopyalandı!");
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const clearChat = () => {
    setMessages([]);
    setTypingText("");
    toast.success("Sohbet temizlendi!");
  };

  return (
    <div className="app-container">
      <div className="chat-container">
        <div className="header">
          <div className="header-content">
            <div>
              <h1 data-testid="app-title">7/B Zeka</h1>
              <p data-testid="app-subtitle">Yapay Zeka Asistanı</p>
            </div>
            <div className="header-controls">
              <Select value={personality} onValueChange={setPersonality}>
                <SelectTrigger data-testid="personality-select" className="personality-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Varsayılan</SelectItem>
                  <SelectItem value="friendly">Arkadaş Canlısı</SelectItem>
                  <SelectItem value="professional">Profesyonel</SelectItem>
                  <SelectItem value="creative">Yaratıcı</SelectItem>
                  <SelectItem value="teacher">Öğretmen</SelectItem>
                </SelectContent>
              </Select>
              {messages.length > 0 && (
                <Button
                  data-testid="clear-chat-button"
                  onClick={clearChat}
                  variant="outline"
                  size="icon"
                  className="clear-button"
                >
                  <Trash2 size={18} />
                </Button>
              )}
            </div>
          </div>
        </div>

        <ScrollArea className="messages-area" ref={scrollRef}>
          <div className="messages-content">
            {messages.length === 0 ? (
              <div className="empty-state" data-testid="empty-state">
                <div className="welcome-image">
                  <img
                    src="https://images.unsplash.com/photo-1674027444485-cec3da58eef4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzl8MHwxfHNlYXJjaHwzfHxBSSUyMGFzc2lzdGFudHxlbnwwfHx8fDE3NjA3MzE0NDZ8MA&ixlib=rb-4.1.0&q=85"
                    alt="AI Assistant"
                  />
                </div>
                <p>Merhaba! Size nasıl yardımcı olabilirim?</p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`message ${msg.role}`}
                  data-testid={`message-${msg.role}-${idx}`}
                >
                  <div className="message-avatar">
                    {msg.role === "user" ? <User size={20} /> : <Bot size={20} />}
                  </div>
                  <div className="message-wrapper">
                    <div className="message-content">
                      {msg.role === "assistant" ? (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content}
                        </ReactMarkdown>
                      ) : (
                        msg.content
                      )}
                    </div>
                    <Button
                      data-testid={`copy-button-${idx}`}
                      onClick={() => copyToClipboard(msg.content, idx)}
                      variant="ghost"
                      size="icon"
                      className="copy-button"
                    >
                      {copiedIndex === idx ? (
                        <Check size={16} />
                      ) : (
                        <Copy size={16} />
                      )}
                    </Button>
                  </div>
                </div>
              ))
            )}
            {isTyping && typingText && (
              <div
                className="message assistant"
                data-testid="typing-indicator"
              >
                <div className="message-avatar">
                  <Bot size={20} />
                </div>
                <div className="message-wrapper">
                  <div className="message-content typing">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {typingText}
                    </ReactMarkdown>
                    <span className="typing-cursor">|</span>
                  </div>
                </div>
              </div>
            )}
            {loading && !isTyping && (
              <div className="message assistant" data-testid="loading-indicator">
                <div className="message-avatar">
                  <Bot size={20} />
                </div>
                <div className="message-wrapper">
                  <div className="message-content loading">
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="dot"></span>
                  </div>
                </div>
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