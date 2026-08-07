import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { AuthModal } from './components/AuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { CreateRoomModal } from './components/CreateRoomModal';
import { VideoPlayer } from './components/VideoPlayer';
import { RealtimeChat } from './components/RealtimeChat';
import { FriendsModal } from './components/FriendsModal';
import { FullDirectChatModal } from './components/FullDirectChatModal';
import { PrivateJoinRequestModal } from './components/PrivateJoinRequestModal';
import { BottomHotbar } from './components/BottomHotbar';
import { CineAIAssistantModal } from './components/CineAIAssistantModal';
import { CineQuizOnboardingModal } from './components/CineQuizOnboardingModal';
import { CineCutsceneIntro } from './components/CineCutsceneIntro';
import { Language, translations } from './i18n';
import { User, WatchRoom, ChatMessage, WSMessage, MediaType, Friend, DirectMessage, FloatingReaction, FriendRequest } from './types';
import { Film, Play, Users, PlusCircle, Lock, ShieldAlert, CheckCircle2, Tv, Flame, MessageSquare, Popcorn } from 'lucide-react';
import { getServerBaseUrl, getWsUrl } from './config';

export default function App() {
  // Navigation & Active Tab
  const [activeTab, setActiveTab] = useState<'home' | 'rooms' | 'friends' | 'profile'>('home');
  
  // App Language (pt, en, es)
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return (localStorage.getItem('moviemates_lang') as Language) || 'pt';
    } catch (e) {
      return 'pt';
    }
  });
  
  // Cutscene Intro state (Shows before quiz)
  const [showCutscene, setShowCutscene] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cineparty_quiz_done') !== 'true';
    } catch (e) {
      return true;
    }
  });

  // Active Color Theme (5 palettes: cyber-purple, crimson-red, electric-cyan, luxury-amber, emerald-green)
  const [theme, setTheme] = useState<string>(() => {
    try {
      return localStorage.getItem('moviemates_theme') || 'cyber-purple';
    } catch (e) {
      return 'cyber-purple';
    }
  });

  useEffect(() => {
    try {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('moviemates_theme', theme);
    } catch (e) {}
  }, [theme]);

  // Onboarding Quiz state (Triggers after cutscene)
  const [hasCompletedQuiz, setHasCompletedQuiz] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cineparty_quiz_done') === 'true';
    } catch (e) {
      return false;
    }
  });

  // Current Authenticated User (Saved from quiz or loaded)
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('cineparty_user');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      id: 'user-host-1',
      userCode: '7492015',
      name: 'Carlos Anfitrião',
      email: 'carlos@cineparty.com',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80',
      bio: 'Cinéfilo apaixonado por ficção científica e diretores clássicos.',
      role: 'moderator'
    };
  });

  // Navigation & Modals State
  const [activeRoomId, setActiveRoomId] = useState<string | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('room') || null;
    } catch (e) {
      return null;
    }
  });
  const [roomsList, setRoomsList] = useState<WatchRoom[]>([
    {
      id: 'cinedark-vip-1',
      title: 'MovieMates VIP - Sala Pública',
      description: 'Sala pública de teste para assistir filmes e conversar em tempo real.',
      hostId: 'user-host-1',
      hostName: 'Carlos Anfitrião',
      category: 'Cinema',
      mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      mediaType: 'direct',
      isPlaying: false,
      currentTime: 0,
      isChatLocked: false,
      mutedUserIds: [],
      members: [],
      createdAt: Date.now(),
      isPrivate: false,
      maxCapacity: 10
    }
  ]);

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);
  const [fullChatFriend, setFullChatFriend] = useState<Friend | null>(null);
  const [isFullChatOpen, setIsFullChatOpen] = useState(false);
  const [isCineAIOpen, setIsCineAIOpen] = useState(false);
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);

  // Friends & Direct Messaging State
  const [friends, setFriends] = useState<Friend[]>([
    {
      id: 'user-ana-2',
      userCode: '9182374',
      name: 'Ana Oliveira',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      isOnline: true,
      addedAt: Date.now()
    }
  ]);
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);

  const handleAcceptFriendRequest = (req: FriendRequest) => {
    const newFriend: Friend = {
      id: req.senderId,
      userCode: req.senderCode,
      name: req.senderName,
      avatar: req.senderAvatar,
      isOnline: true,
      addedAt: Date.now()
    };
    setFriends((prev) => [newFriend, ...prev.filter(f => f.id !== newFriend.id)]);
    setFriendRequests((prev) => prev.filter(r => r.id !== req.id));
  };

  const handleDeclineFriendRequest = (requestId: string) => {
    setFriendRequests((prev) => prev.filter(r => r.id !== requestId));
  };

  const handleSendFriendRequest = (targetUserCodeOrId: string) => {
    if (!currentUser) return;
    const req: FriendRequest = {
      id: `freq-${Date.now()}`,
      senderId: currentUser.id,
      senderCode: currentUser.userCode || '7492015',
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      timestamp: Date.now()
    };

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'SEND_FRIEND_REQUEST',
          payload: { targetUserCodeOrId, request: req }
        })
      );
    }
  };

  // Private Room Join Requests State
  const [privateJoinRequest, setPrivateJoinRequest] = useState<{
    requesterUser: any;
    roomId: string;
    roomTitle: string;
  } | null>(null);
  const [pendingJoinToast, setPendingJoinToast] = useState<string | null>(null);
  const [roomInviteToast, setRoomInviteToast] = useState<{
    senderName: string;
    roomId: string;
    roomTitle: string;
  } | null>(null);
  const [friendRequestPopUp, setFriendRequestPopUp] = useState<FriendRequest | null>(null);

  // Active Watch Room State
  const [currentRoom, setCurrentRoom] = useState<WatchRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Persistent WebSocket Reference
  const wsRef = useRef<WebSocket | null>(null);

  // Register current user on backend for real-time code search
  useEffect(() => {
    if (currentUser) {
      fetch(`${getServerBaseUrl()}/api/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: currentUser })
      }).catch(() => {});
    }
  }, [currentUser]);

  // Fetch Available Rooms from Backend API
  const fetchRooms = async () => {
    try {
      const res = await fetch(`${getServerBaseUrl()}/api/rooms`);
      if (res.ok) {
        const data = await res.json();
        setRoomsList(data);
      }
    } catch (err) {
      console.error('Error fetching rooms:', err);
    }
  };

  const fetchRoomDetails = async (roomId: string) => {
    try {
      const res = await fetch(`${getServerBaseUrl()}/api/rooms/${roomId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.room) setCurrentRoom(data.room);
        if (data.messages) setMessages(data.messages);
      }
    } catch (err) {
      console.warn('Could not fetch room details via HTTP:', err);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // Persistent WebSocket Connection
  useEffect(() => {
    if (!currentUser) return;

    let isDisposed = false;
    let reconnectTimer: NodeJS.Timeout | null = null;

    const connect = () => {
      if (isDisposed) return;

      const wsUrl = getWsUrl();
      const socket = new WebSocket(wsUrl);
      wsRef.current = socket;

      socket.onopen = () => {
        if (isDisposed) {
          socket.close();
          return;
        }
        console.log('⚡ Connected to CineParty Global WebSocket');
        if (activeRoomId) {
          socket.send(
            JSON.stringify({
              type: 'JOIN_ROOM',
              roomId: activeRoomId,
              payload: { user: currentUser }
            })
          );
        }
      };

      socket.onmessage = (event) => {
        try {
          const msg: WSMessage = JSON.parse(event.data);
          const { type, payload } = msg;

          if (type === 'INIT_STATE') {
            setCurrentRoom(payload.room);
            setMessages(payload.messages || []);
          } else if (type === 'USER_JOINED' || type === 'USER_LEFT') {
            if (payload.members) {
              setCurrentRoom((prev) => (prev ? { ...prev, members: payload.members } : null));
            }
          } else if (type === 'ROOM_UPDATED') {
            if (payload.room) {
              setCurrentRoom(payload.room);
            }
          } else if (type === 'SYNC_PLAY' || type === 'SYNC_PAUSE' || type === 'SYNC_SEEK' || type === 'SYNC_MEDIA') {
            setCurrentRoom((prev) => {
              if (!prev) return null;
              return {
                ...prev,
                isPlaying: typeof payload.isPlaying === 'boolean' ? payload.isPlaying : prev.isPlaying,
                currentTime: typeof payload.currentTime === 'number' ? payload.currentTime : prev.currentTime,
                mediaUrl: payload.mediaUrl || prev.mediaUrl,
                mediaType: payload.mediaType || prev.mediaType
              };
            });
          } else if (type === 'CHAT_MESSAGE') {
            setMessages((prev) => [...prev, payload]);
          } else if (type === 'CHAT_REACTION') {
            setMessages((prev) =>
              prev.map((m) => (m.id === payload.messageId ? { ...m, reactions: payload.reactions } : m))
            );
          } else if (type === 'FLOATING_REACTION') {
            const reaction: FloatingReaction = payload;
            setFloatingReactions((prev) => [...prev, reaction]);
            setTimeout(() => {
              setFloatingReactions((prev) => prev.filter((r) => r.id !== reaction.id));
            }, 2500);
          } else if (type === 'PRIVATE_JOIN_REQUEST') {
            // Host receives request to permit entry
            setPrivateJoinRequest(payload);
          } else if (type === 'JOIN_REQUEST_RESULT') {
            // Requester receives decision
            setPendingJoinToast(null);
            if (payload.approved && payload.roomId) {
              setActiveRoomId(payload.roomId);
            } else {
              alert(payload.reason || 'Sua solicitação para entrar na sala foi recusada.');
            }
          } else if (type === 'ROOMS_LIST_UPDATED') {
            if (Array.isArray(payload)) {
              setRoomsList(payload);
            }
          } else if (type === 'FRIEND_REQUEST_RECEIVED') {
            const req: FriendRequest = payload;
            setFriendRequests((prev) => [req, ...prev.filter(r => r.id !== req.id)]);
            setFriendRequestPopUp(req);
          } else if (type === 'FRIEND_REQUEST_ACCEPTED') {
            if (payload && payload.responder) {
              const acceptedUser = payload.responder;
              const newFriend: Friend = {
                id: acceptedUser.id,
                userCode: acceptedUser.userCode || '7492015',
                name: acceptedUser.name,
                avatar: acceptedUser.avatar,
                isOnline: true,
                addedAt: Date.now()
              };
              setFriends((prev) => [newFriend, ...prev.filter(f => f.id !== newFriend.id)]);
              setPendingJoinToast(`🎉 ${acceptedUser.name} aceitou sua solicitação de amizade!`);
            }
          } else if (type === 'DIRECT_MESSAGE') {
            setDirectMessages((prev) => [...prev, payload]);
            if (payload.roomInvite && payload.senderId !== currentUser?.id) {
              setRoomInviteToast({
                senderName: payload.senderName,
                roomId: payload.roomInvite.roomId,
                roomTitle: payload.roomInvite.roomTitle
              });
            }
          } else if (type === 'KICK_USER') {
            alert(payload.message || 'Você foi removido da sala.');
            setActiveRoomId(null);
            setCurrentRoom(null);
          }
        } catch (err) {
          console.error('Error parsing WS message:', err);
        }
      };

      socket.onerror = () => {
        console.warn('WebSocket connection issue. Pending reconnect...');
      };

      socket.onclose = () => {
        if (!isDisposed) {
          reconnectTimer = setTimeout(connect, 2000);
        }
      };
    };

    connect();

    return () => {
      isDisposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [currentUser]);

  // When activeRoomId changes, send JOIN_ROOM or fetch room details
  useEffect(() => {
    if (activeRoomId && currentUser) {
      fetchRoomDetails(activeRoomId);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'JOIN_ROOM',
            roomId: activeRoomId,
            payload: { user: currentUser }
          })
        );
      }
    }
  }, [activeRoomId]);

  // WebSocket Emitters
  const sendWS = (type: string, payload?: any, targetRoomId?: string) => {
    const rId = targetRoomId || activeRoomId;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type,
          roomId: rId,
          userId: currentUser?.id,
          payload
        })
      );
    }
  };

  const handlePlay = (currentTime: number) => sendWS('SYNC_PLAY', { currentTime });
  const handlePause = (currentTime: number) => sendWS('SYNC_PAUSE', { currentTime });
  const handleSeek = (currentTime: number) => sendWS('SYNC_SEEK', { currentTime });
  const handleChangeMedia = (mediaUrl: string, mediaType: MediaType) => sendWS('SYNC_MEDIA', { mediaUrl, mediaType });
  const handleSendMessage = (text: string, imageUrl?: string) => sendWS('CHAT_MESSAGE', { text, imageUrl });
  const handleReaction = (messageId: string, emoji: string) => sendWS('CHAT_REACTION', { messageId, emoji });
  const handleRequestPauseVote = (reason?: string) => sendWS('REQUEST_PAUSE_VOTE', { reason });
  const handleVotePause = (agree: boolean) => sendWS('VOTE_PAUSE', { agree });
  const handleSendFloatingReaction = (emoji: string) => {
    if (!activeRoomId || !currentUser) return;
    sendWS('FLOATING_REACTION', { emoji, senderName: currentUser.name });
  };

  // Moderation Handlers
  const handleToggleLockChat = () => sendWS('TOGGLE_LOCK_CHAT');
  const handleToggleMuteUser = (targetUserId: string) => sendWS('TOGGLE_MUTE_USER', { targetUserId });
  const handleKickUser = (targetUserId: string) => sendWS('KICK_USER', { targetUserId });

  // Handle Room Creation
  const handleCreateRoom = async (roomData: {
    title: string;
    description: string;
    category: string;
    mediaUrl: string;
    isPrivate?: boolean;
    maxCapacity?: number;
  }) => {
    if (!currentUser) return;

    let mediaType: MediaType = 'direct';
    if (roomData.mediaUrl.includes('youtube.com') || roomData.mediaUrl.includes('youtu.be')) {
      mediaType = 'youtube';
    } else if (roomData.mediaUrl.includes('<iframe') || roomData.mediaUrl.includes('embed')) {
      mediaType = 'embed';
    }

    const createdRoom: WatchRoom = {
      id: `room-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title: roomData.title,
      description: roomData.description,
      category: roomData.category || 'Cinema',
      mediaUrl: roomData.mediaUrl,
      mediaType: mediaType,
      isPlaying: false,
      currentTime: 0,
      isChatLocked: false,
      mutedUserIds: [],
      members: [currentUser],
      hostId: currentUser.id,
      hostName: currentUser.name,
      createdAt: Date.now(),
      isPrivate: !!roomData.isPrivate,
      maxCapacity: roomData.maxCapacity || 10
    };

    // Open room instantly in frontend!
    setCurrentRoom(createdRoom);
    setRoomsList((prev) => [createdRoom, ...prev.filter(r => r.id !== createdRoom.id)]);
    setActiveRoomId(createdRoom.id);

    try {
      const res = await fetch(`${getServerBaseUrl()}/api/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...roomData,
          host: currentUser
        })
      });
      if (res.ok) {
        const backendRoom = await res.json();
        setCurrentRoom(backendRoom);
        setActiveRoomId(backendRoom.id);
      }
    } catch (err) {
      console.warn('Backend endpoint unavailable, room opened in frontend state:', err);
    }
  };

  // Join Room Handler with Private Room Permission Check
  const handleTryJoinRoom = (room: WatchRoom) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }

    const isHost = room.hostId === currentUser.id;
    const isMember = room.members.some((m) => m.id === currentUser.id);

    if (!room.isPrivate || isHost || isMember) {
      // Direct join for public rooms or host/existing members
      setCurrentRoom(room);
      setActiveRoomId(room.id);
    } else {
      // Private room: send request to host
      sendWS('REQUEST_JOIN_PRIVATE_ROOM', { user: currentUser }, room.id);
      setPendingJoinToast(`Solicitação enviada ao anfitrião da sala "${room.title}". Aguarde a permissão...`);
    }
  };

  // Respond to Private Join Request (Host side)
  const handleRespondPrivateJoinRequest = (requesterUserId: string, approved: boolean) => {
    if (!privateJoinRequest) return;
    sendWS(
      'RESPOND_JOIN_PRIVATE_ROOM',
      { requesterUserId, approved },
      privateJoinRequest.roomId
    );
    setPrivateJoinRequest(null);
  };

  // Friends & Direct Messaging
  const handleAddFriend = (friend: Friend) => {
    setFriends((prev) => {
      if (prev.some((f) => f.id === friend.id)) return prev;
      return [...prev, friend];
    });
  };

  const handleSendDirectMessage = (
    receiverId: string,
    text?: string,
    roomInvite?: { roomId: string; roomTitle: string }
  ) => {
    if (!currentUser) return;
    const dm: DirectMessage = {
      id: `dm-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      receiverId,
      text,
      roomInvite,
      timestamp: Date.now()
    };
    sendWS('SEND_DIRECT_MESSAGE', { directMessage: dm });
  };

  const getYoutubeThumb = (url: string) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match && match[1] ? `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg` : null;
  };

  const isModerator = currentRoom && currentUser ? currentRoom.hostId === currentUser.id : false;

  return (
    <div className="min-h-screen bg-[#0B0B0E] text-white flex flex-col font-sans selection:bg-red-900 selection:text-white">
      
      {/* Toast Notification */}
      {pendingJoinToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-950 border border-red-700 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-3 text-xs animate-bounce">
          <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
          <span>{pendingJoinToast}</span>
          <button onClick={() => setPendingJoinToast(null)} className="text-neutral-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Room Invite Toast Notification */}
      {roomInviteToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-purple-950 via-indigo-900 to-purple-900 border border-purple-500 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 text-xs animate-bounce">
          <Popcorn className="w-5 h-5 text-purple-300 shrink-0" />
          <div>
            <span className="font-bold block text-xs">{roomInviteToast.senderName} te convidou para assistir!</span>
            <span className="text-[11px] text-purple-200">Sala: "{roomInviteToast.roomTitle}"</span>
          </div>
          <button
            onClick={() => {
              setActiveRoomId(roomInviteToast.roomId);
              setRoomInviteToast(null);
            }}
            className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-black rounded-xl text-xs shadow-md transition-all active:scale-95 cursor-pointer"
          >
            Entrar Agora 🍿
          </button>
          <button onClick={() => setRoomInviteToast(null)} className="text-neutral-400 hover:text-white p-1">
            ✕
          </button>
        </div>
      )}

      {/* Real-Time Friend Request Pop-up Banner */}
      {friendRequestPopUp && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#121217] border-2 border-purple-500/80 text-white px-4 sm:px-5 py-3.5 rounded-3xl shadow-2xl flex items-center space-x-3.5 max-w-md w-[92vw] animate-bounce">
          <img
            src={friendRequestPopUp.senderAvatar}
            alt={friendRequestPopUp.senderName}
            className="w-11 h-11 rounded-full object-cover border-2 border-purple-400 shrink-0 shadow-md"
          />
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-black text-purple-300 truncate">👥 Pedido de Amizade!</h4>
            <p className="text-xs text-white truncate font-bold">{friendRequestPopUp.senderName}</p>
            <span className="text-[10px] text-neutral-400 font-mono">Código: #{friendRequestPopUp.senderUserCode}</span>
          </div>

          <div className="flex items-center space-x-1.5 shrink-0">
            <button
              onClick={() => {
                handleAcceptFriendRequest(friendRequestPopUp);
                setFriendRequestPopUp(null);
              }}
              className="px-3 py-1.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-black text-xs rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
            >
              Aceitar ✓
            </button>
            <button
              onClick={() => {
                handleDeclineFriendRequest(friendRequestPopUp.id);
                setFriendRequestPopUp(null);
              }}
              className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white rounded-xl text-xs transition-colors cursor-pointer"
              title="Recusar"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* HEADER NAVBAR */}
      <Header
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenCreateRoom={() => setIsCreateRoomOpen(true)}
        onOpenFriends={() => setIsFriendsOpen(true)}
        onLogout={() => {
          setCurrentUser(null);
          setActiveRoomId(null);
        }}
        activeRoomId={activeRoomId || undefined}
        activeRoomTitle={currentRoom?.title}
        onLeaveRoom={() => {
          if (activeRoomId) {
            sendWS('LEAVE_ROOM', {}, activeRoomId);
            setRoomsList((prev) => prev.filter(r => r.id !== activeRoomId || r.hostId !== currentUser?.id));
          }
          setActiveRoomId(null);
          setCurrentRoom(null);
        }}
        onOpenCineAI={() => setIsCineAIOpen(true)}
        pendingRequestsCount={friendRequests.length}
      />

      {/* MAIN VIEW AREA */}
      {activeRoomId && currentRoom ? (
        /* WATCH ROOM SCREEN (Top Player, Bottom Chat - Minimal & Unpolluted) */
        <main className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-50px)] overflow-hidden">
          {/* Top / Left Column: Video Player */}
          <div className="w-full lg:w-7/12 xl:w-2/3 shrink-0 lg:shrink aspect-video lg:aspect-auto lg:h-full bg-black flex flex-col z-20 shadow-xl">
            <VideoPlayer
              room={currentRoom}
              isModerator={isModerator}
              onPlay={handlePlay}
              onPause={handlePause}
              onSeek={handleSeek}
              onChangeMedia={handleChangeMedia}
              onRequestPauseVote={() => handleRequestPauseVote()}
              floatingReactions={floatingReactions}
              onSendFloatingReaction={handleSendFloatingReaction}
            />
          </div>

          {/* Bottom / Right Column: Realtime Chat */}
          <div className="flex-1 lg:w-5/12 xl:w-1/3 min-h-0 lg:h-full flex flex-col bg-[#0B0B0E] border-t lg:border-t-0 lg:border-l border-neutral-800">
            <RealtimeChat
              room={currentRoom}
              messages={messages}
              currentUser={currentUser || { id: 'anon', userCode: '0000000', name: 'Convidado', email: '', avatar: '', bio: '', role: 'spectator' }}
              onSendMessage={handleSendMessage}
              onReaction={handleReaction}
              onRequestPauseVote={handleRequestPauseVote}
              onVotePause={handleVotePause}
              onToggleLockChat={handleToggleLockChat}
              onToggleMuteUser={handleToggleMuteUser}
              onKickUser={handleKickUser}
            />
          </div>
        </main>
      ) : (
        /* HOME / DASHBOARD SCREEN - UNPOLLUTED */
        <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 pb-24 space-y-6 animate-fade-in">
          
          {/* Top Banner: Quick Create Room Action right at the beginning */}
          <section className="bg-gradient-to-r from-[#180a0e] via-[#1c0c12] to-[#121217] border border-red-900/60 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 relative overflow-hidden group">
            <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-red-600/10 rounded-full blur-3xl pointer-events-none group-hover:bg-red-600/20 transition-all duration-500" />
            
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-900 via-red-700 to-red-500 flex items-center justify-center shadow-lg shadow-red-950/80 shrink-0 border border-red-500/40">
                <PlusCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">Criar Sala de Exibição</h2>
                <p className="text-xs text-neutral-300 font-medium">Assista filmes, séries ou transmissões ao vivo em grupo com seus amigos</p>
              </div>
            </div>

            <button
              onClick={() => setIsCreateRoomOpen(true)}
              className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-red-800 via-red-700 to-red-600 hover:from-red-700 hover:to-red-500 text-white font-extrabold text-xs rounded-2xl shadow-xl shadow-red-950/90 border border-red-500/50 hover:scale-102 active:scale-95 transition-all shrink-0 flex items-center justify-center space-x-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Nova Sala</span>
            </button>
          </section>

          {/* Vertical List of Watch Rooms (Public & Private) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-red-950/60 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-red-500" />
                  <span>Salas de Exibição Ativas</span>
                </h3>
                <p className="text-xs text-neutral-400">Salas públicas e privadas listadas verticalmente</p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsFriendsOpen(true)}
                  className="text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-red-300 px-3 py-1.5 rounded-lg transition-colors"
                >
                  Amigos
                </button>
                <button
                  onClick={fetchRooms}
                  className="text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-red-400 px-3 py-1.5 rounded-lg transition-colors"
                >
                  Atualizar Lista
                </button>
              </div>
            </div>

            {/* Vertical List */}
            <div className="flex flex-col space-y-4">
              {roomsList.length === 0 ? (
                <div className="bg-[#121217] border border-neutral-800 rounded-2xl p-8 text-center text-neutral-400 space-y-3">
                  <Film className="w-8 h-8 text-red-500 mx-auto opacity-60" />
                  <p className="text-xs">Nenhuma sala criada no momento.</p>
                  <button
                    onClick={() => setIsCreateRoomOpen(true)}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold bg-red-900 hover:bg-red-800 text-white rounded-lg"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Criar Sala de Exibição</span>
                  </button>
                </div>
              ) : (
                roomsList.map((room) => {
                  const coverImage = (room as any).thumbnailUrl || getYoutubeThumb(room.mediaUrl) || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80';
                  const currentCount = room.membersCount || room.members?.length || 1;
                  const capacity = room.maxCapacity || 10;
                  const isFull = currentCount >= capacity;

                  return (
                    <div
                      key={room.id}
                      className="bg-[#121217] border border-red-950/60 hover:border-red-700/60 rounded-2xl p-4 transition-all shadow-xl flex flex-col sm:flex-row items-stretch gap-4 group"
                    >
                      {/* Movie Cover */}
                      <div className="sm:w-56 shrink-0 aspect-video rounded-xl overflow-hidden bg-black relative border border-neutral-800">
                        <img
                          src={coverImage}
                          alt={room.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        
                        <div className="absolute top-2 left-2 flex items-center space-x-1.5">
                          <span className="text-[10px] font-bold text-white bg-red-950/90 border border-red-800/80 px-2 py-0.5 rounded-md">
                            {room.category}
                          </span>
                          {room.isPrivate && (
                            <span className="text-[10px] font-bold text-amber-300 bg-amber-950/90 border border-amber-800/80 px-2 py-0.5 rounded-md flex items-center gap-1">
                              <Lock className="w-2.5 h-2.5" />
                              <span>Privada</span>
                            </span>
                          )}
                        </div>

                        <div className="absolute bottom-2 right-2 flex items-center space-x-1 text-[11px] font-bold text-white bg-black/80 px-2 py-0.5 rounded-md border border-white/10">
                          <Users className="w-3 h-3 text-red-500" />
                          <span>{currentCount} / {capacity} pessoas</span>
                        </div>
                      </div>

                      {/* Room Details */}
                      <div className="flex-1 flex flex-col justify-between py-1 space-y-2">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-bold text-base text-white group-hover:text-red-400 transition-colors flex items-center gap-2">
                              <span>{room.title}</span>
                              {room.isPrivate && <Lock className="w-3.5 h-3.5 text-amber-500" />}
                            </h4>
                            <span className="text-[11px] font-medium text-neutral-400 border border-neutral-800 bg-neutral-900 px-2 py-0.5 rounded-full shrink-0">
                              Anfitrião: {room.hostName}
                            </span>
                          </div>

                          <p className="text-xs text-neutral-400 mt-1 line-clamp-2">
                            {room.description || 'Sessão de cinema ao vivo com amigos.'}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-neutral-900 flex items-center justify-between">
                          <div className="flex items-center space-x-2 text-xs text-neutral-400">
                            <span className={`w-2 h-2 rounded-full ${isFull ? 'bg-amber-500' : 'bg-green-500 animate-pulse'}`} />
                            <span>{isFull ? 'Sala Lotada' : room.isPrivate ? 'Requer Permissão' : 'Ao Vivo'}</span>
                          </div>

                          <button
                            onClick={() => {
                              if (!isFull) handleTryJoinRoom(room);
                            }}
                            disabled={isFull}
                            className={`flex items-center space-x-1.5 text-xs font-semibold px-4 py-2 rounded-xl shadow-md transition-all active:scale-95 ${
                              isFull
                                ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed border border-neutral-700'
                                : room.isPrivate
                                ? 'bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-800/80'
                                : 'bg-gradient-to-r from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 text-white shadow-red-950/80'
                            }`}
                          >
                            {room.isPrivate ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5" />}
                            <span>
                              {isFull
                                ? `Lotada (${currentCount}/${capacity})`
                                : room.isPrivate
                                ? 'Solicitar Entrada'
                                : 'Entrar na Sala'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

        </main>
      )}

      {/* MODALS */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLogin={(u) => setCurrentUser(u)}
      />

      {currentUser && (
        <UserProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          user={currentUser}
          onSaveProfile={(u) => setCurrentUser(u)}
          currentTheme={theme}
          onChangeTheme={(t) => setTheme(t)}
          currentLanguage={language}
          onChangeLanguage={(l) => {
            setLanguage(l);
            try { localStorage.setItem('moviemates_lang', l); } catch(e){}
          }}
        />
      )}

      {currentUser && (
        <CreateRoomModal
          isOpen={isCreateRoomOpen}
          onClose={() => setIsCreateRoomOpen(false)}
          currentUser={currentUser}
          onCreateRoom={handleCreateRoom}
        />
      )}

      {currentUser && (
        <FriendsModal
          isOpen={isFriendsOpen}
          onClose={() => setIsFriendsOpen(false)}
          currentUser={currentUser}
          friends={friends}
          friendRequests={friendRequests}
          directMessages={directMessages}
          activeRoomId={activeRoomId}
          activeRoomTitle={currentRoom?.title}
          onAddFriend={handleAddFriend}
          onSendFriendRequest={handleSendFriendRequest}
          onAcceptFriendRequest={handleAcceptFriendRequest}
          onDeclineFriendRequest={handleDeclineFriendRequest}
          onSendDirectMessage={handleSendDirectMessage}
          onJoinRoom={(rId) => setActiveRoomId(rId)}
          onOpenFullChat={(friend) => {
            setFullChatFriend(friend);
            setIsFullChatOpen(true);
          }}
        />
      )}

      {currentUser && (
        <FullDirectChatModal
          isOpen={isFullChatOpen}
          onClose={() => setIsFullChatOpen(false)}
          currentUser={currentUser}
          friend={fullChatFriend}
          friends={friends}
          directMessages={directMessages}
          activeRoomId={activeRoomId}
          activeRoomTitle={currentRoom?.title}
          onSelectFriend={(f) => setFullChatFriend(f)}
          onSendDirectMessage={handleSendDirectMessage}
          onJoinRoom={(rId) => setActiveRoomId(rId)}
        />
      )}

      <CineAIAssistantModal
        isOpen={isCineAIOpen}
        onClose={() => setIsCineAIOpen(false)}
        onSelectMedia={(url) => {
          if (activeRoomId && currentRoom) {
            handleChangeMedia(url, url.includes('youtube') ? 'youtube' : 'direct');
          } else {
            setIsCreateRoomOpen(true);
          }
        }}
      />

      {showCutscene && !hasCompletedQuiz && (
        <CineCutsceneIntro onStartQuiz={() => setShowCutscene(false)} />
      )}

      <CineQuizOnboardingModal
        isOpen={!hasCompletedQuiz && !showCutscene}
        onComplete={(newUser) => {
          setCurrentUser(newUser);
          setHasCompletedQuiz(true);
          try {
            localStorage.setItem('cineparty_quiz_done', 'true');
            localStorage.setItem('cineparty_user', JSON.stringify(newUser));
          } catch (e) {}
        }}
      />

      <PrivateJoinRequestModal
        request={privateJoinRequest}
        onRespond={handleRespondPrivateJoinRequest}
      />

      {/* Bottom Fixed Navigation Hotbar */}
      <BottomHotbar
        currentUser={currentUser}
        friends={friends}
        pendingRequestsCount={friendRequests.length}
        activeTab={
          isProfileOpen
            ? 'profile'
            : isFriendsOpen || isFullChatOpen
            ? 'friends'
            : 'home'
        }
        onNavigateHome={() => {
          setActiveRoomId(null);
          setIsFriendsOpen(false);
          setIsProfileOpen(false);
          setIsCreateRoomOpen(false);
          setIsFullChatOpen(false);
          setActiveTab('home');
        }}
        onOpenFriends={() => {
          setIsFriendsOpen(true);
          setActiveTab('friends');
        }}
        onOpenProfile={() => {
          setIsProfileOpen(true);
          setActiveTab('profile');
        }}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

    </div>
  );
}
