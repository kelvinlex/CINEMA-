import React, { useState } from 'react';
import { X, Film, Link as LinkIcon, Globe, Lock, Users } from 'lucide-react';
import { User } from '../types';

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onCreateRoom: (roomData: {
    title: string;
    description: string;
    category: string;
    mediaUrl: string;
    isPrivate: boolean;
    maxCapacity: number;
  }) => void;
}

export const CreateRoomModal: React.FC<CreateRoomModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onCreateRoom
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Cinema');
  const [mediaUrl, setMediaUrl] = useState('');
  const [isPrivate, setIsPrivate] = useState<boolean>(false);
  const [maxCapacity, setMaxCapacity] = useState<number>(10);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !mediaUrl.trim()) return;

    onCreateRoom({
      title: title.trim(),
      description: description.trim(),
      category,
      mediaUrl: mediaUrl.trim(),
      isPrivate,
      maxCapacity: Math.min(10, Math.max(1, maxCapacity))
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#121217] border border-red-900/50 rounded-2xl p-6 shadow-2xl text-white">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-950 via-red-800 to-red-600 flex items-center justify-center shadow-lg shadow-red-950/50">
            <Film className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Criar Sala de Exibição</h2>
            <p className="text-xs text-neutral-400">Você será o Moderador desta sala</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Public or Private Toggle */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
              Tipo de Sala (Obrigatório)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsPrivate(false)}
                className={`flex items-center justify-center space-x-2 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                  !isPrivate
                    ? 'bg-red-950/80 border-red-600 text-white shadow-md shadow-red-950/50'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                <Globe className="w-4 h-4 text-red-500" />
                <span>Pública (Visível na Home)</span>
              </button>

              <button
                type="button"
                onClick={() => setIsPrivate(true)}
                className={`flex items-center justify-center space-x-2 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                  isPrivate
                    ? 'bg-red-950/80 border-red-600 text-white shadow-md shadow-red-950/50'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                <Lock className="w-4 h-4 text-red-500" />
                <span>Privada (Apenas com Link)</span>
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">Título da Sala</label>
            <input
              type="text"
              required
              placeholder="Ex: Sala de Cinema do Carlos"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 focus:border-red-600 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          {/* Video URL */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Link do Filme ou Vídeo (YouTube ou URL Direta)
            </label>
            <div className="relative">
              <LinkIcon className="absolute left-3 top-2.5 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                required
                placeholder="https://www.youtube.com/watch?v=... ou link de site"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 focus:border-red-600 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">
              Cole o link do YouTube para extrair automaticamente a capa na tela inicial.
            </p>
          </div>

          {/* Capacity selector 1 to 10 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-red-500" />
                <span>Limite de Pessoas (1 a 10)</span>
              </label>
              <select
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(Number(e.target.value))}
                className="w-full bg-neutral-900 border border-neutral-800 focus:border-red-600 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'pessoa' : 'pessoas'} simultâneas
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 focus:border-red-600 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="Cinema">Cinema & Filmes</option>
                <option value="Ficção Científica">Ficção Científica</option>
                <option value="Ação & Aventura">Ação & Aventura</option>
                <option value="Animação">Animação</option>
                <option value="Trailers">Trailers</option>
                <option value="Documentários">Documentários</option>
                <option value="Geral">Geral</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">Descrição (Opcional)</label>
            <textarea
              rows={2}
              placeholder="Descreva a sessão de cinema para seus amigos..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 focus:border-red-600 rounded-lg px-3 py-2 text-xs text-white focus:outline-none resize-none"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-neutral-400 hover:text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold bg-gradient-to-r from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 text-white rounded-lg shadow-md shadow-red-950/60"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Criar Sala e Iniciar</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
