import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, Sparkles, User } from 'lucide-react';

const QA_KNOWLEDGE = [
  {
    keywords: ['private', 'one on one', '1 on 1', 'personal', 'mentor'],
    answer: "We offer an exclusive **Private 1-on-1 Online Frontend Masterclass**! You get personalized live coding guidance, fully bespoke scheduling, pair programming on client repositories, and deep-dive preparation for remote global engineering roles. Let's connect you directly with a dedicated Senior Instructor!"
  },
  {
    keywords: ['landing page', 'business', '10k', 'offer', 'website promo', 'cheap website'],
    answer: "🔥 **Special Business Offer**: We design stunning, lightning-fast, high-converting Landing Pages for your business for just **₦10,000**! Features sleek mobile responsiveness, integrated WhatsApp direct chat routing, blazing-fast speed, and premium custom layouts. Ready to launch your digital storefront?"
  },
  {
    keywords: ['course', 'academy', 'learn', 'tuition', 'fee', 'price', 'cost'],
    answer: "Our tech academy offers world-class standard programs: \n• **Full-Stack Web Engineering** (₦150,000)\n• **UI/UX Product Design** (₦100,000)\n• **Mobile App Engineering** (₦180,000)\n• **Private 1-on-1 Frontend Masterclass** (Special Rate)\nFlexible installments are available for all tracks!"
  },
  {
    keywords: ['service', 'agency', 'hire', 'build', 'software', 'app'],
    answer: "As an enterprise software development agency, we construct high-throughput FinTech modules, scalable LMS streaming platforms, cross-border retail engines, and full enterprise cloud rescue frameworks. Let's deploy our senior pods for your request!"
  },
  {
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon'],
    answer: "Hello! Welcome to GHDcodes Neural Assistant. How can I accelerate your engineering journey or software project today? Ask me about our **Private 1-on-1 Frontend classes** or our **₦10k Business Landing Page offer**!"
  },
  {
    keywords: ['contact', 'whatsapp', 'phone', 'call', 'email', 'location', 'where'],
    answer: "You can interface with our technical directors instantly: \n• **Phone / WhatsApp**: +234 810 000 0000 \n• **Email**: hello@ghdcodes.com \n• **Base**: Lagos, Nigeria (Deploying globally remote pods)"
  }
];

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      sender: 'bot', 
      text: "👋 Welcome to GHDcodes! I'm your dedicated AI Assistant. Ask me about our courses, dedicated development pods, our **Private 1-on-1 Frontend Masterclass**, or our **₦10k Business Landing Page Promo**!" 
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!inputVal.trim()) return;

    const userMsg = inputVal.trim();
    const newMsgs = [...messages, { sender: 'user', text: userMsg }];
    setMessages(newMsgs);
    setInputVal('');

    // Process intelligent answer lookup
    setTimeout(() => {
      const lower = userMsg.toLowerCase();
      let foundAnswer = null;
      
      const savedQa = localStorage.getItem('ghd_chatbot_qa');
      let activeKnowledge = QA_KNOWLEDGE;
      if (savedQa) {
        try {
          activeKnowledge = JSON.parse(savedQa);
        } catch(e) {}
      }

      for (const item of activeKnowledge) {
        if (item.keywords.some(kw => lower.includes(kw))) {
          foundAnswer = item.answer;
          break;
        }
      }

      if (!foundAnswer) {
        foundAnswer = "Thank you for reaching out! To give you precise architectural mapping or special admissions guidance, please consult our senior pod directly via **WhatsApp/Phone (+234 810 000 0000)** or drop us an email at **hello@ghdcodes.com**.";
      }

      setMessages(prev => [...prev, { sender: 'bot', text: foundAnswer }]);
    }, 600);
  };

  return (
    <div className="chatbot-wrapper">
      {/* Floating Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="chatbot-trigger-btn"
        aria-label="Toggle AI Assistant Chat"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
        {!isOpen && (
          <span className="chatbot-pulse-ring" />
        )}
      </motion.button>

      {/* Floating Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="chatbot-window"
          >
            {/* Header */}
            <div className="chatbot-header">
              <div className="chatbot-header-left">
                <div className="chatbot-avatar">
                  <Bot size={20} />
                </div>
                <div>
                  <h4 className="chatbot-title">Neural Assistant</h4>
                  <span className="chatbot-status">
                    <span className="status-dot green" />
                    Online • Instantly Capable
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="chatbot-close-btn"
              >
                <X size={18} />
              </button>
            </div>

            {/* Quick Prompts Array */}
            <div className="chatbot-quick-prompts">
              <span className="prompts-label"><Sparkles size={12} /> Ask instantly:</span>
              <div className="prompts-scroll">
                {[
                  "Private 1-on-1 Class",
                  "₦10k Landing Page",
                  "Course Pricing",
                  "Hire Agency"
                ].map((promptText, pIdx) => (
                  <button
                    key={pIdx}
                    onClick={() => {
                      setInputVal(promptText);
                    }}
                    className="quick-prompt-pill"
                  >
                    {promptText}
                  </button>
                ))}
              </div>
            </div>

            {/* Messages Body */}
            <div className="chatbot-body">
              {messages.map((msg, mIdx) => (
                <div 
                  key={mIdx} 
                  className={`chat-bubble-row ${msg.sender === 'user' ? 'user-row' : 'bot-row'}`}
                >
                  {msg.sender === 'bot' && (
                    <div className="bubble-avatar bot">
                      <Bot size={14} />
                    </div>
                  )}
                  <div className={`chat-bubble ${msg.sender === 'user' ? 'user-bubble' : 'bot-bubble'}`}>
                    {/* Render basic bold formatting nicely */}
                    <p dangerouslySetInnerHTML={{ 
                      __html: msg.text
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/\n/g, '<br/>') 
                    }} />

                    {/* Bot Action Buttons Injection */}
                    {msg.sender === 'bot' && (
                      <div className="bot-actions-row" style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {msg.text.toLowerCase().includes('frontend masterclass') && (
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                            onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'academy' } }))}
                          >
                            Launch Academy Wizard
                          </button>
                        )}
                        {msg.text.toLowerCase().includes('10,000') && (
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', background: 'var(--accent)', color: '#000' }}
                            onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'promo10k' } }))}
                          >
                            Claim ₦10k Offer
                          </button>
                        )}
                        {msg.text.toLowerCase().includes('agency') && (
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                            onClick={() => window.dispatchEvent(new CustomEvent('openBookingModal', { detail: { type: 'agency' } }))}
                          >
                            Hire Agency Pods
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  {msg.sender === 'user' && (
                    <div className="bubble-avatar user">
                      <User size={14} />
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Footer */}
            <form onSubmit={handleSend} className="chatbot-footer">
              <input
                type="text"
                placeholder="Ask Neural Assistant..."
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="chatbot-input"
              />
              <button 
                type="submit" 
                className="chatbot-send-btn"
                disabled={!inputVal.trim()}
              >
                <Send size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Chatbot;
