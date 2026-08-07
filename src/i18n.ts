export type Language = 'pt' | 'en' | 'es';

export const translations = {
  pt: {
    // Header & Navigation
    home: 'Inicial',
    friends: 'Amigos',
    profile: 'Perfil',
    createRoom: 'Criar Sala',
    cineAI: 'CineAI',
    leaveRoom: 'Sair da Sala',
    loginRegister: 'Entrar / Cadastrar',
    hostMode: '👑 Modo Anfitrião (Controle Total)',
    spectatorMode: '🍿 Modo Espectador Sincronizado',

    // Home & Dashboard
    featuredRooms: 'Salas de Exibição em Destaque',
    createWatchParty: 'Criar Sala de Exibição',
    createPartyDesc: 'Assista filmes, séries ou transmissões ao vivo em grupo com seus amigos',
    newRoom: 'Nova Sala',
    publicRooms: 'Salas Públicas',
    privateRoom: 'Sala Privada',
    joinRoom: 'Entrar na Sala',
    membersCount: 'participantes',
    requestToJoin: 'Solicitar Entrada',

    // Cutscene & Quiz
    cutsceneSubtitle: 'MOVIEMATES APRESENTA',
    cutsceneDesc: 'Sua experiência definitiva de Watch Party, Cinema em Grupo e Reações em Tempo Real! 🍿✨',
    cutsceneFeature1Title: 'Transmissão Sincronizada',
    cutsceneFeature1Desc: 'Assista filmes e vídeos com controle total do anfitrião',
    cutsceneFeature2Title: 'Reações Flutuantes no Vídeo',
    cutsceneFeature2Desc: 'Emojis animados subindo na tela em tempo real',
    startQuiz: 'Iniciar Quiz de Onboarding 🍿',

    quizTitle: 'Quiz MovieMates 🎬',
    quizSubtitle: 'Descubra seu perfil cinemático',
    questionCount: 'Pergunta {current} de {total}',
    quizDoneTitle: 'Quiz Concluído! 🎉',
    yourRank: 'Seu Rank:',
    chooseAvatar: 'Escolha seu Avatar de Cinéfilo:',
    enterName: 'Seu Nome ou Apelido no MovieMates:',
    enterBio: 'Sua Frase de Apresentação (Bio):',
    saveAndEnter: 'Salvar Perfil e Entrar no MovieMates ✨',

    // Profile Modal
    profileTitle: 'Meu Perfil de Cinéfilo',
    profileSubtitle: 'Configure suas informações públicas, idioma e foto',
    vipHost: 'Anfitrião VIP',
    memberRole: 'Membro MovieMates',
    friendCode: 'Código de Amigo:',
    changePhoto: 'Alterar Foto de Perfil',
    accountInfo: 'Informações da Conta',
    displayName: 'Nome de Exibição',
    bioLabel: 'Biografia / Status do Perfil',
    languageSection: 'Idioma do Aplicativo',
    colorPaletteSection: 'Paleta de Cores do App',
    saveChanges: 'Salvar Alterações',
    cancel: 'Cancelar',

    // Video Player & Reactions
    videoPaused: 'Vídeo Pausado',
    videoPausedMod: 'Você é o Moderador. Clique em Play para dar continuidade.',
    videoPausedSpec: 'Aguardando o Moderador reproduzir ou consenso dos espectadores.',
    changeVideo: 'Trocar Vídeo',
    moderatorControl: 'Controle do Moderador',
    requestPause: 'Pedir para Pausar 🍿',
    reactOnScreen: 'Reagir na tela:',

    // AI & Features
    aiTitle: 'CineAI Assistant 🤖✨',
    aiSubtitle: 'Recomendações inteligentes de filmes para assistir em grupo',
    aiQuestion: 'Qual é o clima da maratona hoje?',
    useInRoom: 'Usar na Sala',
  },

  en: {
    // Header & Navigation
    home: 'Home',
    friends: 'Friends',
    profile: 'Profile',
    createRoom: 'Create Room',
    cineAI: 'CineAI',
    leaveRoom: 'Leave Room',
    loginRegister: 'Sign In / Register',
    hostMode: '👑 Host Mode (Full Control)',
    spectatorMode: '🍿 Synchronized Spectator Mode',

    // Home & Dashboard
    featuredRooms: 'Featured Watch Rooms',
    createWatchParty: 'Create Watch Party',
    createPartyDesc: 'Watch movies, shows or live streams together with friends',
    newRoom: 'New Room',
    publicRooms: 'Public Rooms',
    privateRoom: 'Private Room',
    joinRoom: 'Join Room',
    membersCount: 'members',
    requestToJoin: 'Request to Join',

    // Cutscene & Quiz
    cutsceneSubtitle: 'MOVIEMATES PRESENTS',
    cutsceneDesc: 'Your ultimate Watch Party, Group Cinema & Real-time Reactions experience! 🍿✨',
    cutsceneFeature1Title: 'Synchronized Streaming',
    cutsceneFeature1Desc: 'Watch movies and videos with full host playback control',
    cutsceneFeature2Title: 'Floating Video Reactions',
    cutsceneFeature2Desc: 'Animated emojis floating on screen in real-time',
    startQuiz: 'Start Onboarding Quiz 🍿',

    quizTitle: 'MovieMates Quiz 🎬',
    quizSubtitle: 'Discover your movie persona',
    questionCount: 'Question {current} of {total}',
    quizDoneTitle: 'Quiz Completed! 🎉',
    yourRank: 'Your Rank:',
    chooseAvatar: 'Choose your Movie Avatar:',
    enterName: 'Your Name or Nickname in MovieMates:',
    enterBio: 'Your Bio / Status Phrase:',
    saveAndEnter: 'Save Profile & Enter MovieMates ✨',

    // Profile Modal
    profileTitle: 'My Movie Profile',
    profileSubtitle: 'Customize your public info, language and photo',
    vipHost: 'VIP Host',
    memberRole: 'MovieMates Member',
    friendCode: 'Friend Code:',
    changePhoto: 'Change Profile Photo',
    accountInfo: 'Account Information',
    displayName: 'Display Name',
    bioLabel: 'Bio / Profile Status',
    languageSection: 'App Language',
    colorPaletteSection: 'App Color Palette',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',

    // Video Player & Reactions
    videoPaused: 'Video Paused',
    videoPausedMod: 'You are the Host. Click Play to resume video.',
    videoPausedSpec: 'Waiting for Host to play or consensus pause.',
    changeVideo: 'Change Video',
    moderatorControl: 'Host Control',
    requestPause: 'Request Pause 🍿',
    reactOnScreen: 'React on screen:',

    // AI & Features
    aiTitle: 'CineAI Assistant 🤖✨',
    aiSubtitle: 'Intelligent movie recommendations for group watching',
    aiQuestion: 'What is the marathon mood today?',
    useInRoom: 'Use in Room',
  },

  es: {
    // Header & Navigation
    home: 'Inicio',
    friends: 'Amigos',
    profile: 'Perfil',
    createRoom: 'Crear Sala',
    cineAI: 'CineAI',
    leaveRoom: 'Salir de la Sala',
    loginRegister: 'Iniciar Sesión / Registro',
    hostMode: '👑 Modo Anfitrión (Control Total)',
    spectatorMode: '🍿 Modo Espectador Sincronizado',

    // Home & Dashboard
    featuredRooms: 'Salas de Cine Destacadas',
    createWatchParty: 'Crear Sala de Cine',
    createPartyDesc: 'Mira películas, series o transmisiones en vivo con tus amigos',
    newRoom: 'Nueva Sala',
    publicRooms: 'Salas Públicas',
    privateRoom: 'Sala Privada',
    joinRoom: 'Unirse a la Sala',
    membersCount: 'miembros',
    requestToJoin: 'Solicitar Entrada',

    // Cutscene & Quiz
    cutsceneSubtitle: 'MOVIEMATES PRESENTA',
    cutsceneDesc: '¡Tu experiencia definitiva de Watch Party, Cine en Grupo y Reacciones en Vivo! 🍿✨',
    cutsceneFeature1Title: 'Transmisión Sincronizada',
    cutsceneFeature1Desc: 'Mira películas y videos con control total del anfitrión',
    cutsceneFeature2Title: 'Reacciones Flotantes en Video',
    cutsceneFeature2Desc: 'Emojis animados flotando en pantalla en tiempo real',
    startQuiz: 'Iniciar Cuestionario 🍿',

    quizTitle: 'Cuestionario MovieMates 🎬',
    quizSubtitle: 'Descubre tu perfil de cine',
    questionCount: 'Pregunta {current} de {total}',
    quizDoneTitle: '¡Cuestionario Completado! 🎉',
    yourRank: 'Tu Rango:',
    chooseAvatar: 'Elige tu Avatar de Cine:',
    enterName: 'Tu Nombre o Apodo en MovieMates:',
    enterBio: 'Tu Biografía / Frase de Estado:',
    saveAndEnter: 'Guardar Perfil y Entrar a MovieMates ✨',

    // Profile Modal
    profileTitle: 'Mi Perfil de Cine',
    profileSubtitle: 'Personaliza tu información pública, idioma y foto',
    vipHost: 'Anfitrión VIP',
    memberRole: 'Miembro MovieMates',
    friendCode: 'Código de Amigo:',
    changePhoto: 'Cambiar Foto de Perfil',
    accountInfo: 'Información de la Cuenta',
    displayName: 'Nombre de Pantalla',
    bioLabel: 'Biografía / Estado de Perfil',
    languageSection: 'Idioma de la Aplicación',
    colorPaletteSection: 'Paleta de Colores de la App',
    saveChanges: 'Guardar Cambios',
    cancel: 'Cancelar',

    // Video Player & Reactions
    videoPaused: 'Video Pausado',
    videoPausedMod: 'Eres el Anfitrión. Haz clic en Play para reanudar.',
    videoPausedSpec: 'Esperando que el Anfitrión reanude o consenso.',
    changeVideo: 'Cambiar Video',
    moderatorControl: 'Control del Anfitrión',
    requestPause: 'Pedir Pausa 🍿',
    reactOnScreen: 'Reaccionar en pantalla:',

    // AI & Features
    aiTitle: 'Asistente CineAI 🤖✨',
    aiSubtitle: 'Recomendaciones inteligentes de películas para grupos',
    aiQuestion: '¿Cuál es el ambiente del maratón hoy?',
    useInRoom: 'Usar en la Sala',
  }
};
