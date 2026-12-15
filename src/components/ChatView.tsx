import { useState, useEffect, useRef, useCallback, memo } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { Camera } from '@capacitor/camera';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { encryptFor, decryptFrom } from '@/lib/crypto';
import {
  BackIcon, SendIcon, PhoneIcon, ImageIcon, MusicIcon,
  TrashIcon, EditIcon, GiftIcon, VerifiedIcon, XIcon,
  PlayIcon, PauseIcon, MicIcon, LockIcon, SearchIcon,
} from '@/components/Icons';
import GiftAnimation, { GiftType } from './GiftAnimation';
import CircleRecorder from './CircleRecorder';

const GIFT_DATA: Record<GiftType, { name: string; price: number; currency: 'leaf' | 'flc' }> = {
  heart: { name: 'Сердце', price: 8, currency: 'leaf' },
  mask: { name: 'Маска', price: 30, currency: 'leaf' },
  crown: { name: 'Корона', price: 60, currency: 'leaf' },
  rose: { name: 'Роза', price: 12, currency: 'leaf' },
  fire: { name: 'Огонь', price: 15, currency: 'leaf' },
  diamond: { name: 'Алмаз', price: 150, currency: 'leaf' },
  headphones: { name: 'Наушники', price: 0.6, currency: 'flc' },
  mic: { name: 'Микрофон', price: 1.5, currency: 'flc' },
  lightstick: { name: 'Палочка', price: 1.3, currency: 'flc' },
  football: { name: 'Мяч', price: 2.0, currency: 'flc' },
  rocket: { name: 'Ракета', price: 2.5, currency: 'flc' },
  crystal: { name: 'Кристалл', price: 3.0, currency: 'flc' },
};

const DECRYPT_ERRORS = ['[нет ключа]', '[не удалось расшифровать]'];
const isDecryptError = (s: string) =>
  DECRYPT_ERRORS.includes(s) || s.startsWith('[не удалось') || s.startsWith('[нет ключа');

// ============================================================
// ЗВУК ОТПРАВКИ (Web Audio API — без файлов)
// ============================================================
function playSendSound() {
  try {
    const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.1);
    setTimeout(() => ctx.close(), 200);
  } catch {}
}

// ============================================================
// АУДИО-ПЛЕЕР
// ============================================================
const CustomAudioPlayer = memo(function CustomAudioPlayer({ url, title }: { url: string; title?: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bars, setBars] = useState<number[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const seed = url.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const arr = Array.from({ length: 32 }, (_, i) => {
      const v = Math.sin(seed * (i + 1) * 0.7) * 0.5 + 0.5;
      return 0.3 + v * 0.7;
    });
    setBars(arr);
  }, [url]);

  const togglePlay = async () => {
    const a = audioRef.current;
    if (!a) return;
    try {
      if (isPlaying) { a.pause(); setIsPlaying(false); }
      else { await a.play(); setIsPlaying(true); }
    } catch {}
  };

  const fmt = (t: number) => {
    if (!t || isNaN(t)) return '0:00';
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };
  const pct = duration ? (progress / duration) * 100 : 0;

  return (
    <div className="flex items-center gap-3 w-64 p-1">
      <audio ref={audioRef} src={url} preload="metadata"
        onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => { setIsPlaying(false); setProgress(0); }}
      />
      <button onClick={togglePlay}
        className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 text-white active:scale-90 transition-transform"
        style={{ background: 'linear-gradient(135deg, #60a5fa, #a855f7)', boxShadow: '0 4px 15px rgba(96,165,250,0.45)' }}
      >
        {isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} className="ml-0.5" />}
      </button>
      <div className="flex-1 min-w-0">
        {title && <p className="text-xs text-white/90 font-medium truncate mb-1.5">{title}</p>}
        <div className="flex items-center gap-[2px] h-8 relative">
          {bars.map((h, i) => (
            <div key={i} className="flex-1 rounded-full transition-all duration-100"
              style={{
                height: `${h * 100}%`,
                background: (i / bars.length) * 100 <= pct
                  ? 'linear-gradient(to top, #60a5fa, #a855f7)'
                  : 'rgba(255,255,255,0.2)',
              }}
            />
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-white/60 mt-1.5">
          <span>{fmt(progress)}</span>
          <span>{fmt(duration)}</span>
        </div>
      </div>
    </div>
  );
});

// ============================================================
// КРУЖОЧЕК — плавное увеличение + перемотка
// ============================================================
const VideoNote = memo(function VideoNote({ url }: { url: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerDownX = useRef<number>(0);
  const pointerMoved = useRef<boolean>(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onLoaded = () => { setIsLoading(false); setDuration(v.duration || 0); };
    const onErr = () => { setHasError(true); setIsLoading(false); };
    v.addEventListener('loadeddata', onLoaded);
    v.addEventListener('error', onErr);
    return () => {
      v.removeEventListener('loadeddata', onLoaded);
      v.removeEventListener('error', onErr);
    };
  }, [url]);

  const togglePlay = async () => {
    const v = videoRef.current;
    if (!v) return;
    try {
      if (isPlaying) { v.pause(); setIsPlaying(false); }
      else { await v.play(); setIsPlaying(true); }
    } catch { setHasError(true); }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (hasError || !duration) return;
    pointerDownX.current = e.clientX;
    pointerMoved.current = false;
    setIsScrubbing(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isScrubbing || !containerRef.current || !videoRef.current || !duration) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (Math.abs(e.clientX - pointerDownX.current) > 5) {
      pointerMoved.current = true;
    }
    const ratio = Math.max(0, Math.min(1, x / rect.width));
    videoRef.current.currentTime = ratio * duration;
    setProgress(ratio * duration);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isScrubbing) {
      setIsScrubbing(false);
      if (pointerMoved.current) {
        // Это была перемотка — не запускаем/не останавливаем
        return;
      }
    }
    togglePlay();
  };

  const pct = duration ? (progress / duration) * 100 : 0;

  return (
    <motion.div
      ref={containerRef}
      animate={{
        scale: isPlaying ? 1.06 : isScrubbing ? 1.04 : 1,
      }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => setIsScrubbing(false)}
      className="relative w-44 h-44 rounded-full overflow-hidden cursor-pointer mb-1.5 border-2 border-white/10 shadow-2xl bg-black flex items-center justify-center no-select"
      style={{ touchAction: 'none' }}
    >
      {!hasError ? (
        <video ref={videoRef} src={url} className="w-full h-full object-cover" preload="metadata" playsInline
          onTimeUpdate={(e) => { if (!isScrubbing) setProgress(e.currentTarget.currentTime); }}
          onEnded={() => { setIsPlaying(false); setProgress(0); }}
        />
      ) : (
        <span className="text-xs text-gray-400">Ошибка видео</span>
      )}

      {/* Круговой прогресс */}
      {!hasError && (
        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="48" fill="none" stroke="url(#vidGrad)" strokeWidth="2.5" strokeLinecap="round"
            strokeDasharray="301.59" strokeDashoffset={301.59 - (301.59 * pct) / 100}
            className="transition-all duration-100 ease-linear"
          />
          <defs>
            <linearGradient id="vidGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {/* Нижняя полоса прогресса (как в Telegram) */}
      {!hasError && duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/40 pointer-events-none">
          <div
            className="h-full transition-all duration-100 ease-linear"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(to right, #60a5fa, #a855f7)',
              boxShadow: '0 0 8px rgba(96,165,250,0.8)',
            }}
          />
        </div>
      )}

      {/* Свечение при воспроизведении */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: [0.4, 0.8, 0.4] }} exit={{ opacity: 0 }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{ boxShadow: '0 0 30px rgba(96,165,250,0.6), inset 0 0 20px rgba(168,85,247,0.3)' }}
          />
        )}
      </AnimatePresence>

      {/* Play / загрузка */}
      {!isPlaying && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
          {isLoading ? (
            <div className="w-10 h-10 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-lg">
              <PlayIcon size={22} className="ml-1 text-white" />
            </div>
          )}
        </div>
      )}

      {/* Время при воспроизведении */}
      {isPlaying && duration > 0 && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] font-bold text-white/90 bg-black/50 px-2 py-0.5 rounded-full backdrop-blur-sm pointer-events-none">
          {Math.floor(progress)}s / {Math.floor(duration)}s
        </div>
      )}
    </motion.div>
  );
});

