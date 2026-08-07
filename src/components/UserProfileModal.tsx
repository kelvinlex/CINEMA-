import React, { useState } from 'react';
import { Palette, X, Camera, Save, User as UserIcon, Check, ChevronLeft, ShieldCheck, Sparkles, Copy, KeyRound, Award, Upload } from 'lucide-react';
import { User } from '../types';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSaveProfile: (updatedUser: User) => void;
  currentTheme?: string;
  onChangeTheme?: (theme: string) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onSaveProfile
}) => {
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user.avatar);
  const [copiedCode, setCopiedCode] = useState(false);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setSelectedAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...user,
      name,
      bio,
      avatar: selectedAvatar
    });
    onClose();
  };

  const handleCopyCode = () => {
    const code = user.userCode || '7492015';
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0B0E] flex flex-col text-white animate-fade-in overflow-y-auto pb-24">
      
      {/* Fullscreen Header Bar */}
      <header className="sticky top-0 z-20 bg-[#121217]/95 backdrop-blur-md border-b border-red-950/60 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-2xl">
        <div className="flex items-center space-x-3">
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors border border-neutral-800 flex items-center gap-1.5 text-xs font-semibold"
          >
            <ChevronLeft className="w-4 h-4 text-red-500" />
            <span>Voltar</span>
          </button>

          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-950 via-red-800 to-red-600 flex items-center justify-center shadow-lg shadow-red-950/80 border border-red-700/50">
              <UserIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black text-white tracking-tight">Meu Perfil de Cinéfilo</h1>
              <p className="text-xs text-neutral-400">Configure suas informações públicas e foto</p>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors border border-neutral-800"
          title="Fechar Perfil"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      {/* Main Fullscreen Form Content */}
      <div className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 space-y-6">
        
        {/* Top Hero Banner & Avatar Card */}
        <div className="bg-gradient-to-br from-[#16161d] via-[#121217] to-[#0d0d12] border border-red-900/60 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 relative z-10">
            {/* Avatar with Upload Badge */}
            <div className="relative group shrink-0">
              <img
                src={selectedAvatar}
                alt="Foto de Perfil"
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-red-600 shadow-xl shadow-red-950/80 transition-transform group-hover:scale-102"
              />
              <label className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-3xl opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity backdrop-blur-xs">
                <Camera className="w-8 h-8 text-white" />
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>

            {/* Profile Meta info */}
            <div className="flex-1 text-center sm:text-left space-y-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">{name || 'Cinéfilo'}</h2>
                <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-red-950/90 text-red-400 border border-red-800/60 shadow-sm flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  <span>{user.role === 'moderator' ? 'Anfitrião VIP' : 'Membro CineParty'}</span>
                </span>
              </div>

              {/* Unique 7-Digit Code Box */}
              <div className="inline-flex items-center space-x-2 bg-neutral-900/90 border border-neutral-800 px-3.5 py-1.5 rounded-xl shadow-inner text-xs">
                <KeyRound className="w-3.5 h-3.5 text-red-500" />
                <span className="text-neutral-400">Código de Amigo:</span>
                <span className="font-mono text-red-400 font-extrabold text-sm">{user.userCode || '7492015'}</span>
                <button
                  onClick={handleCopyCode}
                  className="p-1 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors"
                  title="Copiar Código"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="pt-1">
                <label className="inline-flex items-center space-x-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-red-400 hover:text-red-300 font-extrabold text-xs rounded-xl border border-neutral-800 hover:border-red-900/60 cursor-pointer transition-all shadow-sm active:scale-95">
                  <Upload className="w-4 h-4 text-red-500" />
                  <span>Alterar Foto de Perfil</span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSave} className="space-y-6">
          
          {/* User Fields Card */}
          <div className="bg-[#121217] border border-neutral-800/90 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
            <h3 className="text-xs sm:text-sm font-extrabold text-white uppercase tracking-wider pb-2 border-b border-neutral-800/80">
              Informações da Conta
            </h3>

            {/* Name input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold text-neutral-300">
                Nome de Exibição
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome no CineParty..."
                className="w-full bg-neutral-900/90 border border-neutral-800 focus:border-red-600 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none shadow-inner"
              />
            </div>

            {/* Bio textarea */}
            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold text-neutral-300">
                Biografia / Status do Perfil
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Ex: Amante de filmes de terror, ficção científica e clássicos do cinema..."
                className="w-full bg-neutral-900/90 border border-neutral-800 focus:border-red-600 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none resize-none shadow-inner"
              />
            </div>
          </div>

          {/* Color Palettes Selection Card */}
          {onChangeTheme && (
            <div className="bg-[#121217] border border-neutral-800/90 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-neutral-800/80 pb-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                  <Palette className="w-4 h-4 text-purple-400" />
                  <span>Paleta de Cores do App</span>
                </h3>
                <span className="text-[11px] text-neutral-400">Personalize o visual do MovieMates</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'cyber-purple', name: '💜 Cyber Neon', desc: 'Roxo Pipoca & Ciano Elétrico', color: 'from-purple-600 to-cyan-500' },
                  { id: 'crimson-red', name: '🔴 Crimson Cinema', desc: 'Vermelho Velvet & Ouro', color: 'from-red-600 to-amber-500' },
                  { id: 'electric-cyan', name: '🌐 Electric Sci-Fi', desc: 'Ciano Futurista & Azul Indigo', color: 'from-cyan-500 to-indigo-600' },
                  { id: 'luxury-amber', name: '👑 Luxury Amber', desc: 'Amarelo Ouro & Bronze', color: 'from-amber-500 to-rose-600' },
                  { id: 'emerald-green', name: '🌿 Emerald Midnight', desc: 'Verde Esmeralda & Menta', color: 'from-emerald-500 to-teal-400' }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onChangeTheme(t.id)}
                    className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                      (currentTheme || 'cyber-purple') === t.id
                        ? 'bg-neutral-900 border-purple-500 ring-2 ring-purple-500/50 shadow-lg'
                        : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div>
                      <h4 className="text-xs font-bold text-white flex items-center gap-1.5">{t.name}</h4>
                      <p className="text-[10px] text-neutral-400 mt-0.5">{t.desc}</p>
                    </div>
                    <div className={`w-6 h-6 rounded-full bg-gradient-to-tr ${t.color} shadow-md shrink-0`} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Footer Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 text-xs sm:text-sm font-bold text-neutral-400 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-2xl transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center space-x-2 px-6 py-3 text-xs sm:text-sm font-black bg-gradient-to-r from-red-800 via-red-700 to-red-600 hover:from-red-700 hover:to-red-500 text-white rounded-2xl shadow-xl shadow-red-950/80 border border-red-500/50 transition-all active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Alterações</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
