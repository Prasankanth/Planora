import { DragEvent, useEffect, useState } from 'react';
import { Download, FileText, FolderPlus, Trash2, UploadCloud } from 'lucide-react';
import { api, errorText, FileItem, Subject } from '../api';

export default function LibraryPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [newSubject, setNewSubject] = useState('');
  const [category, setCategory] = useState('NOTES');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    setSubjects((await api.get('/subjects')).data);
    setFiles((await api.get('/files')).data);
  };
  useEffect(() => { load(); }, []);

  const addSubject = async () => {
    if (!newSubject.trim()) return;
    try { await api.post('/subjects', { name: newSubject }); setNewSubject(''); load(); } catch (e) { setMsg(errorText(e)); }
  };

  const upload = async (list: FileList | File[]) => {
    setBusy(true); setMsg('');
    try {
      for (const file of Array.from(list)) {
        const form = new FormData();
        form.append('file', file);
        form.append('category', category);
        if (selected) form.append('subjectId', String(selected));
        await api.post('/files', form);
      }
      setMsg('Upload complete ✅');
      load();
    } catch (e) { setMsg(errorText(e)); }
    setBusy(false);
  };

  const onDrop = (e: DragEvent) => { e.preventDefault(); upload(e.dataTransfer.files); };

  const download = async (f: FileItem) => {
    const res = await api.get(`/files/${f.id}/download`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url; a.download = f.name; a.click();
    URL.revokeObjectURL(url);
  };

  const remove = async (f: FileItem) => {
    if (confirm(`Delete ${f.name}?`)) { await api.delete(`/files/${f.id}`); load(); }
  };

  const shown = files.filter((f) => (selected ? f.subjectId === selected : true) && f.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-extrabold">My Study Library</h2>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="card space-y-3">
          <h3 className="font-bold">Subjects</h3>
          <button onClick={() => setSelected(null)} className={`w-full rounded-xl px-3 py-2 text-left ${selected === null ? 'bg-brand text-white' : 'bg-lavender dark:bg-slate-700'}`}>All files</button>
          {subjects.map((s) => (
            <button key={s.id} onClick={() => setSelected(s.id)} className={`w-full rounded-xl px-3 py-2 text-left ${selected === s.id ? 'bg-brand text-white' : 'bg-lavender dark:bg-slate-700'}`}>{s.name}</button>
          ))}
          <div className="flex gap-2">
            <input className="input" placeholder="New subject" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addSubject()} />
            <button className="btn px-3" onClick={addSubject}><FolderPlus size={18} /></button>
          </div>
        </div>

        <div className="space-y-4">
          <div onDragOver={(e) => e.preventDefault()} onDrop={onDrop}
            className="card flex flex-col items-center gap-3 border-2 border-dashed border-brand/40 text-center">
            <UploadCloud size={36} className="text-brand" />
            <p className="font-medium">Drag &amp; drop PDF / TXT files here</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="NOTES">Notes</option>
                <option value="PYQ">Previous year paper</option>
                <option value="SYLLABUS">Syllabus</option>
                <option value="OTHER">Other</option>
              </select>
              <label className="btn cursor-pointer">
                Choose files
                <input type="file" multiple hidden onChange={(e) => e.target.files && upload(e.target.files)} />
              </label>
            </div>
            <p className="text-xs text-slate-500">{selected ? 'Uploading into the selected subject' : 'Tip: select a subject first so Nora can use these files'}</p>
            {busy && <p className="animate-pulse text-brand">Uploading and reading your file...</p>}
            {msg && <p className="text-sm">{msg}</p>}
          </div>

          <input className="input" placeholder="Search files..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="space-y-2">
            {shown.length === 0 && <p className="text-slate-500">No files yet.</p>}
            {shown.map((f) => (
              <div key={f.id} className="card flex items-center gap-3 py-3">
                <FileText className="text-brand" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{f.name}</p>
                  <p className="text-xs text-slate-500">
                    {f.category} · {f.subjectName ?? 'No subject'} · {(f.size / 1024).toFixed(0)} KB · {new Date(f.uploadedAt).toLocaleDateString()}
                    {!f.textExtracted && ' · text not readable'}
                  </p>
                </div>
                <button onClick={() => download(f)} className="text-accent"><Download size={18} /></button>
                <button onClick={() => remove(f)} className="text-coral"><Trash2 size={18} /></button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
