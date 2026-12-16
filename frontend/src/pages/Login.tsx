import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../auth';
import { errorText } from '../api';

export default function Login() {
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      if (isRegister) await register(name, email, password); else await login(email, password);
      nav('/');
    } catch (err) { setError(errorText(err)); }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand via-purple to-accent p-4">
      <motion.form onSubmit={submit} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md space-y-4 rounded-3xl bg-white/95 p-8 shadow-2xl dark:bg-slate-800">
        <div className="text-center">
          <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 4 }}
            className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-purple text-white">
            <Sparkles />
          </motion.div>
          <h1 className="text-3xl font-extrabold text-brand">Planora</h1>
          <p className="text-sm text-slate-500">Plan Smarter. Learn Better. Score Higher.</p>
        </div>
        {isRegister && <input className="input" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required />}
        <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="input" type="password" placeholder="Password (min 6 characters)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        {error && <p className="rounded-lg bg-coral/10 p-2 text-sm text-coral">{error}</p>}
        <button className="btn w-full" disabled={loading}>{loading ? 'Please wait...' : isRegister ? 'Create account' : 'Login'}</button>
        <p className="cursor-pointer text-center text-sm text-brand" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? 'Already have an account? Login' : 'New here? Create an account'}
        </p>
      </motion.form>
    </div>
  );
}
