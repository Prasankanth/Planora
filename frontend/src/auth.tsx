import { createContext, useContext, useState, ReactNode } from 'react';
import { api } from './api';

interface AuthCtx {
  name: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}
const Ctx = createContext<AuthCtx>(null!);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState<string | null>(localStorage.getItem('name'));

  const save = (d: { token: string; name: string }) => {
    localStorage.setItem('token', d.token);
    localStorage.setItem('name', d.name);
    setName(d.name);
  };
  const login = async (email: string, password: string) => save((await api.post('/auth/login', { email, password })).data);
  const register = async (n: string, email: string, password: string) =>
    save((await api.post('/auth/register', { name: n, email, password })).data);
  const logout = () => { localStorage.clear(); setName(null); };

  return <Ctx.Provider value={{ name, login, register, logout }}>{children}</Ctx.Provider>;
}
