import React, { useState } from 'react';
import { Palette, X, Camera, Save, User as UserIcon, Check, ChevronLeft, ShieldCheck, Copy, KeyRound, Award, Upload, Globe } from 'lucide-react';
import { User } from '../types';
import { Language, translations } from '../i18n';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSaveProfile: (updatedUser: User) => void;
  currentTheme?: string;
  onChangeTheme?: (theme: string) => void;
  currentLanguage?: Language;
  onChangeLanguage?: (lang: Language) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onSaveProfile,
  currentTheme = 'cyber-purple',
  onChangeTheme,
  currentLanguage = 'pt',
  onChangeLanguage
}) => {
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user.avatar);
  const [copiedCode, setCopiedCode] = useState(false);

  if (!isOpen) return null;

  const t = translations[currentLanguage || 'pt'];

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
      <header className="sticky top-0 z-20 bg-[#121217] border-b border-neutral-800 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xl">
        <div className="flex items-center space-x-3">
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors border border-neutral-800 flex items-center gap-1.5 text-xs font-semibold"
          >
            <ChevronLeft className="w-4 h-4 text-purple-400" />
            <span>Voltar</span>
          </button>

          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center">
              <UserIcon className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black text-white tracking-tight">{t.profileTitle}</h1>
              <p className="text-xs text-neutral-400">{t.profileSubtitle}</p>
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

      {/* Main Content */}
      <div className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 space-y-6">
        
        {/* Top Hero Card */}
        <div className="bg-[#121217] border border-neutral-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 relative z-10">
            {/* Avatar */}
            <div className="relative group shrink-0">
              <img
                src={selectedAvatar}
                alt="Foto de Perfil"
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-2 border-purple-500 shadow-xl transition-transform group-hover:scale-102"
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
                <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-purple-950 text-purple-300 border border-purple-800 shadow-sm flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  <span>{user.role === 'moderator' ? t.vipHost : t.memberRole}</span>
                </span>
              </div>

              {/* Unique Code Box */}
              <div className="inline-flex items-center space-x-2 bg-neutral-900 border border-neutral-800 px-3.5 py-1.5 rounded-xl text-xs">
                <KeyRound className="w-3.5 h-3.5 text-purple-400" />
                <span className="text-neutral-400">{t.friendCode}</span>
                <span className="font-mono text-purple-300 font-extrabold text-sm">{user.userCode || '7492015'}</span>
                <button
                  onClick={handleCopyCode}
                  className="p-1 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors"
                  title="Copiar Código"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="pt-1">
                <label className="inline-flex items-center space-x-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-purple-300 font-extrabold text-xs rounded-xl border border-neutral-800 cursor-pointer transition-all shadow-sm active:scale-95">
                  <Upload className="w-4 h-4 text-purple-400" />
                  <span>{t.changePhoto}</span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSave} className="space-y-6">
          
          {/* User Fields Card */}
          <div className="bg-[#121217] border border-neutral-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
            <h3 className="text-xs sm:text-sm font-extrabold text-white uppercase tracking-wider pb-2 border-b border-neutral-800">
              {t.accountInfo}
            </h3>

            {/* Name input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold text-neutral-300">
                {t.displayName}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome..."
                className="w-full bg-neutral-900 border border-neutral-800 focus:border-purple-500 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none shadow-inner"
              />
            </div>

            {/* Bio textarea */}
            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold text-neutral-300">
                {t.bioLabel}
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Sua bio..."
                className="w-full bg-neutral-900 border border-neutral-800 focus:border-purple-500 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none resize-none shadow-inner"
              />
            </div>
          </div>

          {/* 3 Languages Selection Card */}
          {onChangeLanguage && (
            <div className="bg-[#121217] border border-neutral-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                  <Globe className="w-4 h-4 text-purple-400" />
                  <span>{t.languageSection}</span>
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'pt', name: '🇧🇷 Português', flag: 'BR' },
                  { id: 'en', name: '🇺🇸 English', flag: 'EN' },
                  { id: 'es', name: '🇪🇸 Español', flag: 'ES' }
                ].map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => onChangeLanguage(l.id as Language)}
                    className={`py-3 px-3 rounded-2xl border text-center transition-all ${
                      currentLanguage === l.id
                        ? 'bg-purple-950/80 border-purple-500 text-white font-bold shadow-md'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-extrabold block">{l.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color Palettes Selection Card */}
          {onChangeTheme && (
            <div className="bg-[#121217] border border-neutral-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                  <Palette className="w-4 h-4 text-purple-400" />
                  <span>{t.colorPaletteSection}</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'cyber-purple', name: '💜 Cyber Neon', desc: 'Roxo & Ciano', color: 'from-purple-600 to-cyan-500' },
                  { id: 'crimson-red', name: '🔴 Crimson Cinema', desc: 'Vermelho & Ouro', color: 'from-red-600 to-amber-500' },
                  { id: 'electric-cyan', name: '🌐 Electric Sci-Fi', desc: 'Ciano & Azul', color: 'from-cyan-500 to-indigo-600' },
                  { id: 'luxury-amber', name: '👑 Luxury Amber', desc: 'Amarelo Ouro & Bronze', color: 'from-amber-500 to-rose-600' },
                  { id: 'emerald-green', name: '🌿 Emerald Midnight', desc: 'Verde Esmeralda', color: 'from-emerald-500 to-teal-400' }
                ].map((tc) => (
                  <button
                    key={tc.id}
                    type="button"
                    onClick={() => onChangeTheme(tc.id)}
                    className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                      currentTheme === tc.id
                        ? 'bg-neutral-900 border-purple-500 ring-1 ring-purple-500 shadow-lg'
                        : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div>
                      <h4 className="text-xs font-bold text-white flex items-center gap-1.5">{tc.name}</h4>
                      <p className="text-[10px] text-neutral-400 mt-0.5">{tc.desc}</p>
                    </div>
                    <div className={`w-6 h-6 rounded-full bg-gradient-to-tr ${tc.color} shadow-md shrink-0`} />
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
              {t.cancel}
            </button>
            <button
              type="submit"
              className="flex items-center space-x-2 px-6 py-3 text-xs sm:text-sm font-black bg-purple-600 hover:bg-purple-500 text-white rounded-2xl shadow-xl transition-all active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>{t.saveChanges}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
