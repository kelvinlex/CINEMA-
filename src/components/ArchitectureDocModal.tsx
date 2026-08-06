import React, { useState } from 'react';
import { X, Code, Check, Copy, Server, Cpu, Database, Network, Layout, FileCode } from 'lucide-react';

interface ArchitectureDocModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArchitectureDocModal: React.FC<ArchitectureDocModalProps> = ({ isOpen, onClose }) => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, sectionKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionKey);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const dbSchemaSnippet = `-- SQL / Drizzle ORM Schema para Salas e Capacidade de 1 a 10 Pessoas
CREATE TABLE users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  email VARCHAR(128) UNIQUE NOT NULL,
  avatar TEXT NOT NULL,
  role VARCHAR(32) DEFAULT 'spectator' NOT NULL
);

CREATE TABLE rooms (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(128) NOT NULL,
  description TEXT,
  category VARCHAR(64) DEFAULT 'Cinema',
  media_url TEXT NOT NULL,
  media_type VARCHAR(32) DEFAULT 'youtube',
  host_id VARCHAR(64) REFERENCES users(id),
  is_private BOOLEAN DEFAULT FALSE NOT NULL,
  max_capacity INT CHECK (max_capacity >= 1 AND max_capacity <= 10) DEFAULT 10,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indice para listagem vertical de salas publicas na Tela Inicial
CREATE INDEX idx_public_rooms ON rooms (is_private, created_at DESC);`;

  const homeListSnippet = `// Tela Inicial - Listagem Vertical de Salas Publicas com Capas Dinamicas
export function PublicRoomsList({ roomsList, onJoinRoom }) {
  return (
    <div className="flex flex-col space-y-4">
      {roomsList.map((room) => {
        const isFull = room.membersCount >= room.maxCapacity;
        return (
          <div key={room.id} className="bg-[#121217] border border-red-950 rounded-2xl p-4 flex flex-col sm:flex-row gap-4">
            <div className="sm:w-56 aspect-video bg-black relative rounded-xl overflow-hidden">
              <img src={room.thumbnailUrl} alt={room.title} className="w-full h-full object-cover" />
              <span className="absolute bottom-2 right-2 text-xs bg-black/80 px-2 py-0.5 rounded text-white font-bold">
                {room.membersCount} / {room.maxCapacity} pessoas
              </span>
            </div>
            <div className="flex-1 flex flex-col justify-between py-1">
              <div>
                <h4 className="font-bold text-white text-base">{room.title}</h4>
                <p className="text-xs text-neutral-400 mt-1">{room.description}</p>
              </div>
              <button 
                onClick={() => !isFull && onJoinRoom(room.id)}
                disabled={isFull}
                className="self-end px-4 py-2 text-xs font-semibold bg-red-800 text-white rounded-xl disabled:bg-neutral-800"
              >
                {isFull ? 'Sala Lotada' : 'Entrar na Sala'}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}`;

  const syncCodeSnippet = `// Logica de Sincronizacao de Video e Pedido de Pausa via WebSockets (Server Node.js)
wss.on('connection', (ws) => {
  ws.on('message', (data) => {
    const { type, roomId, userId, payload } = JSON.parse(data.toString());
    const room = rooms.get(roomId);

    // 1. Sincronizacao em tempo real para Moderador
    if (type === 'SYNC_PLAY' || type === 'SYNC_PAUSE' || type === 'SYNC_SEEK') {
      if (room.hostId !== userId) return; // Apenas o moderador controla diretamente
      room.isPlaying = (type === 'SYNC_PLAY');
      if (typeof payload.currentTime === 'number') room.currentTime = payload.currentTime;

      broadcastToRoom(roomId, { type, roomId, payload: { isPlaying: room.isPlaying, currentTime: room.currentTime } });
    }

    // 2. Sistema de Pedido de Pausa Unanime por Espectador
    if (type === 'REQUEST_PAUSE_VOTE') {
      const activeSpectators = room.members.filter(m => m.role === 'spectator');
      const totalNeeded = Math.max(1, activeSpectators.length);

      room.consensusVote = { requesterId: userId, agreedUserIds: [userId], totalNeeded };
      broadcastToRoom(roomId, { type: 'PAUSE_VOTE_UPDATED', payload: room.consensusVote });
    }

    if (type === 'VOTE_PAUSE' && room.consensusVote) {
      if (payload.agree && !room.consensusVote.agreedUserIds.includes(userId)) {
        room.consensusVote.agreedUserIds.push(userId);
      }
      if (room.consensusVote.agreedUserIds.length >= room.consensusVote.totalNeeded) {
        room.isPlaying = false; // Consenso atingido, pausa automatica
        room.consensusVote = null;
        broadcastToRoom(roomId, { type: 'SYNC_PAUSE', payload: { isPlaying: false, currentTime: room.currentTime } });
      }
    }
  });
});`;

  const layoutCodeSnippet = `// Estrutura Visual da Sala (Player na metade superior, Chat na metade inferior)
export function WatchRoomLayout({ room, messages, currentUser }) {
  const isModerator = room.hostId === currentUser.id;

  return (
    <div className="flex flex-col h-screen bg-black text-white">
      {/* METADE SUPERIOR (50%): Player de Video Fixo e Dinamico */}
      <div className="h-[50vh] w-full bg-black relative border-b border-red-950">
        <VideoPlayer 
          room={room} 
          isModerator={isModerator} 
          onPlay={handleSyncPlay} 
          onPause={handleSyncPause} 
        />
      </div>

      {/* METADE INFERIOR (50%): Chat em Tempo Real com Mensagens e Imagens */}
      <div className="h-[50vh] w-full bg-[#0B0B0E] flex flex-col">
        <RealtimeChat 
          room={room} 
          messages={messages} 
          currentUser={currentUser} 
          onSendMessage={handleSendMessage} 
          onRequestPause={handleRequestPauseVote} 
        />
      </div>
    </div>
  );
}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-[#121217] border border-red-900/60 rounded-2xl p-6 shadow-2xl overflow-y-auto text-white">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-red-950/80">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-red-950 via-red-800 to-red-600 shadow-lg shadow-red-950/60">
            <Code className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span>Arquitetura e Código do CineParty</span>
              <span className="text-xs bg-red-950 text-red-400 border border-red-800/80 px-2.5 py-0.5 rounded-full font-semibold">
                Engenharia de Software
              </span>
            </h2>
            <p className="text-xs text-neutral-400">
              Estrutura de dados, listagem da home, sincronização e layout do player/chat.
            </p>
          </div>
        </div>

        {/* 1. DB Schema */}
        <div className="space-y-2 mb-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-red-400 flex items-center gap-2">
              <Database className="w-4 h-4" />
              <span>1. Estrutura de Banco de Dados (Salas Públicas e Limite de 1-10 Pessoas)</span>
            </h3>
            <button
              onClick={() => copyToClipboard(dbSchemaSnippet, 'db')}
              className="flex items-center space-x-1 text-[11px] bg-neutral-900 hover:bg-neutral-800 text-neutral-300 px-2.5 py-1 rounded-lg border border-neutral-800 transition-colors"
            >
              {copiedSection === 'db' ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedSection === 'db' ? 'Copiado!' : 'Copiar SQL'}</span>
            </button>
          </div>

          <pre className="bg-black/90 border border-red-950 rounded-xl p-3.5 text-[11px] font-mono text-neutral-300 overflow-x-auto">
            {dbSchemaSnippet}
          </pre>
        </div>

        {/* 2. Home Screen Listing */}
        <div className="space-y-2 mb-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-red-400 flex items-center gap-2">
              <Layout className="w-4 h-4" />
              <span>2. Código Front-End da Tela Inicial (Lista Vertical e Capa Dinâmica)</span>
            </h3>
            <button
              onClick={() => copyToClipboard(homeListSnippet, 'home')}
              className="flex items-center space-x-1 text-[11px] bg-neutral-900 hover:bg-neutral-800 text-neutral-300 px-2.5 py-1 rounded-lg border border-neutral-800 transition-colors"
            >
              {copiedSection === 'home' ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedSection === 'home' ? 'Copiado!' : 'Copiar Código'}</span>
            </button>
          </div>

          <pre className="bg-black/90 border border-red-950 rounded-xl p-3.5 text-[11px] font-mono text-neutral-300 overflow-x-auto">
            {homeListSnippet}
          </pre>
        </div>

        {/* 3. WebSocket Sync Code Snippet */}
        <div className="space-y-2 mb-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-red-400 flex items-center gap-2">
              <Network className="w-4 h-4" />
              <span>3. Código da Lógica de Sincronização e Pedido de Pausa</span>
            </h3>
            <button
              onClick={() => copyToClipboard(syncCodeSnippet, 'sync')}
              className="flex items-center space-x-1 text-[11px] bg-neutral-900 hover:bg-neutral-800 text-neutral-300 px-2.5 py-1 rounded-lg border border-neutral-800 transition-colors"
            >
              {copiedSection === 'sync' ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedSection === 'sync' ? 'Copiado!' : 'Copiar Código'}</span>
            </button>
          </div>

          <pre className="bg-black/90 border border-red-950 rounded-xl p-3.5 text-[11px] font-mono text-red-300 overflow-x-auto">
            {syncCodeSnippet}
          </pre>
        </div>

        {/* 4. Layout Code Snippet */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-red-400 flex items-center gap-2">
              <FileCode className="w-4 h-4" />
              <span>4. Código da Estrutura Visual da Sala (Player em Cima e Chat Embaixo)</span>
            </h3>
            <button
              onClick={() => copyToClipboard(layoutCodeSnippet, 'layout')}
              className="flex items-center space-x-1 text-[11px] bg-neutral-900 hover:bg-neutral-800 text-neutral-300 px-2.5 py-1 rounded-lg border border-neutral-800 transition-colors"
            >
              {copiedSection === 'layout' ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedSection === 'layout' ? 'Copiado!' : 'Copiar Código'}</span>
            </button>
          </div>

          <pre className="bg-black/90 border border-red-950 rounded-xl p-3.5 text-[11px] font-mono text-neutral-300 overflow-x-auto">
            {layoutCodeSnippet}
          </pre>
        </div>

      </div>
    </div>
  );
};
