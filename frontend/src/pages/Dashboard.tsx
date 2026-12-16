import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BookOpen, FileText, Upload, Sparkles, Target } from 'lucide-react';
import { api, FileItem, Subject } from '../api';
import { useAuth } from '../auth';

export default function Dashboard() {
  const { name } = useAuth();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  useEffect(() => {
    api.get('/files').then((r) => setFiles(r.data));
    api.get('/subjects').then((r) => setSubjects(r.data));
  }, []);

  // Real data: number of uploaded files per category
  const chart = ['NOTES', 'PYQ', 'SYLLABUS', 'OTHER'].map((c) => ({ category: c, files: files.filter((f) => f.category === c).length }));
  const stats = [
    { label: 'Subjects', value: subjects.length, icon: BookOpen, color: 'from-brand to-purple' },
    { label: 'Files uploaded', value: files.length, icon: FileText, color: 'from-accent to-brand' },
    { label: 'Readable by Nora', value: files.filter((f) => f.textExtracted).length, icon: Sparkles, color: 'from-success to-accent' },
  ];
  const actions = [
    { to: '/library', label: 'Upload Notes', icon: Upload },
    { to: '/predictor', label: 'Generate Important Questions', icon: Target },
    { to: '/nora', label: 'Ask Nora AI', icon: Sparkles },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold">Welcome back, {name} 👋</h2>
        <p className="text-slate-500">Here is your study workspace.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-2xl bg-gradient-to-br ${s.color} p-5 text-white shadow-lg`}>
            <s.icon className="mb-2" />
            <p className="text-3xl font-bold">{s.value}</p>
            <p className="text-sm text-white/80">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-3 font-bold">Your library by category</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="category" /><YAxis allowDecimals={false} /><Tooltip />
              <Bar dataKey="files" fill="#5146E5" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="mb-3 font-bold">Quick actions</h3>
          <div className="grid gap-3">
            {actions.map((a) => (
              <Link key={a.label} to={a.to} className="flex items-center gap-3 rounded-xl bg-lavender p-3 font-medium transition hover:scale-[1.02] hover:bg-indigo-100 dark:bg-slate-700">
                <a.icon className="text-brand" size={20} /> {a.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
