import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Sparkles } from 'lucide-react';
import { api, errorText, Subject } from '../api';

interface Msg { role: 'user' | 'nora'; text: string; sources?: string[] }

export default function Nora() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState<string>('');
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'nora', text: "Hi, I'm Nora ✨ Ask me anything. I will look inside your uploaded notes first." }]);
  const [loading, setLoading] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => { api.get('/subjects').then((r) => setSubjects(r.data)); }, []);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setMsgs((m) => [...m, { role: 'user', text }]);
    setInput(''); setLoading(true);
    try {
      const res = await api.post('/nora/chat', { message: text, subjectId: subjectId ? Number(subjectId) : null });
      setMsgs((m) => [...m, { role: 'nora', text: res.data.answer, sources: res.data.sources }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: 'nora', text: '⚠️ ' + errorText(e) }]);
    }
    setLoading(false);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-4rem)] max-w-3xl flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-3xl font-extrabold"><Sparkles className="text-purple" /> Nora AI</h2>
        <select className="input w-auto" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
          <option value="">All my files</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div className="card flex-1 space-y-3 overflow-y-auto">
        {msgs.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 ${m.role === 'user' ? 'ml-auto bg-gradient-to-r from-brand to-purple text-white' : 'bg-lavender dark:bg-slate-700'}`}>
            {m.text}
            {m.sources && m.sources.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {m.sources.map((s) => <span key={s} className="rounded-full bg-accent/20 px-2 py-0.5 text-xs text-accent">📄 {s}</span>)}
              </div>
            )}
          </motion.div>
        ))}
        {loading && (
          <div className="flex gap-1 px-4">
            {[0, 1, 2].map((i) => (
              <motion.span key={i} className="h-2 w-2 rounded-full bg-purple" animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.15 }} />
            ))}
          </div>
        )}
        <div ref={bottom} />
      </div>
      <div className="flex gap-2">
        <input className="input" placeholder="Ask Nora about your notes..." value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
        <button className="btn" onClick={send} disabled={loading}><Send size={18} /></button>
      </div>
    </div>
  );
}
