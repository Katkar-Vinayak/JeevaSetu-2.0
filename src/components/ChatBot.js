import { useState, useRef, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { FAQ_DATA } from '../data/mockData';

const questions = FAQ_DATA.map(f => ({ q: f.q, a: f.a }));

export default function ChatBot() {
  const { dark } = useTheme();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: '🩸 Hi! I\'m Jeeva, your blood donation assistant. Ask me anything about donating!' },
  ]);
  const [input, setInput] = useState('');
  const [showFaq, setShowFaq] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const t = dark ? {
    bg: '#1E293B', border: '#334155', text: '#F1F5F9',
    muted: '#94A3B8', userBg: '#B91C1C', botBg: '#334155',
    inputBg: '#0F172A',
  } : {
    bg: '#fff', border: '#E5E7EB', text: '#111827',
    muted: '#6B7280', userBg: '#B91C1C', botBg: '#F3F4F6',
    inputBg: '#F9FAFB',
  };

  function findAnswer(query) {
    const q = query.toLowerCase();
    // Check for donation date question
    if (q.includes('when can i donate') || q.includes('next donation') || q.includes('eligible')) {
      const donationInfo = localStorage.getItem('lastDonationDate');
      if (donationInfo) {
        const lastDate = new Date(donationInfo);
        const nextDate = new Date(lastDate);
        nextDate.setDate(nextDate.getDate() + 30);
        const today = new Date();
        const diff = Math.ceil((nextDate - today) / (1000 * 60 * 60 * 24));
        if (diff <= 0) return '🎉 You are eligible to donate now! Please visit your nearest blood bank.';
        return `📅 You last donated on ${lastDate.toLocaleDateString()}. You can donate again after ${nextDate.toLocaleDateString()} (${diff} days remaining). Please take care of your health!`;
      }
      return '🩸 Since this is your first time, you can donate anytime! Visit your nearest blood bank or wait for a request.';
    }

    // Check for reliability score
    if (q.includes('reliability') || q.includes('score') || q.includes('credit')) {
      return '⭐ Your Reliability Score is based on: response rate, donation frequency, eligibility, and missed commitments. The higher your score, the more trustworthy you are as a donor!';
    }

    // Check for rewards
    if (q.includes('reward') || q.includes('certificate') || q.includes('voucher')) {
      return '🏆 You earn certificates for every donation! Milestone rewards: 3 donations → Swiggy voucher, 5 → Amazon Pay ₹250, 10 → Flipkart ₹500, 15+ → Premium rewards!';
    }

    // FAQ matching
    const matched = questions.find(f =>
      q.includes(f.q.toLowerCase().slice(0, 15))
    );
    if (matched) return matched.a;

    // Last resort: search keywords
    if (q.includes('blood')) return questions[0].a;
    if (q.includes('donate')) return questions[0].a;
    if (q.includes('leaderboard') || q.includes('rank')) return questions[5].a;
    if (q.includes('risk') || q.includes('alert')) return questions[6].a;
    if (q.includes('support') || q.includes('help') || q.includes('contact')) return questions[7].a;

    return '🤔 I\'m not sure about that. Try asking about: donation eligibility, reliability score, rewards, leaderboard, or risk alerts!';
  }

  function handleSend() {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');
    setShowFaq(false);
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setTimeout(() => {
      const answer = findAnswer(userMsg);
      setMessages(prev => [...prev, { role: 'bot', text: answer }]);
    }, 600);
  }

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 1000,
          width: 56, height: 56, borderRadius: '50%',
          background: dark ? '#B91C1C' : '#B91C1C',
          border: 'none', cursor: 'pointer', color: '#fff',
          fontSize: 24, boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'transform 0.2s',
        }}
        title="Chat with Jeeva"
      >
        {open ? '✕' : '💬'}
      </button>

      {/* Chat panel */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 92, right: 24, zIndex: 1000,
          width: 360, maxHeight: 520, borderRadius: 16,
          background: t.bg, border: `1px solid ${t.border}`,
          boxShadow: dark ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.15)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden', animation: 'fadeIn 0.3s ease',
        }}>
          {/* Header */}
          <div style={{
            padding: '14px 16px', background: t.userBg, color: '#fff',
            fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span style={{ fontSize: 20 }}>🤖</span>
            <div>
              <div>Jeeva Assistant</div>
              <div style={{ fontSize: 11, opacity: 0.8 }}>Blood Bridge Sentinel AI</div>
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: 12,
            display: 'flex', flexDirection: 'column', gap: 8,
          }}>
            {showFaq && (
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: t.muted, marginBottom: 6 }}>
                  Quick questions 💡
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {['When can I donate next?', 'How does scoring work?', 'What rewards can I get?'].map((q, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setInput(q);
                        setShowFaq(false);
                      }}
                      style={{
                        background: dark ? '#334155' : '#F3F4F6',
                        border: 'none', borderRadius: 16, padding: '5px 12px',
                        fontSize: 11, color: t.text, cursor: 'pointer',
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
              }}>
                <div style={{
                  maxWidth: '80%', padding: '10px 14px', borderRadius: 14,
                  fontSize: 13, lineHeight: 1.5,
                  background: m.role === 'user' ? t.userBg : t.botBg,
                  color: m.role === 'user' ? '#fff' : t.text,
                  borderBottomRightRadius: m.role === 'user' ? 4 : 14,
                  borderBottomLeftRadius: m.role === 'bot' ? 4 : 14,
                }}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: '10px 12px', borderTop: `1px solid ${t.border}`,
            display: 'flex', gap: 8,
          }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Ask a question..."
              style={{
                flex: 1, padding: '9px 12px', borderRadius: 8,
                border: `1px solid ${t.border}`, fontSize: 13,
                background: t.inputBg, color: t.text, outline: 'none',
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              style={{
                padding: '9px 14px', borderRadius: 8, border: 'none',
                background: input.trim() ? t.userBg : t.muted,
                color: '#fff', cursor: input.trim() ? 'pointer' : 'not-allowed',
                fontSize: 16,
              }}
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
}
