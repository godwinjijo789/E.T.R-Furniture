import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquare, Send, X, Bot, User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { getUserSession, updateUserPreferences } from "@/lib/tracking";
import { DUMMY_PRODUCTS } from "@/constants";

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm the E.T.R Furniture AI assistant. How can I help you choose the perfect furniture today?" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const session = await getUserSession();
      const browsingHistory = session?.browsingHistory || [];
      const userPrefs = session?.preferences || {};
      const viewedProducts = DUMMY_PRODUCTS.filter(p => browsingHistory.includes(p.id))
        .map(p => `${p.name} (${p.category})`)
        .join(", ");

      const response = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `You are a helpful and luxury-focused interior design and furniture expert for "E.T.R Furniture". 
          Provide premium advice and recommendations based on user queries. 
          
          User Context:
          - Browsing History (recently viewed): ${viewedProducts || "No history yet"}
          - Known Preferences: ${JSON.stringify(userPrefs)}
          - Chat History: ${messages.map(m => `${m.role}: ${m.content}`).join("\n")}
          
          Current Request: ${userMessage}
          
          Instructions: 
          1. Provide a helpful response to the user.
          2. IF you detect a clear preference (e.g., "I like velvet", "I'm looking for blue sofas", "My budget is high"), include a JSON block at the end of your response like this: [PREFS: {"category": "Sofas", "color": "blue", "material": "velvet"}]
          Keep the response natural and helpful.`
        })
      });
      const data = await response.json();
      
      // Handle preferences update
      let cleanedText = data.text;
      const prefsMatch = data.text.match(/\[PREFS: (.*?)\]/);
      if (prefsMatch) {
        try {
          const newPrefs = JSON.parse(prefsMatch[1]);
          await updateUserPreferences({ ...userPrefs, ...newPrefs });
          cleanedText = data.text.replace(/\[PREFS: (.*?)\]/, "").trim();
        } catch (e) {
          console.error("Failed to parse preferences", e);
        }
      }

      setMessages((prev) => [...prev, { role: "assistant", content: cleanedText }]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I'm having some trouble right now. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-10 right-10 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 w-[400px] h-[550px] bg-white rounded-[2rem] shadow-2xl flex flex-col overflow-hidden border border-luxury-dark/5"
          >
            <div className="bg-luxury-dark text-white p-6 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-luxury-gold flex items-center justify-center">
                  <Bot size={20} />
                </div>
                <div>
                  <h4 className="font-serif font-bold">E.T.R Assistant</h4>
                  <p className="text-[10px] text-white/50 uppercase tracking-widest">AI Concierge</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="hover:text-luxury-gold transition-colors">
                <X size={24} />
              </button>
            </div>

            <div ref={scrollRef} className="flex-grow p-6 overflow-y-auto space-y-4 bg-luxury-offwhite/30">
              {messages.map((msg, i) => (
                <div key={i} className={cn("flex gap-3", msg.role === "user" ? "flex-row-reverse" : "")}>
                   <div className={cn("w-8 h-8 rounded-full flex items-center justify-center shrink-0", msg.role === "user" ? "bg-luxury-dark text-white" : "bg-luxury-gold text-white")}>
                    {msg.role === "user" ? <User size={14} /> : <Bot size={14} />}
                  </div>
                  <div className={cn(
                    "p-4 rounded-2xl max-w-[80%] text-sm leading-relaxed",
                    msg.role === "user" ? "bg-luxury-dark text-white rounded-tr-none" : "bg-white text-luxury-dark shadow-sm rounded-tl-none border border-luxury-dark/5"
                  )}>
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-luxury-gold text-white flex items-center justify-center">
                    <Bot size={14} />
                  </div>
                  <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-luxury-dark/5 flex gap-1">
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1 }} className="w-2 h-2 bg-luxury-gold rounded-full" />
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-2 h-2 bg-luxury-gold rounded-full" />
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-2 h-2 bg-luxury-gold rounded-full" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 bg-white border-t border-luxury-dark/5">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  className="w-full pl-4 pr-12 py-4 bg-luxury-offwhite rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-luxury-gold transition-all"
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || !input.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-luxury-dark text-white rounded-lg flex items-center justify-center hover:bg-luxury-gold disabled:opacity-50 transition-all"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-luxury-dark text-white rounded-full flex items-center justify-center shadow-2xl relative"
      >
        <MessageSquare size={28} />
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-luxury-gold rounded-full border-4 border-luxury-offwhite" />
      </motion.button>
    </div>
  );
}

import { cn } from "@/lib/utils";
