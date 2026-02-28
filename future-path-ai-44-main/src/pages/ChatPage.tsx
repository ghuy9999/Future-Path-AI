import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Loader2, Trash2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useAuth } from "@/contexts/AuthContext";
import { fetchChatHistory, sendToAi, saveChatMessage, clearChatHistory, Msg } from "@/services/chatService";

const ChatPage = () => {
  const { user, profile } = useAuth();
  const greeting = profile?.name ? `Xin chào **${profile.name}**! ` : "Xin chào! ";

  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content: `${greeting}Mình là **FuturePath AI** 🤖 – trợ lý tư vấn nghề nghiệp thông minh.\n\nBạn có thể hỏi mình bất kỳ điều gì về:\n- **Ngành học** phù hợp với bạn\n- **Trường đại học** nào nên chọn\n- **Lộ trình sự nghiệp** cụ thể\n- **Phân tích xu hướng** thị trường lao động\n\nVí dụ: *\"Tôi muốn học CNTT lương cao\"* hoặc *\"So sánh ngành y và ngành luật\"*`,
    },
  ]);

  // load previous chat history from database
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const hist = await fetchChatHistory(user.id);
        if (hist.length) {
          const msgs: Msg[] = [];
          hist.forEach((r: any) => {
            msgs.push({ role: "user", content: r.prompt });
            msgs.push({ role: "assistant", content: r.response });
          });
          setMessages(msgs);
        }
      } catch (e) {
        console.error("failed to load chat history", e);
      }
    })();
  }, [user]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: Msg = { role: "user", content: text };
    setInput("");
    setError("");
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    let assistantSoFar = "";
    try {
      // call service which handles streaming
      const aiResponse = await sendToAi([...messages, userMsg]);
      assistantSoFar = aiResponse;
      setMessages((prev) => [...prev, { role: "assistant", content: aiResponse }]);

      // persist conversation pair
      if (user) {
        await saveChatMessage(user.id, text, aiResponse);
      }
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Đã xảy ra lỗi khi kết nối AI. Vui lòng thử lại.");
    }
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const clearChat = async () => {
    setMessages([
      { role: "assistant", content: `${greeting}Mình là **FuturePath AI** 🤖 – Bạn muốn tìm hiểu về ngành nghề nào?` },
    ]);
    setError("");
    if (user) {
      try {
        await clearChatHistory(user.id);
      } catch (e) {
        console.error("failed to clear chat history", e);
      }
    }
  };

  return (
    <div className="min-h-screen pt-16 flex flex-col">
      <div className="flex-1 container mx-auto px-4 py-6 flex flex-col max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center animate-pulse-glow">
              <Bot className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-foreground">FuturePath AI</h1>
              <p className="text-xs text-muted-foreground">Tư vấn nghề nghiệp thông minh</p>
            </div>
          </div>
          <button onClick={clearChat} className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title="Xóa lịch sử">
            <Trash2 className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 scrollbar-thin">
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-lg gradient-primary flex-shrink-0 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-primary-foreground" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                  msg.role === "user" ? "gradient-primary text-primary-foreground" : "glass-card text-foreground"
                }`}>
                  {msg.role === "assistant" ? (
                    <div className="prose prose-sm prose-invert max-w-none">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : msg.content}
                </div>
                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-lg bg-muted flex-shrink-0 flex items-center justify-center">
                    <User className="w-4 h-4 text-muted-foreground" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && messages[messages.length - 1]?.role === "user" && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg gradient-primary flex-shrink-0 flex items-center justify-center">
                <Bot className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="glass-card rounded-2xl px-4 py-3 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">Đang phân tích...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3 mx-11">
              ⚠️ {error}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="glass-card rounded-2xl p-3 flex gap-3 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Hỏi về ngành nghề, trường đại học, lộ trình sự nghiệp..."
            rows={1}
            className="flex-1 bg-transparent border-none outline-none resize-none text-sm text-foreground placeholder:text-muted-foreground"
          />
          <button onClick={send} disabled={!input.trim() || isLoading}
            className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0 disabled:opacity-50 glow-primary hover:glow-primary-strong transition-shadow">
            <Send className="w-4 h-4 text-primary-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