// ============================================================
// РАЗДЕЛИТЕЛЬ ДАТ
// ============================================================
const DateSeparator = memo(function DateSeparator({ date }: { date: string }) {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let label: string;
  if (d.toDateString() === today.toDateString()) label = 'Сегодня';
  else if (d.toDateString() === yesterday.toDateString()) label = 'Вчера';
  else label = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

  return (
    <div className="flex items-center gap-3 my-4 w-full">
      <div className="flex-1 h-px bg-white/10" />
      <span className="text-[11px] font-semibold text-white/60 bg-white/5 px-3 py-1 rounded-full backdrop-blur-sm border border-white/5">
        {label}
      </span>
      <div className="flex-1 h-px bg-white/10" />
    </div>
  );
});

// ============================================================
// ЛЕТЯЩЕЕ СЕРДЦЕ
// ============================================================
const FlyingHeart = memo(function FlyingHeart({ x, y, onDone }: { x: number; y: number; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 800);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.3, x, y: y - 20 }}
      animate={{ opacity: [0, 1, 1, 0], scale: [0.3, 1.4, 1.8, 2], y: y - 120 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="fixed z-[100000] pointer-events-none text-5xl select-none"
      style={{ left: 0, top: 0 }}
    >
      ❤️
    </motion.div>
  );
});

