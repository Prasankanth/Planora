import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Target } from 'lucide-react';
import { api, errorText, Subject } from '../api';

interface Prediction {
  question: string; unit: string; type: string; importance: string;
  reason: string; references: string[]; score: number;
}

const color: Record<string, string> = { High: 'bg-coral', Medium: 'bg-amber-500', Low: 'bg-success' };

export default function Predictor() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState('');
  const [items, setItems] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [answering, setAnswering] = useState('');

  useEffect(() => { api.get('/subjects').then((r) => setSubjects(r.data)); }, []);

  const predict = async () => {
    if (!subjectId) return setError('Choose a subject first.');
    setLoading(true); setError(''); setItems([]);
    try { setItems((await api.post('/nora/predict', { subjectId: Number(subjectId) })).data); }
    catch (e) { setError(errorText(e)); }
    setLoading(false);
  };

  const getAnswer = async (q: string, marks: number) => {
    const key = `${q}|${marks}`;
    setAnswering(key);
    try { setAnswers((a) => ({ ...a, [key]: '' })); const r = await api.post('/nora/answer', { question: q, marks }); setAnswers((a) => ({ ...a, [key]: r.data.answer })); }
    catch (e) { setAnswers((a) => ({ ...a, [key]: '⚠️ ' + errorText(e) })); }
    setAnswering('');
  };

  return (
    <div className="space-y-5">
      <h2 className="flex items-center gap-2 text-3xl font-extrabold"><Target className="text-coral" /> Question Predictor</h2>
      <div className="flex items-start gap-2 rounded-xl bg-amber-100 p-3 text-sm text-amber-900">
        <AlertTriangle size={18} className="mt-0.5 shrink-0" />
        These are AI estimates based only on the documents you uploaded. They are NOT guaranteed exam questions.
      </div>
      <div className="flex flex-wrap gap-2">
        <select className="input w-auto" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
          <option value="">Select subject</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <button className="btn" onClick={predict} disabled={loading}>{loading ? 'Nora is analysing your papers...' : 'Predict questions'}</button>
      </div>
      {error && <p className="rounded-lg bg-coral/10 p-3 text-coral">{error}</p>}
      <div className="grid gap-4">
        {items.map((p, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="card space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={`rounded-full px-2 py-0.5 text-white ${color[p.importance] ?? 'bg-slate-500'}`}>{p.importance}</span>
              <span className="rounded-full bg-brand/10 px-2 py-0.5 text-brand">{p.type}</span>
              <span className="rounded-full bg-accent/10 px-2 py-0.5 text-accent">{p.unit}</span>
              <span className="ml-auto font-bold">Priority score: {p.score}/100</span>
            </div>
            <p className="text-lg font-semibold">{p.question}</p>
            <p className="text-sm text-slate-500"><b>Why:</b> {p.reason}</p>
            {p.references?.length > 0 && <p className="text-xs text-slate-500">📄 {p.references.join(' · ')}</p>}
            <div className="flex flex-wrap gap-2">
              {[2, 5, 10, 16].map((m) => (
                <button key={m} className="rounded-lg border border-brand px-3 py-1 text-sm text-brand transition hover:bg-brand hover:text-white" onClick={() => getAnswer(p.question, m)}>
                  {m}-mark answer
                </button>
              ))}
            </div>
            {[2, 5, 10, 16].map((m) => {
              const key = `${p.question}|${m}`;
              if (answering === key) return <p key={key} className="animate-pulse text-purple">Writing {m}-mark answer...</p>;
              return answers[key] ? <div key={key} className="whitespace-pre-wrap rounded-xl bg-lavender p-4 text-sm dark:bg-slate-700"><b>{m}-mark answer</b>{'\n\n'}{answers[key]}</div> : null;
            })}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
