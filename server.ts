import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import fs from 'fs';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { WatchRoom, ChatMessage, User, WSMessage, ConsensusVote } from './src/types';

interface ConnectedClient {
  ws: WebSocket;
  userId: string;
  roomId: string;
  user: User;
}

const app = express();
const server = createServer(app);
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// In-Memory Storage for Watch Rooms and Messages
const rooms: Map<string, WatchRoom> = new Map();
const chatStore: Map<string, ChatMessage[]> = new Map();
const clients: Set<ConnectedClient> = new Set();

// Default Media Presets for Quick Testing
const MEDIA_PRESETS = [
  {
    id: 'trailer-cyberpunk',
    title: 'Cyberpunk 2077 - Official Cinematic Trailer',
    category: 'Trailers & Sci-Fi',
    mediaUrl: 'https://www.youtube.com/watch?v=qICbLn8aI-0',
    mediaType: 'youtube',
    thumbnail: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80'
  },
  {
    id: 'big-buck-bunny',
    title: 'Big Buck Bunny (Filme em HD / Open Source)',
    category: 'Animação / Cinema',
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    mediaType: 'direct',
    thumbnail: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&q=80'
  },
  {
    id: 'tears-of-steel',
    title: 'Tears of Steel - Sci-Fi Short Film',
    category: 'Ficção Científica',
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    mediaType: 'direct',
    thumbnail: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80'
  },
  {
    id: 'sintel-film',
    title: 'Sintel - Animação Fantasia de Curta',
    category: 'Fantasia',
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    mediaType: 'direct',
    thumbnail: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800&q=80'
  }
];

// Helper to get YouTube thumbnail
function extractYoutubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return match && match[1] ? match[1] : null;
}

function getThumbnailForMedia(mediaUrl: string): string {
  const ytId = extractYoutubeId(mediaUrl);
  if (ytId) {
    return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  }
  return 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80';
}

// Pre-populate Default Demo Room
const defaultRoomId = 'cinedark-vip-1';
rooms.set(defaultRoomId, {
  id: defaultRoomId,
  title: 'CineParty VIP - Sala Publica',
  description: 'Sala publica de teste para assistir filmes e conversar em tempo real.',
  hostId: 'user-host-1',
  hostName: 'Carlos Anfitriao',
  category: 'Cinema',
  mediaUrl: 'https://www.youtube.com/watch?v=qICbLn8aI-0',
  mediaType: 'youtube',
  isPlaying: false,
  currentTime: 0,
  isChatLocked: false,
  mutedUserIds: [],
  members: [],
  consensusVote: null,
  createdAt: Date.now(),
  isPrivate: false,
  maxCapacity: 10
});

chatStore.set(defaultRoomId, [
  {
    id: 'welcome-msg',
    roomId: defaultRoomId,
    userId: 'system',
    userName: 'CineBot',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    userRole: 'moderator',
    text: 'Bem-vindo a sala CineParty! O moderador controla a reproducao do video. Espectadores podem pedir pausa.',
    timestamp: Date.now(),
    isSystem: true
  }
]);

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', activeRooms: rooms.size, activeClients: clients.size });
});

app.get('/api/media-presets', (req, res) => {
  res.json(MEDIA_PRESETS);
});

app.post('/api/ai/recommend', async (req, res) => {
  const { mood, genre } = req.body;
  const recommendations = [
    {
      title: 'Interstellar (2014)',
      reason: `Perfeito para o clima ${mood || 'épico'}! Uma jornada sci-fi inesquecível pelo espaço e tempo.`,
      genre: 'Ficção Científica',
      mediaUrl: 'https://www.youtube.com/watch?v=zSWdZVtXT7E'
    },
    {
      title: 'Blade Runner 2049 (2017)',
      reason: 'Estética futurista e neons cinematográficos ideais para maratonar em grupo.',
      genre: 'Sci-Fi / Cyberpunk',
      mediaUrl: 'https://www.youtube.com/watch?v=gCcx85zbxz4'
    },
    {
      title: 'Spider-Man: Across the Spider-Verse',
      reason: 'Animação fantástica com visual vibrante e ritmo alucinante.',
      genre: 'Animação / Ação',
      mediaUrl: 'https://www.youtube.com/watch?v=cqGjhVJWtEg'
    },
    {
      title: 'Big Buck Bunny (HD)',
      reason: 'Curta clássico em alta definição perfeito para testar a transmissão da sala!',
      genre: 'Animação / Livre',
      mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
    }
  ];
  return res.json({ mood, recommendations });
});

