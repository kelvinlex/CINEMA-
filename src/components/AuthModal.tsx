import React, { useState } from 'react';
import { X, Film, Mail, Lock, User as UserIcon, Sparkles, CheckCircle2 } from 'lucide-react';
import { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
}

const DEMO_USERS: User[] = [
  {
    id: 'user-host-1',
    userCode: '7492015',
    name: 'Carlos Anfitrião',
    email: 'carlos@cineparty.com',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80',
    bio: 'Cinéfilo apaixonado por ficção científica e diretores clássicos.',
    role: 'moderator'
  },
  {
    id: 'user-spectator-2',
    userCode: '9182374',
    name: 'Mariana Espectadora',
    email: 'mariana@cineparty.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80',
    bio: 'Amante de filmes de animação e pipoca amanteigada!',
    role: 'spectator'
  },
  {
    id: 'user-spectator-3',
    userCode: '3829104',
    name: 'Lucas Espectador',
    email: 'lucas@cineparty.com',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&q=80',
    bio: 'Crítico amador de cinema e mestre nas maratonas de fim de semana.',
    role: 'spectator'
  }
];

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: `user-${Date.now()}`,
      userCode: Math.floor(1000000 + Math.random() * 9000000).toString(),
      name: name || (isRegister ? 'Novo Cinéfilo' : 'Cinéfilo Vip'),
      email: email || 'usuario@cineparty.com',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
      bio: 'Adora assistir filmes em grupo!',
      role: 'spectator'
    };
    onLogin(newUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-[#121217] border border-red-900/50 rounded-2xl p-6 shadow-2xl text-white">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-red-950 via-red-800 to-red-600 mb-3 shadow-lg shadow-red-950/50">
            <Film className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-xl font-bold text-white">
            {isRegister ? 'Criar Conta no CineParty' : 'Entrar no CineParty'}
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            {isRegister
              ? 'Junte-se à comunidade para assistir filmes com amigos'
              : 'Acesse suas salas e divirta-se em grupo'}
          </p>
        </div>

        {/* Quick Demo Login Option */}
        <div className="mb-6 bg-red-950/30 border border-red-900/40 rounded-xl p-3">
          <p className="text-xs font-semibold text-red-400 mb-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Acesso Rápido para Teste (1-Click):</span>
          </p>
          <div className="space-y-1.5">
            {DEMO_USERS.map((demo) => (
              <button
                key={demo.id}
                onClick={() => {
                  onLogin(demo);
                  onClose();
                }}
                className="w-full text-left flex items-center justify-between p-2 rounded-lg bg-neutral-900/80 hover:bg-red-900/30 border border-neutral-800 hover:border-red-800/50 transition-all text-xs group"
              >
                <div className="flex items-center space-x-2.5">
                  <img src={demo.avatar} alt={demo.name} className="w-7 h-7 rounded-full object-cover" />
                  <div>
                    <p className="font-medium text-neutral-200 group-hover:text-white">{demo.name}</p>
                    <p className="text-[10px] text-neutral-400">{demo.role === 'moderator' ? '👑 Anfitrião Moderador' : '🍿 Espectador VIP'}</p>
                  </div>
                </div>
                <CheckCircle2 className="w-4 h-4 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-neutral-800"></div>
          <span className="flex-shrink mx-3 text-[10px] uppercase tracking-wider text-neutral-500">ou com email</span>
          <div className="flex-grow border-t border-neutral-800"></div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3 mt-2">
          {isRegister && (
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Nome de Usuário</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-2.5 w-4 h-4 text-neutral-500" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: PedroCine"
                  className="w-full bg-neutral-900 border border-neutral-800 focus:border-red-600 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 w-4 h-4 text-neutral-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu.email@exemplo.com"
                className="w-full bg-neutral-900 border border-neutral-800 focus:border-red-600 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 w-4 h-4 text-neutral-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-neutral-900 border border-neutral-800 focus:border-red-600 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 bg-gradient-to-r from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 text-white font-semibold py-2.5 rounded-lg text-xs shadow-lg shadow-red-950/60 transition-all hover:scale-[1.01]"
          >
            {isRegister ? 'Criar Minha Conta' : 'Entrar na Plataforma'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-xs text-neutral-400 hover:text-red-400 underline transition-colors"
          >
            {isRegister ? 'Já possui conta? Faça login' : 'Ainda não tem conta? Cadastre-se'}
          </button>
        </div>

      </div>
    </div>
  );
};
