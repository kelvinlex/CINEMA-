import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, RotateCw, Volume2, VolumeX, Shield, Edit3, Link as LinkIcon, Lock, Users, Sparkles } from 'lucide-react';
import { FloatingReaction, WatchRoom, MediaType } from '../types';

interface VideoPlayerProps {
  room: WatchRoom;
  isModerator: boolean;
  onPlay: (currentTime: number) => void;
  onPause: (currentTime: number) => void;
  onSeek: (currentTime: number) => void;
  onChangeMedia: (mediaUrl: string, mediaType: MediaType) => void;
  onRequestPauseVote?: () => void;
  floatingReactions?: FloatingReaction[];
  onSendFloatingReaction?: (emoji: string) => void;
  onOpenPlaylist?: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  room,
  isModerator,
  onPlay,
  onPause,
  onSeek,
  onChangeMedia,
  onRequestPauseVote,
  floatingReactions = [],
  onSendFloatingReaction,
  onOpenPlaylist
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showEditMedia, setShowEditMedia] = useState(false);
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [duration, setDuration] = useState(0);
  const [localTime, setLocalTime] = useState(0);

  // Helper to extract YouTube ID
  const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  const youtubeId = getYouTubeId(room.mediaUrl);
  const isYouTube = room.mediaType === 'youtube' || !!youtubeId;

  // HTML5 Video synchronization effect
  useEffect(() => {
    if (isYouTube || !videoRef.current) return;

    const video = videoRef.current;

    // Check time drift and correct if needed (> 1.5 seconds out of sync)
    if (Math.abs(video.currentTime - room.currentTime) > 1.5) {
      video.currentTime = room.currentTime;
    }

    if (room.isPlaying && video.paused) {
      video.play().catch(err => console.log('Autoplay error:', err));
    } else if (!room.isPlaying && !video.paused) {
      video.pause();
    }
  }, [room.isPlaying, room.currentTime, room.mediaUrl, isYouTube]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setLocalTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration || 0);
    }
  };

  const handleSliderSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setLocalTime(newTime);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
    }
    if (isModerator) {
      onSeek(newTime);
    }
  };

  const togglePlayPause = () => {
    if (!isModerator) return;
    const current = videoRef.current ? videoRef.current.currentTime : room.currentTime;
    if (room.isPlaying) {
      onPause(current);
    } else {
      onPlay(current);
    }
  };

  const handleSkip = (seconds: number) => {
    if (!isModerator) return;
    const current = videoRef.current ? videoRef.current.currentTime : room.currentTime;
    const target = Math.max(0, current + seconds);
    if (videoRef.current) videoRef.current.currentTime = target;
    onSeek(target);
  };

  const handleMediaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMediaUrl.trim()) return;

    let mediaType: MediaType = 'direct';
    if (newMediaUrl.includes('youtube.com') || newMediaUrl.includes('youtu.be')) {
      mediaType = 'youtube';
    } else if (newMediaUrl.includes('<iframe') || newMediaUrl.includes('embed')) {
      mediaType = 'embed';
    }

    onChangeMedia(newMediaUrl, mediaType);
    setShowEditMedia(false);
    setNewMediaUrl('');
  };

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return '00:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative w-full bg-black flex flex-col border-b border-red-950/60 shadow-2xl overflow-hidden group">
      
      {/* Top Half Video Screen Frame */}
      <div className="relative w-full aspect-video md:max-h-[50vh] bg-black flex items-center justify-center overflow-hidden">
        
        {isYouTube && youtubeId ? (
          <iframe
            ref={iframeRef}
            src={`https://www.youtube.com/embed/${youtubeId}?autoplay=${room.isPlaying ? 1 : 0}&enablejsapi=1&controls=${isModerator ? 1 : 0}&modestbranding=1&rel=0`}
            title={room.title}
            className="w-full h-full border-0 pointer-events-auto"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            ref={videoRef}
            src={room.mediaUrl}
            className="w-full h-full object-contain"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleTimeUpdate}
            muted={isMuted}
            playsInline
          />
        )}

        {/* Animated Floating Reactions Layer */}
        <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
          {floatingReactions.map((react) => (
            <div
              key={react.id}
              className="absolute bottom-6 animate-float-reaction flex flex-col items-center"
              style={{ left: `${react.xOffset}%` }}
            >
              <span className="text-3xl sm:text-4xl filter drop-shadow-xl transform hover:scale-125 transition-transform">
                {react.emoji}
              </span>
              <span className="text-[10px] font-bold text-white bg-black/80 px-2 py-0.5 rounded-full border border-purple-500/40 backdrop-blur-md shadow-md whitespace-nowrap">
                {react.senderName}
              </span>
            </div>
          ))}
        </div>

        {/* Status Banner / Overlay when Paused */}
        {!room.isPlaying && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-center p-4 z-10 transition-all">
            <div className="w-14 h-14 rounded-full bg-red-950/80 border border-red-600/60 flex items-center justify-center mb-2 shadow-xl shadow-red-950/80 animate-pulse">
              <Pause className="w-7 h-7 text-red-100" />
            </div>
            <h3 className="text-sm font-bold text-white tracking-wide">Vídeo Pausado</h3>
            <p className="text-xs text-neutral-300 mt-1">
              {isModerator
                ? 'Você é o Moderador. Clique em Play para dar continuidade.'
                : 'Aguardando o Moderador reproduzir ou consenso dos espectadores.'}
            </p>
          </div>
        )}

        {/* Top Floating Badge Bar */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none">
          <div className="flex items-center space-x-2 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-red-950/50 text-xs text-white">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span className="font-semibold text-red-400">
              {isModerator ? '👑 Modo Anfitrião (Controle Total)' : '🍿 Modo Espectador Sincronizado'}
            </span>
          </div>

          {isModerator && (
            <button
              onClick={() => setShowEditMedia(!showEditMedia)}
              className="pointer-events-auto flex items-center space-x-1 bg-red-950/90 hover:bg-red-900 border border-red-800 text-xs text-white px-2.5 py-1 rounded-full shadow-lg transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5 text-red-400" />
              <span className="hidden sm:inline">Trocar Vídeo</span>
            </button>
          )}
        </div>

        {/* Change Video URL Overlay Modal */}
        {showEditMedia && isModerator && (
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md z-30 flex items-center justify-center p-4">
            <form onSubmit={handleMediaSubmit} className="w-full max-w-md bg-[#121217] border border-red-900/60 rounded-xl p-4 shadow-2xl">
              <h4 className="text-xs font-bold text-red-400 mb-2 flex items-center gap-1.5">
                <LinkIcon className="w-4 h-4" />
                <span>Alterar Mídia da Sala</span>
              </h4>
              <input
                type="text"
                placeholder="Cole o link do YouTube ou URL do vídeo MP4"
                value={newMediaUrl}
                onChange={(e) => setNewMediaUrl(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 focus:border-red-600 rounded-lg px-3 py-2 text-xs text-white focus:outline-none mb-3"
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowEditMedia(false)}
                  className="px-3 py-1.5 text-xs text-neutral-400 hover:text-white bg-neutral-900 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-red-700 hover:bg-red-600 rounded-lg shadow-md"
                >
                  Atualizar Mídia
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Control Bar (Only active for Moderator, read-only status for Spectators) */}
      <div className="bg-[#0B0B0E] px-4 py-2.5 border-t border-neutral-900 flex flex-col space-y-2">
        {/* Scrub Bar */}
        <div className="flex items-center space-x-3 text-xs text-neutral-400">
          <span className="font-mono text-[11px] min-w-[36px]">{formatTime(localTime || room.currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={localTime || room.currentTime}
            onChange={handleSliderSeek}
            disabled={!isModerator}
            className="w-full h-1.5 bg-neutral-800 accent-red-600 rounded-lg cursor-pointer disabled:cursor-not-allowed"
          />
          <span className="font-mono text-[11px] min-w-[36px]">{formatTime(duration)}</span>
        </div>

        {/* Buttons Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {/* Play/Pause Button */}
            {isModerator ? (
              <button
                onClick={togglePlayPause}
                className="w-9 h-9 rounded-lg bg-gradient-to-tr from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 text-white flex items-center justify-center shadow-md shadow-red-950/60 transition-transform active:scale-95"
              >
                {room.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
            ) : (
              <div className="flex items-center space-x-2 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-lg text-xs text-neutral-400">
                <Lock className="w-3.5 h-3.5 text-red-500" />
                <span>Controle do Moderador</span>
              </div>
            )}

            {/* Skip Buttons (Moderator Only) */}
            {isModerator && (
              <>
                <button
                  onClick={() => handleSkip(-10)}
                  className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-900 rounded-lg transition-colors"
                  title="Voltar 10s"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleSkip(10)}
                  className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-900 rounded-lg transition-colors"
                  title="Avançar 10s"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
              </>
            )}

            {/* Volume Mute */}
            <button
              onClick={() => {
                setIsMuted(!isMuted);
                if (videoRef.current) videoRef.current.muted = !isMuted;
              }}
              className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-900 rounded-lg transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {/* Request Pause Button for Spectators */}
          {!isModerator && onRequestPauseVote && (
            <button
              onClick={onRequestPauseVote}
              className="flex items-center space-x-1.5 text-xs font-semibold bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-800/60 px-3 py-1.5 rounded-lg transition-all shadow-sm active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 text-red-400" />
              <span>Pedir para Pausar 🍿</span>
            </button>
          )}

          {/* Member Count */}
          <div className="flex items-center space-x-1.5 text-xs text-neutral-400">
            <Users className="w-4 h-4 text-red-500" />
            <span className="font-semibold text-white">{room.members.length}</span>
            <span className="hidden sm:inline">online</span>
          </div>
        </div>

        {/* Quick Live Floating Emoji Reactions Bar */}
        {onSendFloatingReaction && (
          <div className="pt-1.5 flex items-center justify-between border-t border-neutral-900/80">
            <span className="text-[11px] font-medium text-neutral-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-purple-400" />
              <span>Reagir na tela:</span>
            </span>
            <div className="flex items-center space-x-1 overflow-x-auto py-0.5">
              {['🍿', '🔥', '❤️', '😱', '😂', '👏', '🎉', '🤯', '💯'].map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => onSendFloatingReaction(emoji)}
                  className="w-8 h-8 rounded-full bg-neutral-900/80 hover:bg-purple-950/80 border border-neutral-800 hover:border-purple-500/60 text-lg flex items-center justify-center transition-all hover:scale-125 active:scale-90 shadow-sm"
                  title={`Reagir com ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