app.get('/api/rooms', (req, res) => {
  const roomList = Array.from(rooms.values())
    .map(r => ({
      ...r,
      membersCount: r.members.length,
      thumbnailUrl: getThumbnailForMedia(r.mediaUrl)
    }));
  res.json(roomList);
});

app.post('/api/rooms', (req, res) => {
  const { title, description, category, mediaUrl, host, isPrivate, maxCapacity } = req.body;
  if (!title || !host || !mediaUrl) {
    return res.status(400).json({ error: 'Titulo, Link do Video e Host sao obrigatorios.' });
  }

  const id = `room-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  let mediaType: 'youtube' | 'direct' | 'embed' = 'direct';
  
  if (mediaUrl.includes('youtube.com') || mediaUrl.includes('youtu.be')) {
    mediaType = 'youtube';
  } else if (mediaUrl.includes('<iframe') || mediaUrl.includes('embed')) {
    mediaType = 'embed';
  }

  const capacityLimit = Math.min(10, Math.max(1, parseInt(maxCapacity, 10) || 10));

  const newRoom: WatchRoom = {
    id,
    title,
    description: description || 'Sala de cinema para amigos.',
    hostId: host.id,
    hostName: host.name,
    category: category || 'Geral',
    mediaUrl: mediaUrl.trim(),
    mediaType,
    isPlaying: false,
    currentTime: 0,
    isChatLocked: false,
    mutedUserIds: [],
    members: [{ ...host, role: 'moderator', isOnline: true }],
    consensusVote: null,
    createdAt: Date.now(),
    isPrivate: Boolean(isPrivate),
    maxCapacity: capacityLimit
  };

  rooms.set(id, newRoom);
  chatStore.set(id, [
    {
      id: `sys-${Date.now()}`,
      roomId: id,
      userId: 'system',
      userName: 'CineBot',
      userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      userRole: 'moderator',
      text: `Sala "${title}" criada por ${host.name}. Capacidade: ${capacityLimit} pessoas. Visibilidade: ${newRoom.isPrivate ? 'Privada' : 'Publica'}.`,
      timestamp: Date.now(),
      isSystem: true
    }
  ]);

  // Broadcast updated rooms list to ALL connected PC and mobile devices in real time!
  const allRoomsList = Array.from(rooms.values()).map(r => ({
    ...r,
    membersCount: r.members.length,
    thumbnailUrl: getThumbnailForMedia(r.mediaUrl)
  }));

  for (const [clientWs] of clients.entries()) {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({
        type: 'ROOMS_LIST_UPDATED',
        payload: allRoomsList
      }));
    }
  }

  res.json(newRoom);
});

// Registered real users store (populated on WS connect, room join, or profile setup)
const registeredUsers: Map<string, User> = new Map();

// Register user endpoint
app.post('/api/users/register', (req, res) => {
  const { user } = req.body;
  if (user && user.id) {
    registeredUsers.set(user.id, user);
    return res.json({ success: true, user });
  }
  return res.status(400).json({ error: 'Dados invalidos' });
});

// Real-time user search by 7-digit code or name (ONLY REAL USERS)
app.get('/api/users/search', (req, res) => {
  const q = (req.query.q as string || '').toLowerCase().trim();
  if (!q) return res.json([]);
  
  const results: any[] = [];
  const seen = new Set<string>();

  // 1. Search connected active WebSocket clients
  for (const [, client] of clients.entries()) {
    if (client.user && !seen.has(client.user.id)) {
      const codeMatches = client.user.userCode && client.user.userCode.includes(q);
      const nameMatches = client.user.name && client.user.name.toLowerCase().includes(q);
      if (codeMatches || nameMatches) {
        seen.add(client.user.id);
        results.push({
          id: client.user.id,
          userCode: client.user.userCode || '7492015',
          name: client.user.name,
          avatar: client.user.avatar,
          isOnline: true
        });
      }
    }
  }

  // 2. Search all real registered users map
  for (const [userId, user] of registeredUsers.entries()) {
    if (!seen.has(userId)) {
      const codeMatches = user.userCode && user.userCode.includes(q);
      const nameMatches = user.name && user.name.toLowerCase().includes(q);
      if (codeMatches || nameMatches) {
        seen.add(userId);
        results.push({
          id: user.id,
          userCode: user.userCode,
          name: user.name,
          avatar: user.avatar,
          isOnline: false
        });
      }
    }
  }

  res.json(results);
});

app.get('/api/rooms/:id', (req, res) => {
  const room = rooms.get(req.params.id);
  if (!room) {
    return res.status(404).json({ error: 'Sala não encontrada' });
  }
  const messages = chatStore.get(req.params.id) || [];
  res.json({ room, messages });
});

// WebSocket Server Setup
const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  try {
    const host = request.headers.host || 'localhost';
    const reqUrl = request.url || '/';
    const parsedUrl = new URL(reqUrl, `http://${host}`);
    
    if (parsedUrl.pathname === '/ws' || parsedUrl.pathname.startsWith('/ws')) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
      return;
    }
  } catch (err) {
    console.error('Upgrade URL parse error:', err);
  }
});