// ============================================================
// ГАЛЕРЕЯ
// ============================================================
function MediaPicker({ onClose, onSend }: { onClose: () => void; onSend: (files: File[], caption: string) => void }) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<{ file: File; url: string; type: string }[]>([]);
  const [caption, setCaption] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const np = files.map((file) => ({
        file,
        url: URL.createObjectURL(file),
        type: file.type.startsWith('video') ? 'video' : 'image',
      }));
      setPreviews((p) => [...p, ...np]);
      setSelectedFiles((p) => [...p, ...files]);
    }
  };

  const openGallery = async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        const result = await Camera.pickImages({ quality: 80, limit: 10 });
        if (result.photos && result.photos.length > 0) {
          const files = await Promise.all(
            result.photos.map(async (p) => {
              const res = await fetch(p.webPath!);
              const blob = await res.blob();
              return new File([blob], `img_${Date.now()}.${p.format}`, { type: `image/${p.format}` });
            })
          );
          const np = files.map((f) => ({ file: f, url: URL.createObjectURL(f), type: 'image' }));
          setPreviews((p) => [...p, ...np]);
          setSelectedFiles((p) => [...p, ...files]);
        }
      } catch { alert('Ошибка выбора фото'); }
    } else {
      fileInputRef.current?.click();
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[999999] bg-black/60 flex flex-col justify-end" onClick={onClose}
    >
      <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        className="bg-[#17212b] w-full rounded-t-3xl h-[85vh] flex flex-col overflow-hidden shadow-2xl border-t border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 flex justify-between items-center border-b border-white/10">
          <button onClick={onClose} className="text-white p-2 rounded-full hover:bg-white/5 active:scale-90 transition">
            <XIcon size={24} />
          </button>
          <h2 className="text-white font-bold">Выбрать медиа</h2>
          <button onClick={openGallery} className="text-blue-500 p-2 rounded-full hover:bg-blue-500/10 active:scale-90 transition">
            <ImageIcon size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <div className="grid grid-cols-3 gap-1.5">
            {previews.map((p, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="aspect-square bg-black rounded-xl overflow-hidden relative border-2 border-blue-500/50"
              >
                {p.type === 'video'
                  ? <video src={p.url} className="w-full h-full object-cover" />
                  : <img src={p.url} className="w-full h-full object-cover" />}
              </motion.div>
            ))}
            <motion.div whileTap={{ scale: 0.95 }} onClick={openGallery}
              className="aspect-square bg-white/5 flex items-center justify-center cursor-pointer rounded-xl hover:bg-white/10 transition"
            >
              <span className="text-3xl text-white/50">+</span>
            </motion.div>
          </div>
        </div>

        <div className="p-4 border-t border-white/10 flex gap-2">
          <input type="text" value={caption} onChange={(e) => setCaption(e.target.value)}
            placeholder="Подпись..."
            className="flex-1 bg-black/30 text-white px-4 py-3 rounded-xl outline-none text-sm border border-white/10 focus:border-blue-500/50 transition"
          />
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => onSend(selectedFiles, caption)}
            className="p-3 bg-blue-500 rounded-xl text-white shadow-lg shadow-blue-500/30"
          >
            <SendIcon size={20} />
          </motion.button>
        </div>
        <input type="file" ref={fileInputRef} hidden multiple accept="image/*,video/*" onChange={handleFileChange} />
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// ГЛАВНЫЙ КОМПОНЕНТ
// ============================================================
export default function ChatView({ chatId, peer, group, onBack, onCall, onViewProfile }: any) {
  const { user, profile, refreshProfile } = useAuth();

  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [selectedMsg, setSelectedMsg] = useState<any | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [replyTo, setReplyTo] = useState<any | null>(null);
  const [peerStatus, setPeerStatus] = useState('не в сети');
  const [peerLastRead, setPeerLastRead] = useState<string | null>(null);
  const [peerIsTyping, setPeerIsTyping] = useState(false);
  const [reactions, setReactions] = useState<Record<string, any[]>>({});
  const [reactionMenuMsgId, setReactionMenuMsgId] = useState<string | null>(null);

  const [showGiftModal, setShowGiftModal] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [giftType, setGiftType] = useState<GiftType>('heart');
  const [isSendingGift, setIsSendingGift] = useState(false);
  const [giftTab, setGiftTab] = useState<'leaf' | 'flc'>('leaf');
  const [viewingMedia, setViewingMedia] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [showCircleRecorder, setShowCircleRecorder] = useState(false);

  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);

  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [loading, setLoading] = useState(true);

  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [flyingHearts, setFlyingHearts] = useState<{ id: string; x: number; y: number }[]>([]);

  const voiceRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceChunks = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<any>(null);
  const typingTimeoutRef = useRef<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const musicInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const animatedIds = useRef<Set<string>>(new Set());
  const initialScrollDone = useRef(false);
  const userScrolled = useRef(false);

  const isChannel = group?.type === 'channel';
  const isCreator = group?.creator_id === user?.id || group?.my_role === 'owner' || group?.my_role === 'creator';
  const canPost = (!group || !isChannel || isCreator) && !profile?.is_banned;

  // Черновик
  const draftKey = `draft_${chatId || group?.id || 'none'}`;
  useEffect(() => {
    const saved = localStorage.getItem(draftKey);
    if (saved) setInput(saved);
  }, [draftKey]);

  useEffect(() => {
    if (input.trim()) localStorage.setItem(draftKey, input);
    else localStorage.removeItem(draftKey);
  }, [input, draftKey]);

  // "Печатает..." — пишем состояние в realtime
  useEffect(() => {
    if (!user || !chatId || !peer) return;
    const channel = supabase.channel(`typing_${chatId}`, { config: { broadcast: { self: false } } });
    channel
      .on('broadcast', { event: 'typing' }, (payload: any) => {
        if (payload.payload?.userId === peer.id) {
          setPeerIsTyping(true);
          if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
          typingTimeoutRef.current = setTimeout(() => setPeerIsTyping(false), 3000);
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [chatId, user, peer]);

  const broadcastTyping = () => {
    if (!user || !chatId || !peer) return;
    const channel = supabase.channel(`typing_${chatId}`);
    channel.send({ type: 'broadcast', event: 'typing', payload: { userId: user.id } });
  };

  // Статус собеседника
  useEffect(() => {
    if (group || !peer?.last_seen) { if (group) setPeerStatus(''); return; }
    const check = () => {
      const diff = (Date.now() - new Date(peer.last_seen).getTime()) / 1000 / 60;
      if (diff < 5) setPeerStatus('в сети');
      else setPeerStatus(`был(а) в ${new Date(peer.last_seen).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`);
    };
    check();
    const int = setInterval(check, 60000);
    return () => clearInterval(int);
  }, [peer, group]);

  // Загрузка сообщений
  const loadData = useCallback(async () => {
    setLoading(true);
    const query = supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(50);
    if (chatId) query.eq('chat_id', chatId);
    else if (group) query.eq('group_id', group.id);

    const { data, error } = await query;
    if (!error && data) {
      const chrono = [...data].reverse();
      const decryptedData = await Promise.all(
        chrono.map(async (msg) => {
          if (msg.content && !msg.content.startsWith('[ПОДАРОК]:')) {
            try {
              const otherId = msg.sender_id === user?.id ? (group ? group.id : peer?.id) : msg.sender_id;
              if (!group && msg.content.startsWith('enc:')) {
                const dec = await decryptFrom(user!.id, otherId, msg.content);
                if (isDecryptError(dec)) {
                  return { ...msg, content: '', _protected: true };
                }
                return { ...msg, content: dec };
              }
            } catch {}
          }
          return msg;
        })
      );
      setMessages(decryptedData.filter((m) => !m.deleted_for?.includes(user?.id)));

      const msgIds = data.map((m) => m.id);
      if (msgIds.length > 0) {
        const { data: reactData } = await supabase.from('message_reactions').select('*').in('message_id', msgIds);
        if (reactData) {
          const grouped: Record<string, any[]> = {};
          reactData.forEach((r) => {
            if (!grouped[r.message_id]) grouped[r.message_id] = [];
            grouped[r.message_id].push(r);
          });
          setReactions(grouped);
        }
      }
    }
    setLoading(false);
  }, [chatId, group, peer, user]);

  // last_read собеседника
  useEffect(() => {
    if (!chatId || !user) return;
    const loadChat = async () => {
      const { data } = await supabase.from('chats').select('*').eq('id', chatId).maybeSingle();
      if (data) {
        const field = data.user1_id === user.id ? 'last_read_user2' : 'last_read_user1';
        setPeerLastRead(data[field]);
      }
    };
    loadChat();
  }, [chatId, user, messages.length]);

  // Realtime
  useEffect(() => {
    loadData();
    const channel = supabase.channel(`chat_updates_${chatId || group?.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, async (payload) => {
        const isCurrent = chatId
          ? (payload.new as any).chat_id === chatId
          : (payload.new as any).group_id === group?.id;
        if (!isCurrent) return;

        if (payload.eventType === 'INSERT') {
          let newMsg = payload.new as any;
          if (newMsg.content && newMsg.content.startsWith('enc:') && !group) {
            const dec = await decryptFrom(user!.id, newMsg.sender_id === user?.id ? peer?.id : newMsg.sender_id, newMsg.content);
            newMsg.content = isDecryptError(dec) ? '' : dec;
            if (isDecryptError(dec)) newMsg._protected = true;
          }
          setMessages((prev) => prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]);
          if (newMsg.sender_id !== user?.id) playSendSound();
        }
        if (payload.eventType === 'UPDATE') {
          setMessages((prev) => prev.map((m) =>
            m.id === payload.new.id
              ? { ...m, is_deleted: payload.new.is_deleted, content: payload.new.is_deleted ? 'Сообщение удалено' : m.content }
              : m
          ));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'message_reactions' }, (payload) => {
        const r = payload.new as any;
        if (payload.eventType === 'INSERT') {
          setReactions((prev) => ({
            ...prev,
            [r.message_id]: [...(prev[r.message_id] || []).filter((x) => x.user_id !== r.user_id), r],
          }));
        } else if (payload.eventType === 'DELETE') {
          setReactions((prev) => ({
            ...prev,
            [payload.old.message_id]: (prev[payload.old.message_id] || []).filter((x) => x.id !== payload.old.id),
          }));
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [loadData, chatId, group, peer, user]);

  // Скролл вниз при заходе
  useEffect(() => {
    if (loading || messages.length === 0 || initialScrollDone.current) return;
    const el = messagesContainerRef.current;
    if (!el) return;

    let cancelled = false;
    let frames = 0;
    const tick = () => {
      if (cancelled || initialScrollDone.current) return;
      if (userScrolled.current) { initialScrollDone.current = true; return; }
      el.scrollTop = el.scrollHeight;
      frames++;
      if (frames >= 60) { initialScrollDone.current = true; return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => { cancelled = true; };
  }, [loading, messages.length]);

  // Автоскролл при новых
  useEffect(() => {
    if (!initialScrollDone.current) return;
    const el = messagesContainerRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (dist < 200) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages.length]);

  const handleScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(dist > 300 && initialScrollDone.current);
  };

  const handleUserTouch = () => {
    if (initialScrollDone.current) userScrolled.current = true;
  };

  const scrollToBottom = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    setShowScrollBtn(false);
  };

  const handleReact = async (msgId: string, emoji: string) => {
    if (!user) return;
    setReactionMenuMsgId(null);
    const existing = reactions[msgId]?.find((r) => r.user_id === user.id);
    if (existing?.reaction === emoji) {
      await supabase.from('message_reactions').delete().eq('id', existing.id);
    } else {
      await supabase.from('message_reactions').upsert({ message_id: msgId, user_id: user.id, reaction: emoji }, { onConflict: 'message_id,user_id' });
    }
  };

  const handleDoubleTap = (msgId: string, e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const heartId = `h-${Date.now()}`;
    setFlyingHearts((prev) => [...prev, { id: heartId, x: rect.left + rect.width / 2 - 25, y: rect.top }]);
    handleReact(msgId, '❤️');
  };

  const handleSend = async () => {
    if (!input.trim() || !user || !canPost) return;
    const text = input;
    setInput('');
    const currentReply = replyTo;
    setReplyTo(null);

    if (isEditing && selectedMsg) {
      let enc = text;
      if (!group && peer) {
        try {
          const r = await encryptFor(user.id, peer.id, text);
          if (r.startsWith('enc:')) enc = r;
        } catch {}
      }
      await supabase.from('messages').update({ content: enc }).eq('id', selectedMsg.id);
      setIsEditing(false);
      setSelectedMsg(null);
      return;
    }

    let encryptedContent = text;
    if (!group && peer) {
      try {
        const res = await encryptFor(user.id, peer.id, text);
        if (res.startsWith('enc:')) encryptedContent = res;
      } catch {}
    }

    const replyPreview = currentReply
      ? `${currentReply.sender_id === user.id ? 'Вы' : (currentReply.sender_name || 'Собеседник')}: ${currentReply.content?.slice(0, 60) || 'Вложение'}`
      : null;

    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [...prev, {
      id: tempId, sender_id: user.id, content: text, created_at: new Date().toISOString(),
      reply_to_id: currentReply?.id || null, reply_preview: replyPreview,
    }]);

    const { data, error } = await supabase
      .from('messages')
      .insert({
        sender_id: user.id, content: encryptedContent,
        chat_id: group ? null : chatId, group_id: group ? group.id : null,
        reply_to_id: currentReply?.id || null, reply_preview: replyPreview,
      })
      .select()
      .single();

    if (error) {
      alert('Ошибка отправки: ' + error.message);
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    } else if (data) {
      setMessages((prev) => {
        if (prev.some((m) => m.id === data.id)) return prev.filter((m) => m.id !== tempId);
        return prev.map((m) => (m.id === tempId ? { ...data, content: text } : m));
      });
      playSendSound();
    }

    if (chatId && user) {
      const { data: chat } = await supabase.from('chats').select('user1_id').eq('id', chatId).maybeSingle();
      if (chat) {
        const field = chat.user1_id === user.id ? 'last_read_user1' : 'last_read_user2';
        await supabase.from('chats').update({ [field]: new Date().toISOString() }).eq('id', chatId);
      }
    }
  };

  const handleMediaSend = async (files: File[], caption: string) => {
    if (!user || !canPost) return;
    setShowMediaPicker(false);
    for (const file of files) {
      const type = file.type.startsWith('video') ? 'video' : 'image';
      const fileName = `chat_media/${Date.now()}_${Math.random()}.${file.name.split('.').pop() || 'mp4'}`;
      const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
      if (uploadError) continue;
      const { data } = supabase.storage.from('media').getPublicUrl(fileName);
      await supabase.from('messages').insert({
        sender_id: user.id, content: caption.trim() || '',
        media_url: data.publicUrl, media_type: type,
        chat_id: group ? null : chatId, group_id: group ? group.id : null,
      });
    }
  };

  const handleCircleSend = async (file: File) => {
    if (!user || !canPost) return;
    const isMp4 = file.type.includes('mp4');
    const extension = isMp4 ? 'mp4' : 'webm';
    const contentType = isMp4 ? 'video/mp4' : 'video/webm';
    const fileName = `chat_media/${Date.now()}_circle.${extension}`;
    const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file, {
      contentType, cacheControl: '3600', upsert: false,
    });
    if (uploadError) { alert('Ошибка загрузки кружочка'); return; }
    const { data } = supabase.storage.from('media').getPublicUrl(fileName);
    await supabase.from('messages').insert({
      sender_id: user.id, content: '', media_url: data.publicUrl, media_type: 'circle',
      chat_id: group ? null : chatId, group_id: group ? group.id : null,
    });
  };

  const startVoiceRecord = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      voiceRecorderRef.current = recorder;
      voiceChunks.current = [];
      recorder.ondataavailable = (e) => { if (e.data.size > 0) voiceChunks.current.push(e.data); };
      recorder.onstop = async () => {
        const blob = new Blob(voiceChunks.current, { type: 'audio/webm' });
        const file = new File([blob], `voice_${Date.now()}.webm`, { type: 'audio/webm' });
        const fileName = `chat_media/${Date.now()}_voice.webm`;
        const { error } = await supabase.storage.from('media').upload(fileName, file, {
          contentType: 'audio/webm', cacheControl: '3600', upsert: false,
        });
        if (!error) {
          const { data } = supabase.storage.from('media').getPublicUrl(fileName);
          await supabase.from('messages').insert({
            sender_id: user!.id, content: 'Голосовое сообщение',
            media_url: data.publicUrl, media_type: 'audio',
            chat_id: group ? null : chatId, group_id: group ? group.id : null,
          });
        }
        stream.getTracks().forEach((t) => t.stop());
        setIsRecordingVoice(false);
        setRecordingTime(0);
        if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      };
      recorder.start();
      setIsRecordingVoice(true);
      setRecordingTime(0);
      recordingTimerRef.current = setInterval(() => setRecordingTime((t) => t + 1), 1000);
    } catch { alert('Нет доступа к микрофону'); }
  };

  const stopVoiceRecord = () => {
    if (voiceRecorderRef.current && voiceRecorderRef.current.state === 'recording') voiceRecorderRef.current.stop();
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !canPost) return;
    e.target.value = '';
    const fileName = `chat_media/${Date.now()}_${file.name.split('.').pop() || 'mp3'}`;
    const { error } = await supabase.storage.from('media').upload(fileName, file, {
      contentType: file.type || 'audio/mpeg', cacheControl: '3600', upsert: false,
    });
    if (error) { alert('Ошибка загрузки аудио'); return; }
    const { data } = supabase.storage.from('media').getPublicUrl(fileName);
    await supabase.from('messages').insert({
      sender_id: user.id, content: file.name, media_url: data.publicUrl, media_type: 'audio',
      chat_id: group ? null : chatId, group_id: group ? group.id : null,
    });
  };

  const handleSendGift = async () => {
    if (!user || !peer) return;
    setIsSendingGift(true);
    try {
      const giftInfo = GIFT_DATA[giftType];
      const { error } = await supabase.rpc('send_gift_with_balance', {
        p_gift_type: giftType, p_price: giftInfo.price, p_currency: giftInfo.currency,
        p_receiver_id: peer.id, p_message: giftMessage || '', p_chat_id: chatId || null,
      });
      if (error) throw new Error(error.message);
      if (refreshProfile) await refreshProfile();
      setShowGiftModal(false);
      setGiftMessage('');
    } catch (err: any) {
      alert('Ошибка: ' + err.message);
    } finally {
      setIsSendingGift(false);
    }
  };

  const deleteForMe = async () => {
    if (!selectedMsg || !user) return;
    setMessages((prev) => prev.filter((m) => m.id !== selectedMsg.id));
    setSelectedMsg(null);
    await supabase.from('messages').update({ deleted_for: [...(selectedMsg.deleted_for || []), user.id] }).eq('id', selectedMsg.id);
  };

  const deleteForEveryone = async () => {
    if (!selectedMsg) return;
    if (!confirm('Удалить сообщение для всех?')) return;
    setMessages((prev) => prev.map((m) => m.id === selectedMsg.id ? { ...m, is_deleted: true, content: 'Сообщение удалено', media_url: null } : m));
    setSelectedMsg(null);
    await supabase.from('messages').update({ is_deleted: true, content: 'Сообщение удалено', media_url: null }).eq('id', selectedMsg.id);
  };

  const handleCopy = () => {
    if (!selectedMsg) return;
    navigator.clipboard.writeText(selectedMsg.content || '');
    setSelectedMsg(null);
  };

  const handleReply = () => {
    if (!selectedMsg) return;
    setReplyTo(selectedMsg);
    setSelectedMsg(null);
  };

  const searchLower = searchQuery.trim().toLowerCase();
  const isMatch = (msg: any) => searchLower && (msg.content || '').toLowerCase().includes(searchLower);
  const filteredMessages = searchLower ? messages.filter(isMatch) : messages;

  return (
    <div className="flex flex-col h-[100dvh] overflow-hidden" style={{ background: 'var(--app-bg)' }}>
      <AnimatePresence>{showMediaPicker && <MediaPicker onClose={() => setShowMediaPicker(false)} onSend={handleMediaSend} />}</AnimatePresence>
      <AnimatePresence>{showCircleRecorder && <CircleRecorder onClose={() => setShowCircleRecorder(false)} onSend={handleCircleSend} />}</AnimatePresence>

      <AnimatePresence>
        {flyingHearts.map((h) => (
          <FlyingHeart key={h.id} x={h.x} y={h.y} onDone={() => setFlyingHearts((prev) => prev.filter((x) => x.id !== h.id))} />
        ))}
      </AnimatePresence>

      {/* Просмотр медиа */}
      <AnimatePresence>
        {viewingMedia && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[999999] bg-black/95 flex items-center justify-center" onClick={() => setViewingMedia(null)}
          >
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => setViewingMedia(null)}
              className="absolute top-6 right-6 p-3 bg-white/10 rounded-full text-white z-50 border border-white/10 hover:bg-white/20 transition"
            >
              <XIcon size={24} />
            </motion.button>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              className="w-full h-full flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}
            >
              {mediaType === 'video'
                ? <video src={viewingMedia} controls autoPlay className="w-full max-h-full object-contain rounded-2xl" />
                : <img src={viewingMedia} className="w-full max-h-full object-contain rounded-2xl" />}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Шапка */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-white/5 bg-[#0b0b0d]/95 backdrop-blur-xl z-30 sticky top-0 flex-shrink-0">
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="p-2 rounded-full text-white">
          <BackIcon size={24} />
        </motion.button>

        {showSearch ? (
          <div className="flex-1 flex items-center gap-2 mx-2 bg-white/5 rounded-xl px-3 py-1.5">
            <SearchIcon size={18} className="text-gray-400" />
            <input
              ref={searchInputRef} type="text" value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск в чате..." autoFocus
              className="flex-1 bg-transparent text-white outline-none text-sm"
            />
            <button onClick={() => { setShowSearch(false); setSearchQuery(''); }} className="text-gray-400 hover:text-white">
              <XIcon size={18} />
            </button>
          </div>
        ) : (
          <div onClick={() => onViewProfile(group ? group.id : peer?.id, !!group)} className="flex flex-col items-center cursor-pointer">
            <div className="w-10 h-10 rounded-full overflow-hidden mb-1 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md ring-2 ring-white/10">
              {(group ? group.avatar_url : peer?.avatar_url)
                ? <img src={group ? group.avatar_url : peer.avatar_url} className="w-full h-full object-cover" />
                : (group ? group.name?.[0] : peer?.display_name?.[0] || 'U')}
            </div>
            <div className="flex items-center gap-1">
              <p className="font-semibold text-[14px] leading-tight text-white max-w-[180px] truncate">{group ? group.name : peer?.display_name || 'Пользователь'}</p>
              {peer?.badge_type && peer.badge_type !== 'none' && <VerifiedIcon size={14} type={peer.badge_type} />}
            </div>
            {!group && (
              <motion.p
                key={peerIsTyping ? 'typing' : peerStatus}
                initial={{ opacity: 0.5 }} animate={{ opacity: 1 }}
                className={`text-[10px] font-medium ${peerIsTyping ? 'text-blue-400' : peerStatus === 'в сети' ? 'text-green-500' : 'text-gray-400'}`}
              >
                {peerIsTyping ? 'печатает...' : peerStatus}
              </motion.p>
            )}
          </div>
        )}

        <div className="flex items-center gap-1">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowSearch(!showSearch)} className="p-2 rounded-full text-blue-500">
            <SearchIcon size={22} />
          </motion.button>
          {!group && peer?.id !== user?.id
            ? <motion.button whileTap={{ scale: 0.9 }} onClick={() => onCall(peer)} className="p-2 rounded-full text-blue-500"><PhoneIcon size={22} /></motion.button>
            : null}
        </div>
      </div>

      {/* Лента */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        onTouchStart={handleUserTouch}
        onMouseDown={handleUserTouch}
        className="flex-1 overflow-y-auto overflow-x-hidden p-4 relative no-select"
        onClick={() => setReactionMenuMsgId(null)}
      >
        {loading && messages.length === 0 && (
          <div className="flex flex-col gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'} animate-pulse`}>
                <div className={`h-12 rounded-3xl bg-white/5 ${i % 2 === 0 ? 'w-48' : 'w-32'}`} />
              </div>
            ))}
          </div>
        )}

        {!loading && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-8">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <SendIcon size={40} className="text-white/30" />
            </div>
            <p className="text-white/70 font-medium">Нет сообщений</p>
            <p className="text-white/40 text-sm mt-1">Начните переписку — отправьте первое сообщение</p>
          </div>
        )}

        <div className="flex flex-col gap-2 relative z-10 w-full">
          {filteredMessages.map((msg, idx) => {
            const isMe = msg.sender_id === user?.id;
            const isGift = msg.content?.startsWith('[ПОДАРОК]:');
            let giftData: any = null;
            if (isGift) { const p = msg.content.split(':'); giftData = { type: p[1], price: p[2], text: p[3] }; }

            const msgReacts = reactions[msg.id] || [];
            const groupedReacts = msgReacts.reduce((acc, r) => {
              if (!acc[r.reaction]) acc[r.reaction] = [];
              acc[r.reaction].push(r);
              return acc;
            }, {} as Record<string, any[]>);
            const myReaction = msgReacts.find((r) => r.user_id === user?.id)?.reaction;

            const time = msg.created_at
              ? new Date(msg.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
              : '';

            const prevMsg = idx > 0 ? filteredMessages[idx - 1] : null;
            const prevDate = prevMsg ? new Date(prevMsg.created_at).toDateString() : null;
            const currDate = msg.created_at ? new Date(msg.created_at).toDateString() : null;
            const showDate = currDate && currDate !== prevDate;

            const isFirstInGroup = !prevMsg || prevMsg.sender_id !== msg.sender_id ||
              (new Date(msg.created_at).getTime() - new Date(prevMsg.created_at).getTime() > 60000);

            const nextMsg = idx < filteredMessages.length - 1 ? filteredMessages[idx + 1] : null;
            const isLastInGroup = !nextMsg || nextMsg.sender_id !== msg.sender_id ||
              (new Date(nextMsg.created_at).getTime() - new Date(msg.created_at).getTime() > 60000);

            const isRead = !group && chatId && peerLastRead && msg.created_at <= peerLastRead;

            const matched = searchLower && isMatch(msg);

            const shouldAnimate = !animatedIds.current.has(msg.id);
            if (shouldAnimate) animatedIds.current.add(msg.id);

            const groupGap = isFirstInGroup ? 'mt-3' : 'mt-1';

            return (
              <div key={msg.id} className="w-full">
                {showDate && <DateSeparator date={msg.created_at} />}

                <motion.div
                  initial={shouldAnimate ? { opacity: 0, y: 8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} relative group ${groupGap} w-full`}
                >
                  {isGift ? (
                    <div className="max-w-[80%] rounded-3xl p-4 shadow-xl border border-yellow-500/30 flex flex-col items-center bg-gradient-to-br from-yellow-900/40 to-black/40">
                      <GiftAnimation type={giftData?.type as GiftType} size={100} isStatic={false} />
                      <p className="text-white font-bold mt-2 text-center text-sm">Вам отправили подарок!</p>
                      <p className="text-yellow-500 font-bold text-xs">
                        {giftData?.price} {GIFT_DATA[giftData?.type as GiftType]?.currency === 'leaf' ? '🍃' : 'FLC'}
                      </p>
                      {giftData?.text && <p className="text-gray-300 text-xs mt-1 italic text-center">"{giftData.text}"</p>}
                      {time && <p className="text-[10px] text-white/40 mt-1">{time}</p>}
                    </div>
                  ) : (
                    <div className="relative group max-w-[85%]">
                      <div
                        onContextMenu={(e) => { e.preventDefault(); setReactionMenuMsgId(msg.id); }}
                        onDoubleClick={(e) => handleDoubleTap(msg.id, e)}
                        className={`w-fit rounded-2xl shadow-lg relative my-0.5 overflow-hidden transition-all ${
                          isMe
                            ? 'rounded-br-md bg-gradient-to-br from-blue-500 to-indigo-600 text-white ml-auto'
                            : 'rounded-bl-md bg-[#1c1c1e] text-white border border-white/5'
                        } ${
                          msg.media_type === 'image' || msg.media_type === 'video' || msg.media_type === 'circle' || msg.media_type === 'audio'
                            ? 'p-1.5' : 'px-4 py-2.5'
                        } ${msg.is_deleted ? 'italic opacity-50' : ''} ${
                          matched ? 'ring-2 ring-yellow-400/50' : ''
                        }`}
                      >
                        {msg.reply_preview && (
                          <div className={`mb-2 pl-2 border-l-2 ${isMe ? 'border-white/50' : 'border-blue-400/60'} py-0.5`}>
                            <p className={`text-[11px] font-semibold ${isMe ? 'text-white/80' : 'text-blue-400'}`}>Ответ</p>
                            <p className={`text-[12px] truncate max-w-[220px] ${isMe ? 'text-white/70' : 'text-white/60'}`}>{msg.reply_preview}</p>
                          </div>
                        )}

                        {msg.media_type === 'image' && msg.media_url && (
                          <img src={msg.media_url} loading="lazy"
                            className="rounded-xl max-w-full max-h-60 object-cover cursor-pointer"
                            onClick={() => { setViewingMedia(msg.media_url); setMediaType('image'); }}
                          />
                        )}

                        {msg.media_type === 'video' && msg.media_url && (
                          <div className="relative cursor-pointer" onClick={() => { setViewingMedia(msg.media_url); setMediaType('video'); }}>
                            <video src={msg.media_url} className="rounded-xl max-w-full max-h-60 object-cover" />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-xl">
                              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md border border-white/20">▶</div>
                            </div>
                          </div>
                        )}

                        {msg.media_type === 'circle' && msg.media_url && <VideoNote url={msg.media_url} />}

                        {msg.media_type === 'audio' && msg.media_url && (
                          <div className="p-1">
                            <CustomAudioPlayer url={msg.media_url} title={msg.content} />
                          </div>
                        )}

                        {msg._protected && (
                          <div className="flex items-center gap-2 opacity-70 py-0.5">
                            <LockIcon size={14} className="text-white/50" />
                            <span className="text-[13px] italic text-white/70">Защищённое сообщение</span>
                          </div>
                        )}

                        {!msg._protected && msg.content && msg.media_type !== 'audio' && (
                          <p className={`break-words break-all text-[15px] leading-relaxed ${
                            msg.media_type === 'image' || msg.media_type === 'video' || msg.media_type === 'circle'
                              ? 'px-2 pt-1 pb-0.5' : ''
                          }`}>
                            {msg.content}
                            {isLastInGroup && time && (
                              <span className={`text-[10px] ml-1.5 ${isMe ? 'text-white/60' : 'text-white/40'}`}>
                                {time}
                                {isMe && !group && (
                                  <span className={`ml-1 ${isRead ? 'text-blue-200' : 'text-white/60'}`}>
                                    {isRead ? '✓✓' : '✓'}
                                  </span>
                                )}
                              </span>
                            )}
                          </p>
                        )}
                      </div>

                      {Object.keys(groupedReacts).length > 0 && (
                        <div className={`flex flex-wrap gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                          {Object.entries(groupedReacts).map(([emoji, users]) => (
                            <motion.button key={emoji} whileTap={{ scale: 0.9 }}
                              onClick={(e) => { e.stopPropagation(); handleReact(msg.id, emoji); }}
                              className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border transition-all ${
                                myReaction === emoji
                                  ? 'bg-blue-500/20 border-blue-500/50 text-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.4)]'
                                  : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                              }`}
                            >
                              <span>{emoji}</span>
                              {users.length > 1 && <span className="font-bold">{users.length}</span>}
                            </motion.button>
                          ))}
                        </div>
                      )}

                      <AnimatePresence>
                        {reactionMenuMsgId === msg.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.85, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.85, y: 10 }}
                            className={`absolute z-50 ${isMe ? 'right-0 -top-16' : 'left-0 -top-16'} flex items-center gap-1 bg-[#2a2a2a]/95 backdrop-blur-md border border-white/10 p-1.5 rounded-2xl shadow-2xl`}
                          >
                            {['👍', '❤️', '🔥', '😂', '😢'].map((emoji) => (
                              <button key={emoji} onClick={(e) => { e.stopPropagation(); handleReact(msg.id, emoji); }}
                                className="text-2xl p-1 rounded-xl transition-transform hover:scale-110 active:scale-90"
                              >
                                {emoji}
                              </button>
                            ))}
                            <div className="w-px h-6 bg-white/20 mx-1" />
                            <button onClick={(e) => { e.stopPropagation(); setSelectedMsg(msg); setReactionMenuMsgId(null); }}
                              className="text-gray-300 hover:text-white px-2 text-sm font-medium transition"
                            >
                              Ещё
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </motion.div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Кнопка скролла вниз */}
      <AnimatePresence>
        {showScrollBtn && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            onClick={scrollToBottom}
            className="fixed bottom-24 right-4 z-40 w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/40 flex items-center justify-center text-white active:scale-90 transition-transform"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M19 12l-7 7-7-7" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Меню действий */}
      <AnimatePresence>
        {selectedMsg && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={() => setSelectedMsg(null)}
          >
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="rounded-3xl p-2 w-full max-w-xs bg-[#1c1c1e] border border-white/10 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button onClick={handleReply} className="w-full flex items-center gap-3 p-4 text-white hover:bg-white/5 rounded-2xl transition">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 17 4 12 9 7" /><path d="M20 18v-2a4 4 0 0 0-4-4H4" />
                </svg>
                Ответить
              </button>
              {selectedMsg.content && (
                <button onClick={handleCopy} className="w-full flex items-center gap-3 p-4 text-white hover:bg-white/5 rounded-2xl transition">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  Копировать
                </button>
              )}
              {selectedMsg.sender_id === user?.id && !selectedMsg.is_deleted && (
                <button onClick={() => { setIsEditing(true); setInput(selectedMsg.content); setSelectedMsg(null); }}
                  className="w-full flex items-center gap-3 p-4 text-white hover:bg-white/5 rounded-2xl transition">
                  <EditIcon size={20} /> Изменить
                </button>
              )}
              <button onClick={deleteForMe} className="w-full flex items-center gap-3 p-4 text-red-500 hover:bg-white/5 rounded-2xl transition">
                <TrashIcon size={20} /> Удалить у себя
              </button>
              {selectedMsg.sender_id === user?.id && !selectedMsg.is_deleted && (
                <button onClick={deleteForEveryone} className="w-full flex items-center gap-3 p-4 text-red-600 hover:bg-white/5 rounded-2xl transition">
                  <TrashIcon size={20} /> Удалить у всех
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Магазин подарков */}
      <AnimatePresence>
        {showGiftModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md"
            onClick={() => setShowGiftModal(false)}
          >
            <motion.div initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              className="rounded-3xl p-6 w-full max-w-sm bg-[#0f0f11] border border-white/10 shadow-2xl flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-black text-white">Магазин</h2>
                <button onClick={() => setShowGiftModal(false)} className="p-2 bg-white/5 rounded-full text-gray-400 hover:text-white transition">
                  <XIcon size={20} />
                </button>
              </div>

              <div className="flex justify-center gap-3 mb-4 text-xs">
                <div className="px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 font-bold">
                  🍃 {Number(profile?.leaf_balance ?? 0).toLocaleString()}
                </div>
                <div className="px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-bold">
                  FLC {Number(profile?.flc_balance ?? 0).toFixed(2)}
                </div>
              </div>

              <div className="flex gap-2 p-1.5 bg-black/40 rounded-2xl mb-6 border border-white/5">
                <button onClick={() => setGiftTab('leaf')}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    giftTab === 'leaf' ? 'bg-[#1c1c1e] text-green-400 border border-white/5' : 'text-gray-500'
                  }`}>
                  За листики 🍃
                </button>
                <button onClick={() => setGiftTab('flc')}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    giftTab === 'flc' ? 'bg-[#1c1c1e] text-blue-400 border border-white/5' : 'text-gray-500'
                  }`}>
                  Flux Coin (FLC)
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-6 overflow-y-auto p-1">
                {(Object.keys(GIFT_DATA) as GiftType[]).filter((id) => GIFT_DATA[id].currency === giftTab).map((g) => {
                  const giftInfo = GIFT_DATA[g];
                  const isSelected = giftType === g;
                  return (
                    <motion.div key={g} onClick={() => setGiftType(g)}
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      className={`relative p-3 rounded-2xl cursor-pointer border-2 flex flex-col items-center justify-between transition-all ${
                        isSelected ? 'border-blue-500 bg-blue-500/10' : 'border-white/5 bg-[#1a1a1c] hover:bg-[#222]'
                      }`}
                    >
                      <div className="w-20 h-20 flex items-center justify-center mb-2">
                        <GiftAnimation type={g} size={70} isStatic={true} />
                      </div>
                      <div className="text-center w-full">
                        <p className="text-xs font-bold text-white mb-1">{giftInfo.name}</p>
                        <p className={`text-[11px] font-black px-2 py-0.5 rounded-full inline-block ${
                          giftInfo.currency === 'flc' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'
                        }`}>
                          {giftInfo.price} {giftInfo.currency === 'flc' ? 'FLC' : '🍃'}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-auto">
                <input type="text" value={giftMessage} onChange={(e) => setGiftMessage(e.target.value)}
                  placeholder="Добавить пожелание..."
                  className="w-full p-4 rounded-2xl outline-none bg-black/40 mb-4 text-sm text-white border border-white/10 focus:border-white/30 transition"
                />
                <button onClick={handleSendGift} disabled={isSendingGift}
                  className={`w-full py-4 rounded-2xl font-black text-white text-lg disabled:opacity-50 transition-all shadow-xl ${
                    GIFT_DATA[giftType]?.currency === 'flc'
                      ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/20'
                      : 'bg-green-600 hover:bg-green-500 shadow-green-500/20'
                  }`}
                >
                  {isSendingGift ? 'Отправка...' : `Отправить ${GIFT_DATA[giftType]?.price} ${GIFT_DATA[giftType]?.currency === 'flc' ? 'FLC' : '🍃'}`}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Превью ответа */}
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden flex-shrink-0 bg-[#0b0b0d] border-t border-white/5"
          >
            <div className="px-3 py-2 flex items-center gap-2">
              <div className="w-1 h-8 bg-blue-500 rounded-full" />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-bold text-blue-400">Ответ</p>
                <p className="text-xs text-white/60 truncate">{replyTo.content?.slice(0, 60) || 'Вложение'}</p>
              </div>
              <button onClick={() => setReplyTo(null)} className="p-1.5 rounded-full bg-white/5 text-white/70 hover:bg-white/10">
                <XIcon size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Панель ввода */}
      <div className="p-3 pb-safe bg-[#0b0b0d]/95 backdrop-blur-xl border-t border-white/5 flex-shrink-0 relative">
        <AnimatePresence>
          {isRecordingVoice && (
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
              className="absolute -top-12 left-1/2 -translate-x-1/2 bg-red-500 text-white px-4 py-1.5 rounded-full flex items-center gap-2 shadow-lg"
            >
              <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              <span className="text-sm font-bold tabular-nums">00:{recordingTime.toString().padStart(2, '0')}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {profile?.is_banned ? (
          <div className="text-center p-3 bg-red-500/10 rounded-2xl border border-red-500/20">
            <p className="text-sm text-red-400 font-bold flex items-center justify-center gap-2">
              <LockIcon size={16} /> Вы заблокированы и не можете писать.
            </p>
          </div>
        ) : canPost ? (
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center bg-[#1c1c1e] rounded-2xl px-1 border border-white/5 focus-within:border-blue-500/50 transition-all min-w-0">
              <button onClick={() => setShowMediaPicker(true)} className="p-2 flex-shrink-0 text-gray-400 hover:text-white rounded-full transition">
                <ImageIcon size={20} />
              </button>
              <button onClick={() => setShowCircleRecorder(true)} className="p-2 flex-shrink-0 text-gray-400 hover:text-white rounded-full transition">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </button>
              <button onClick={() => musicInputRef.current?.click()} className="p-2 flex-shrink-0 text-gray-400 hover:text-white rounded-full transition">
                <MusicIcon size={20} />
              </button>
              <input type="file" ref={musicInputRef} hidden accept="audio/*" onChange={handleAudioUpload} />

              <input
                type="text"
                value={input}
                onChange={(e) => { setInput(e.target.value); broadcastTyping(); }}
                placeholder={isEditing ? "Редактирование..." : "Сообщение..."}
                className="flex-1 bg-transparent text-white px-1 py-2 outline-none text-[15px] min-w-0"
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              />

              {!group && peer?.id !== user?.id && (
                <button onClick={() => setShowGiftModal(true)} className="p-2 flex-shrink-0 text-gray-400 hover:text-yellow-400 rounded-full transition">
                  <GiftIcon size={20} />
                </button>
              )}
            </div>

            <button
              onClick={isRecordingVoice ? stopVoiceRecord : startVoiceRecord}
              className={`p-3 rounded-full flex-shrink-0 transition-all ${isRecordingVoice ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-400'}`}
            >
              {isRecordingVoice ? <div className="w-4 h-4 bg-white rounded-sm" /> : <MicIcon size={20} />}
            </button>

            <button
              onClick={handleSend}
              className={`p-3 rounded-full text-white transition-all flex-shrink-0 ${
                input.trim() ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/30' : 'bg-gray-800 text-gray-500'
              }`}
            >
              <SendIcon size={20} />
            </button>
          </div>
        ) : (
          <div className="text-center p-3">
            <p className="text-sm text-gray-400 font-medium">Только администраторы могут писать в этот канал</p>
          </div>
        )}
      </div>
    </div>
  );
        }