function broadcastToRoom(roomId: string, message: WSMessage, excludeWs?: WebSocket) {
  const messageStr = JSON.stringify(message);
  for (const client of clients) {
    if (client.roomId === roomId && client.ws.readyState === WebSocket.OPEN) {
      if (!excludeWs || client.ws !== excludeWs) {
        client.ws.send(messageStr);
      }
    }
  }
}

wss.on('connection', (ws: WebSocket) => {
  let clientRef: ConnectedClient | null = null;

  ws.on('message', (data: string) => {
    try {
      const msg: WSMessage = JSON.parse(data.toString());
      const { type, roomId, userId, payload } = msg;

      if (!roomId) return;

      const room = rooms.get(roomId);

      if (type === 'REQUEST_JOIN_PRIVATE_ROOM') {
        const { user } = payload;
        if (!room || !user) return;

        // Find host client
        let hostFound = false;
        for (const c of clients) {
          if (c.userId === room.hostId && c.ws.readyState === WebSocket.OPEN) {
            hostFound = true;
            c.ws.send(JSON.stringify({
              type: 'PRIVATE_JOIN_REQUEST',
              roomId,
              payload: {
                requesterUser: user,
                roomId,
                roomTitle: room.title
              }
            }));
          }
        }

        if (!hostFound) {
          ws.send(JSON.stringify({
            type: 'JOIN_REQUEST_RESULT',
            payload: { approved: false, reason: 'O anfitrião da sala privada não está online no momento.' }
          }));
        }
        return;
      }

      if (type === 'RESPOND_JOIN_PRIVATE_ROOM') {
        const { requesterUserId, approved } = payload;
        if (!room) return;

        for (const c of clients) {
          if (c.userId === requesterUserId && c.ws.readyState === WebSocket.OPEN) {
            c.ws.send(JSON.stringify({
              type: 'JOIN_REQUEST_RESULT',
              payload: { approved, roomId, roomTitle: room.title }
            }));
          }
        }
        return;
      }

      if (type === 'SEND_DIRECT_MESSAGE') {
        const { directMessage } = payload;
        if (directMessage) {
          // Broadcast to receiver & sender
          for (const c of clients) {
            if ((c.userId === directMessage.receiverId || c.userId === directMessage.senderId) && c.ws.readyState === WebSocket.OPEN) {
              c.ws.send(JSON.stringify({
                type: 'DIRECT_MESSAGE',
                payload: directMessage
              }));
            }
          }
        }
        return;
      }

      if (type === 'JOIN_ROOM') {
        const { user } = payload;
        if (!room || !user) return;

        const existingIdx = room.members.findIndex(m => m.id === user.id);
        const maxAllowed = room.maxCapacity || 10;
        if (existingIdx === -1 && room.members.length >= maxAllowed) {
          ws.send(JSON.stringify({
            type: 'ERROR',
            payload: { message: `Esta sala atingiu a capacidade maxima de ${maxAllowed} pessoas.` }
          }));
          return;
        }

        // Determine user role in this room
        const isHost = room.hostId === user.id;
        const assignedRole = isHost ? 'moderator' : 'spectator';
        const formattedUser: User = { ...user, role: assignedRole, isOnline: true };

        // Register client
        clientRef = { ws, userId: user.id, roomId, user: formattedUser };
        clients.add(clientRef);

        // Update room members
        if (existingIdx >= 0) {
          room.members[existingIdx] = formattedUser;
        } else {
          room.members.push(formattedUser);
        }

        // Send INIT_STATE to joined user
        const initialChats = chatStore.get(roomId) || [];
        ws.send(JSON.stringify({
          type: 'INIT_STATE',
          roomId,
          payload: {
            room,
            messages: initialChats,
            assignedRole
          }
        }));

        // Broadcast USER_JOINED to room
        broadcastToRoom(roomId, {
          type: 'USER_JOINED',
          roomId,
          payload: {
            user: formattedUser,
            members: room.members
          }
        }, ws);

        return;
      }

      if (!room || !clientRef) return;

      // Handle Video Controls (Only Host / Moderator allowed directly)
      if (type === 'SYNC_PLAY' || type === 'SYNC_PAUSE' || type === 'SYNC_SEEK' || type === 'SYNC_MEDIA') {
        const isModerator = room.hostId === clientRef.userId || clientRef.user.role === 'moderator';

        if (!isModerator && type !== 'SYNC_PAUSE') {
          ws.send(JSON.stringify({
            type: 'ERROR',
            payload: { message: 'Apenas o Moderador pode alterar o player.' }
          }));
          return;
        }

        if (type === 'SYNC_PLAY') {
          room.isPlaying = true;
          if (typeof payload.currentTime === 'number') room.currentTime = payload.currentTime;
        } else if (type === 'SYNC_PAUSE') {
          room.isPlaying = false;
          if (typeof payload.currentTime === 'number') room.currentTime = payload.currentTime;
        } else if (type === 'SYNC_SEEK') {
          if (typeof payload.currentTime === 'number') room.currentTime = payload.currentTime;
        } else if (type === 'SYNC_MEDIA') {
          if (payload.mediaUrl) {
            room.mediaUrl = payload.mediaUrl;
            room.mediaType = payload.mediaType || 'direct';
            room.currentTime = 0;
            room.isPlaying = false;
          }
        }

        broadcastToRoom(roomId, {
          type: 'ROOM_UPDATED',
          roomId,
          payload: { room }
        });

        broadcastToRoom(roomId, {
          type,
          roomId,
          userId: clientRef.userId,
          payload: {
            isPlaying: room.isPlaying,
            currentTime: room.currentTime,
            mediaUrl: room.mediaUrl,
            mediaType: room.mediaType
          }
        });
        return;
      }

      // Handle Chat Message
      if (type === 'CHAT_MESSAGE') {
        const isMuted = room.mutedUserIds.includes(clientRef.userId);
        const isChatLocked = room.isChatLocked && room.hostId !== clientRef.userId;

        if (isMuted) {
          ws.send(JSON.stringify({
            type: 'ERROR',
            payload: { message: 'Você está mutado nesta sala.' }
          }));
          return;
        }

        if (isChatLocked) {
          ws.send(JSON.stringify({
            type: 'ERROR',
            payload: { message: 'O chat está bloqueado pelo moderador.' }
          }));
          return;
        }

        const newMsg: ChatMessage = {
          id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          roomId,
          userId: clientRef.userId,
          userName: clientRef.user.name,
          userAvatar: clientRef.user.avatar,
          userRole: clientRef.user.role,
          text: payload.text,
          imageUrl: payload.imageUrl,
          timestamp: Date.now(),
          reactions: {}
        };

        const roomMsgs = chatStore.get(roomId) || [];
        roomMsgs.push(newMsg);
        if (roomMsgs.length > 200) roomMsgs.shift(); // keep last 200
        chatStore.set(roomId, roomMsgs);

        broadcastToRoom(roomId, {
          type: 'CHAT_MESSAGE',
          roomId,
          payload: newMsg
        });
        return;
      }

      // Handle Send Friend Request
      if (type === 'SEND_FRIEND_REQUEST') {
        const { targetUserCodeOrId, request } = payload;
        for (const [otherWs, otherClient] of clients.entries()) {
          if (otherClient.userId === targetUserCodeOrId || otherClient.user?.userCode === targetUserCodeOrId || otherClient.user?.id === targetUserCodeOrId) {
            if (otherWs.readyState === WebSocket.OPEN) {
              otherWs.send(JSON.stringify({
                type: 'FRIEND_REQUEST_RECEIVED',
                payload: request
              }));
            }
          }
        }
        return;
      }

      // Handle Respond Friend Request
      if (type === 'RESPOND_FRIEND_REQUEST') {
        const { requestId, senderId, accepted, responder } = payload;
        for (const [otherWs, otherClient] of clients.entries()) {
          if (otherClient.userId === senderId || otherClient.user?.id === senderId || otherClient.user?.userCode === senderId) {
            if (otherWs.readyState === WebSocket.OPEN) {
              otherWs.send(JSON.stringify({
                type: 'FRIEND_REQUEST_ACCEPTED',
                payload: { requestId, responder, accepted }
              }));
            }
          }
        }
        return;
      }

      // Handle Leave Room
      if (type === 'LEAVE_ROOM') {
        const roomToLeave = rooms.get(roomId);
        if (roomToLeave) {
          roomToLeave.members = roomToLeave.members.filter(m => m.id !== clientRef.userId);
          if (roomToLeave.hostId === clientRef.userId || roomToLeave.members.length === 0) {
            rooms.delete(roomId);
            chatStore.delete(roomId);
          }
          const allRoomsList = Array.from(rooms.values()).map(r => ({
            ...r,
            membersCount: r.members.length,
            thumbnailUrl: getThumbnailForMedia(r.mediaUrl)
          }));
          for (const [cWs] of clients.entries()) {
            if (cWs.readyState === WebSocket.OPEN) {
              cWs.send(JSON.stringify({
                type: 'ROOMS_LIST_UPDATED',
                payload: allRoomsList
              }));
            }
          }
        }
        return;
      }

      // Handle Send Direct Message
      if (type === 'SEND_DIRECT_MESSAGE') {
        const { directMessage } = payload;
        if (!directMessage || !directMessage.receiverId) return;

        const targetIds = new Set([directMessage.senderId, directMessage.receiverId]);
        for (const [clientWs, client] of clients.entries()) {
          if (targetIds.has(client.userId) || (client.user && targetIds.has(client.user.id))) {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({
                type: 'DIRECT_MESSAGE',
                payload: directMessage
              }));
            }
          }
        }
        return;
      }

      // Handle Chat Reaction
      if (type === 'CHAT_REACTION') {
        const { messageId, emoji } = payload;
        const roomMsgs = chatStore.get(roomId) || [];
        const targetMsg = roomMsgs.find(m => m.id === messageId);
        if (targetMsg) {
          if (!targetMsg.reactions) targetMsg.reactions = {};
          if (!targetMsg.reactions[emoji]) targetMsg.reactions[emoji] = [];
          
          const userIdx = targetMsg.reactions[emoji].indexOf(clientRef.userId);
          if (userIdx >= 0) {
            targetMsg.reactions[emoji].splice(userIdx, 1);
          } else {
            targetMsg.reactions[emoji].push(clientRef.userId);
          }

          broadcastToRoom(roomId, {
            type: 'CHAT_REACTION',
            roomId,
            payload: { messageId, reactions: targetMsg.reactions }
          });
        }
        return;
      }

      // Handle Moderation: Lock/Unlock Chat
      if (type === 'TOGGLE_LOCK_CHAT') {
        if (room.hostId !== clientRef.userId) return;
        room.isChatLocked = !room.isChatLocked;

        const sysMsg: ChatMessage = {
          id: `sys-lock-${Date.now()}`,
          roomId,
          userId: 'system',
          userName: 'CineBot 🍿',
          userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          userRole: 'moderator',
          text: room.isChatLocked ? '🔒 O moderador bloqueou o chat da sala.' : '🔓 O moderador desbloqueou o chat da sala.',
          timestamp: Date.now(),
          isSystem: true
        };

        const roomMsgs = chatStore.get(roomId) || [];
        roomMsgs.push(sysMsg);

        broadcastToRoom(roomId, {
          type: 'ROOM_UPDATED',
          roomId,
          payload: { room }
        });
        broadcastToRoom(roomId, {
          type: 'CHAT_MESSAGE',
          roomId,
          payload: sysMsg
        });
        return;
      }

      // Handle Moderation: Mute User
      if (type === 'TOGGLE_MUTE_USER') {
        if (room.hostId !== clientRef.userId) return;
        const { targetUserId } = payload;
        
        const muteIdx = room.mutedUserIds.indexOf(targetUserId);
        if (muteIdx >= 0) {
          room.mutedUserIds.splice(muteIdx, 1);
        } else {
          room.mutedUserIds.push(targetUserId);
        }

        const targetMember = room.members.find(m => m.id === targetUserId);
        const sysMsg: ChatMessage = {
          id: `sys-mute-${Date.now()}`,
          roomId,
          userId: 'system',
          userName: 'CineBot 🍿',
          userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          userRole: 'moderator',
          text: room.mutedUserIds.includes(targetUserId)
            ? `🔇 ${targetMember?.name || 'Um usuário'} foi mutado pelo moderador.`
            : `🔊 ${targetMember?.name || 'Um usuário'} foi desmutado pelo moderador.`,
          timestamp: Date.now(),
          isSystem: true
        };

        const roomMsgs = chatStore.get(roomId) || [];
        roomMsgs.push(sysMsg);

        broadcastToRoom(roomId, {
          type: 'ROOM_UPDATED',
          roomId,
          payload: { room }
        });
        broadcastToRoom(roomId, {
          type: 'CHAT_MESSAGE',
          roomId,
          payload: sysMsg
        });
        return;
      }

      // Handle Moderation: Kick User
      if (type === 'KICK_USER') {
        if (room.hostId !== clientRef.userId) return;
        const { targetUserId } = payload;

        room.members = room.members.filter(m => m.id !== targetUserId);

        // Find connected ws for kicked user and send disconnect notice
        for (const c of clients) {
          if (c.roomId === roomId && c.userId === targetUserId) {
            c.ws.send(JSON.stringify({
              type: 'KICK_USER',
              payload: { message: 'Você foi removido da sala pelo moderador.' }
            }));
          }
        }

        const sysMsg: ChatMessage = {
          id: `sys-kick-${Date.now()}`,
          roomId,
          userId: 'system',
          userName: 'CineBot 🍿',
          userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          userRole: 'moderator',
          text: `🚨 Um usuário foi removido da sala pelo moderador.`,
          timestamp: Date.now(),
          isSystem: true
        };

        const roomMsgs = chatStore.get(roomId) || [];
        roomMsgs.push(sysMsg);

        broadcastToRoom(roomId, {
          type: 'ROOM_UPDATED',
          roomId,
          payload: { room }
        });
        broadcastToRoom(roomId, {
          type: 'CHAT_MESSAGE',
          roomId,
          payload: sysMsg
        });
        return;
      }

      // Handle Floating Reactions Over Video
      if (type === 'FLOATING_REACTION') {
        const { emoji, senderName } = payload;
        broadcastToRoom(roomId, {
          type: 'FLOATING_REACTION',
          roomId,
          payload: {
            id: `react-${Date.now()}-${Math.random()}`,
            emoji: emoji || '🍿',
            senderName: senderName || clientRef.user.name,
            xOffset: Math.floor(Math.random() * 80) + 10
          }
        });
        return;
      }

      // Handle Consensus Pause Voting
      if (type === 'REQUEST_PAUSE_VOTE') {
        // Calculate spectators count in active room
        const activeSpectators = room.members.filter(m => m.role === 'spectator');
        const totalNeeded = Math.max(1, activeSpectators.length);

        const newVote: ConsensusVote = {
          id: `vote-${Date.now()}`,
          requesterId: clientRef.userId,
          requesterName: clientRef.user.name,
          reason: payload.reason || 'Pausa para buscar pipoca/bebida 🍿',
          agreedUserIds: [clientRef.userId], // requester automatically agrees
          totalNeeded,
          active: true,
          timestamp: Date.now()
        };

        room.consensusVote = newVote;

        const sysMsg: ChatMessage = {
          id: `sys-vote-${Date.now()}`,
          roomId,
          userId: 'system',
          userName: 'Votação de Pausa 🍿',
          userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          userRole: 'spectator',
          text: `🙋‍♂️ ${clientRef.user.name} iniciou uma votação para pausar o vídeo: "${newVote.reason}".`,
          timestamp: Date.now(),
          isSystem: true
        };

        const roomMsgs = chatStore.get(roomId) || [];
        roomMsgs.push(sysMsg);

        // Check if consensus is immediately reached (e.g. 1 spectator room)
        if (newVote.agreedUserIds.length >= totalNeeded) {
          room.isPlaying = false;
          room.consensusVote = null;

          const consensusMsg: ChatMessage = {
            id: `sys-consensus-${Date.now()}`,
            roomId,
            userId: 'system',
            userName: 'CineBot 🍿',
            userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
            userRole: 'moderator',
            text: `🎉 Votação Unânime (100% de consenso)! O vídeo foi pausado automaticamente! 🍿`,
            timestamp: Date.now(),
            isSystem: true
          };
          roomMsgs.push(consensusMsg);

          broadcastToRoom(roomId, {
            type: 'SYNC_PAUSE',
            roomId,
            payload: { isPlaying: false, currentTime: room.currentTime }
          });
          broadcastToRoom(roomId, {
            type: 'CHAT_MESSAGE',
            roomId,
            payload: consensusMsg
          });
        }

        broadcastToRoom(roomId, {
          type: 'ROOM_UPDATED',
          roomId,
          payload: { room }
        });
        broadcastToRoom(roomId, {
          type: 'CHAT_MESSAGE',
          roomId,
          payload: sysMsg
        });
        return;
      }

      if (type === 'VOTE_PAUSE') {
        if (!room.consensusVote || !room.consensusVote.active) return;
        const { agree } = payload;

        if (agree) {
          if (!room.consensusVote.agreedUserIds.includes(clientRef.userId)) {
            room.consensusVote.agreedUserIds.push(clientRef.userId);
          }
        }

        // Check 100% consensus condition
        const currentAgreed = room.consensusVote.agreedUserIds.length;
        const needed = room.consensusVote.totalNeeded;

        if (currentAgreed >= needed) {
          // Consensus reached! Automatically pause video.
          room.isPlaying = false;
          const voteReason = room.consensusVote.reason;
          room.consensusVote = null;

          const consensusMsg: ChatMessage = {
            id: `sys-consensus-success-${Date.now()}`,
            roomId,
            userId: 'system',
            userName: 'CineBot 🍿',
            userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
            userRole: 'moderator',
            text: `🎉 CONSENSO ATINGIDO (100%)! Vídeo pausado para: "${voteReason}". Bom intervalo! 🍿`,
            timestamp: Date.now(),
            isSystem: true
          };

          const roomMsgs = chatStore.get(roomId) || [];
          roomMsgs.push(consensusMsg);

          broadcastToRoom(roomId, {
            type: 'SYNC_PAUSE',
            roomId,
            payload: { isPlaying: false, currentTime: room.currentTime }
          });
          broadcastToRoom(roomId, {
            type: 'CHAT_MESSAGE',
            roomId,
            payload: consensusMsg
          });
        }

        broadcastToRoom(roomId, {
          type: 'ROOM_UPDATED',
          roomId,
          payload: { room }
        });
        return;
      }

    } catch (err) {
      console.error('Error handling WebSocket message:', err);
    }
  });

  ws.on('close', () => {
    if (clientRef) {
      clients.delete(clientRef);
      const room = rooms.get(clientRef.roomId);
      if (room) {
        room.members = room.members.filter(m => m.id !== clientRef?.userId);
        if (room.hostId === clientRef.userId || room.members.length === 0) {
          rooms.delete(clientRef.roomId);
          chatStore.delete(clientRef.roomId);
          
          // Broadcast updated room list to all connected devices in real time
          const allRoomsList = Array.from(rooms.values()).map(r => ({
            ...r,
            membersCount: r.members.length,
            thumbnailUrl: getThumbnailForMedia(r.mediaUrl)
          }));
          for (const [cWs] of clients.entries()) {
            if (cWs.readyState === WebSocket.OPEN) {
              cWs.send(JSON.stringify({
                type: 'ROOMS_LIST_UPDATED',
                payload: allRoomsList
              }));
            }
          }
        } else {
          broadcastToRoom(clientRef.roomId, {
            type: 'USER_LEFT',
            roomId: clientRef.roomId,
            payload: {
              userId: clientRef.userId,
              userName: clientRef.user.name,
              members: room.members
            }
          });
        }
      }
    }
  });
});

// Vite & Static file handling
async function startApp() {
  const distPath = path.join(process.cwd(), 'dist');
  let indexPath = path.join(distPath, 'index.html');

  if (!fs.existsSync(indexPath)) {
    console.log('🔄 dist/index.html não encontrado no Render. Compilando o frontend Vite automaticamente...');
    try {
      const { execSync } = await import('child_process');
      execSync('npx vite build', { stdio: 'inherit' });
    } catch (e) {
      console.error('Build error:', e);
    }
  }

  if (fs.existsSync(indexPath)) {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(indexPath);
    });
  } else {
    // Fallback Vite dev middleware if build is unavailable
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`🎬 MovieMates Server running at http://0.0.0.0:${PORT}`);
  });
}

startApp();
