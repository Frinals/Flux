import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import {
  XIcon, VerifiedIcon, ChatIcon, PlusIcon, LockIcon, PlayIcon, PauseIcon,
} from '@/components/Icons';
import { motion, AnimatePresence } from 'framer-motion';
import FlcCard from './FlcCard';

const BAN_OPTIONS: { id: string; label: string; days?: number; forever?: boolean }[] = [
  { id: '1d', label: '1 день', days: 1 },
  { id: '15d', label: '15 дней', days: 15 },
  { id: '30d', label: '30 дней', days: 30 },
  { id: '1y', label: '1 год', days: 365 },
  { id: 'forever', label: 'Навсегда', forever: true },
];

export default function UserProfileModal({ profileId, onClose, onOpenChat }: any) {
  const { user } = useAuth();

  const [profile, setProfile] = useState<any>(null);
  const [myIsAdmin, setMyIsAdmin] = useState(false);
  const [posts, setPosts] = useState<any[]>([]);
  const [isContact, setIsContact] = useState(false);
  const [loading, setLoading] = useState(true);

  // Музыка
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Админка
  const [showBanModal, setShowBanModal] = useState(false);
  const [banDuration, setBanDuration] = useState('1d');
  const [banReason, setBanReason] = useState('Нарушение правил конфиденциальности');
  const [isProcessing, setIsProcessing] = useState(false);

  const isMe = user?.id === profileId;

  // ============================================
  // Загрузка профиля + проверка "я админ?" напрямую из БД
  // ============================================
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);

      // Целевой профиль
      const { data: target } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', profileId)
        .maybeSingle();

      if (!cancelled && target) setProfile(target);

      // Посты
      const { data: postsData } = await supabase
        .from('user_posts')
        .select('*')
        .eq('user_id', profileId)
        .order('created_at', { ascending: false });
      if (!cancelled && postsData) setPosts(postsData);

      // Контакты
      if (user) {
        const { data: contactData } = await supabase
          .from('contacts')
          .select('id')
          .eq('user_id', user.id)
          .eq('contact_id', profileId)
          .maybeSingle();
        if (!cancelled) setIsContact(!!contactData);

        // ✅ Проверка админа напрямую из БД (обходит кэш AuthContext)
        const { data: me } = await supabase
          .from('profiles')
          .select('is_admin')
          .eq('id', user.id)
          .maybeSingle();
        if (!cancelled) setMyIsAdmin(!!me?.is_admin);
      }

      if (!cancelled) setLoading(false);
    };

    load();
    return () => { cancelled = true; };
  }, [profileId, user]);

  // ============================================
  // Автоснятие истёкшего бана
  // ============================================
  useEffect(() => {
    if (profile?.is_banned && profile?.banned_until) {
      if (new Date(profile.banned_until) < new Date()) {
        supabase
          .from('profiles')
          .update({ is_banned: false, ban_reason: null, banned_until: null })
          .eq('id', profileId)
          .then(() => {
            setProfile((p: any) => p ? { ...p, is_banned: false, ban_reason: null, banned_until: null } : p);
          });
      }
    }
  }, [profile, profileId]);

  const toggleContact = async () => {
    if (!user) return;
    if (isContact) {
      await supabase.from('contacts').delete().eq('user_id', user.id).eq('contact_id', profileId);
      setIsContact(false);
    } else {
      await supabase.from('contacts').insert({ user_id: user.id, contact_id: profileId });
      setIsContact(true);
    }
  };

  const togglePlayMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(console.error);
      setIsPlaying(true);
    }
  };

  // ============================================
  // ДЕЙСТВИЯ АДМИНА
  // ============================================
  const handleWarn = async () => {
    if (!profile) return;
    setIsProcessing(true);
    try {
      const newCount = (profile.warnings_count || 0) + 1;
      const { error } = await supabase
        .from('profiles')
        .update({ warnings_count: newCount })
        .eq('id', profileId);

      if (error) throw error;
      setProfile({ ...profile, warnings_count: newCount });
      alert(`Выдано предупреждение. Всего: ${newCount}`);
    } catch (err: any) {
      alert('Ошибка: ' + (err?.message || 'неизвестно'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBan = async () => {
    if (!profile) return;
    setIsProcessing(true);
    try {
      const opt = BAN_OPTIONS.find(o => o.id === banDuration);
      let banUntil: string | null = null;

      if (opt && !opt.forever && opt.days) {
        const now = new Date();
        now.setDate(now.getDate() + opt.days);
        banUntil = now.toISOString();
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          is_banned: true,
          ban_reason: banReason.trim() || 'Нарушение правил',
          banned_until: banUntil,
        })
        .eq('id', profileId);

      if (error) throw error;

      setProfile({
        ...profile,
        is_banned: true,
        ban_reason: banReason.trim() || 'Нарушение правил',
        banned_until: banUntil,
      });
      setShowBanModal(false);
    } catch (err: any) {
      alert('Ошибка бана: ' + (err?.message || 'неизвестно'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUnban = async () => {
    if (!profile) return;
    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_banned: false, ban_reason: null, banned_until: null })
        .eq('id', profileId);

      if (error) throw error;

      setProfile({ ...profile, is_banned: false, ban_reason: null, banned_until: null });
    } catch (err: any) {
      alert('Ошибка разбана: ' + (err?.message || 'неизвестно'));
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading || !profile) {
    return (
      <div
        className="fixed inset-0 z-[99999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md"
        onClick={onClose}
      >
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&bgcolor=ffffff&color=000000&data=${encodeURIComponent(
    `https://frinals.github.io/Fluxgrams/?user_id=${profileId}`
  )}`;

  return (
    <>
      {/* ====== КОНТЕЙНЕР ПРОФИЛЯ ====== */}
      <div
        className="fixed inset-0 z-[99999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="w-full max-w-sm bg-[#1c1c1e] rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/40 rounded-full text-white z-50"
          >
            <XIcon size={20} />
          </button>

          <div className="overflow-y-auto w-full h-full relative">
            {/* Баннер */}
            <div className="h-32 bg-gradient-to-r from-blue-900 to-purple-900 relative flex-shrink-0">
              {profile.banner_url && !profile.is_banned && (
                <img src={profile.banner_url} className="w-full h-full object-cover" />
              )}
            </div>

            <div className="px-6 pb-6 flex flex-col items-center -mt-12 relative z-10">
              {/* Аватарка */}
              <div
                className={`w-24 h-24 rounded-full border-4 border-[#1c1c1e] flex items-center justify-center text-3xl font-bold shadow-xl relative overflow-hidden flex-shrink-0 ${
                  profile.is_banned
                    ? 'bg-black text-gray-700'
                    : 'bg-gradient-to-br from-blue-500 to-purple-600 text-white'
                }`}
              >
                {profile.is_banned ? (
                  <LockIcon size={32} />
                ) : profile.avatar_url ? (
                  <>
                    <img
                      src={profile.avatar_url}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                    <span className="absolute">{profile.display_name?.[0] || 'U'}</span>
                  </>
                ) : (
                  profile.display_name?.[0] || 'U'
                )}
              </div>

              <div className="text-center mt-3 w-full">
                <div className="flex flex-col items-center justify-center">
                  <div className="flex items-center gap-2">
                    <h2
                      className={`text-xl font-bold ${
                        profile.is_banned ? 'text-gray-500 line-through' : 'text-white'
                      }`}
                    >
                      {profile.is_banned ? 'Аккаунт заблокирован' : profile.display_name}
                    </h2>
                    {!profile.is_banned && profile.is_verified && (
                      <VerifiedIcon size={18} type="blogger" />
                    )}
                  </div>

                  {profile.is_banned && (
                    <div className="mt-2 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-center">
                      <p className="text-xs text-red-400 font-medium">
                        Причина: {profile.ban_reason || 'Нарушение правил'}
                      </p>
                      {profile.banned_until ? (
                        <p className="text-[10px] text-red-500/80 mt-1">
                          До: {new Date(profile.banned_until).toLocaleString('ru-RU', {
                            day: '2-digit', month: '2-digit', year: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </p>
                      ) : (
                        <p className="text-[10px] text-red-500/80 mt-1">Навсегда</p>
                      )}
                    </div>
                  )}

                  <p className="text-sm text-gray-400 mt-1">@{profile.username}</p>

                  {profile.warnings_count > 0 && (
                    <p className="text-xs text-yellow-500 mt-1 font-bold">
                      Предупреждений: {profile.warnings_count}
                    </p>
                  )}
                </div>
              </div>

              {profile.bio && !profile.is_banned && (
                <p className="text-sm text-gray-300 mt-3 text-center">{profile.bio}</p>
              )}

              {!profile.is_banned && (
                <div className="w-full mt-4">
                  <FlcCard profile={profile} />
                </div>
              )}

              {/* Музыка */}
              {!profile.is_banned && profile.studio_song && (
                <div className="w-full mt-4 p-3 rounded-2xl bg-[#2a2a2a] border border-white/5 flex items-center gap-3">
                  <audio
                    ref={audioRef}
                    src={profile.studio_song.url}
                    onEnded={() => setIsPlaying(false)}
                  />
                  <button
                    onClick={togglePlayMusic}
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white flex-shrink-0 active:scale-95 transition-transform shadow-lg"
                  >
                    {isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} className="ml-1" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-bold text-sm truncate">{profile.studio_song.title}</p>
                    <p className="text-xs text-gray-400 truncate">{profile.studio_song.artist}</p>
                  </div>
                </div>
              )}

              {/* Посты */}
              {!profile.is_banned && posts.length > 0 && (
                <div className="w-full mt-4 space-y-3">
                  <h3 className="text-xs text-gray-500 font-bold uppercase tracking-wider">Посты</h3>
                  {posts.map((post) => (
                    <div key={post.id} className="p-4 rounded-2xl bg-[#2a2a2a] border border-white/5 text-sm text-white">
                      {post.content}
                    </div>
                  ))}
                </div>
              )}

              {!profile.is_banned && (
                <div className="flex gap-2 w-full mt-6">
                  <button
                    onClick={() => {
                      onClose();
                      onOpenChat(profile);
                    }}
                    className="flex-1 py-3 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-lg shadow-blue-500/20"
                  >
                    <ChatIcon size={18} /> Написать
                  </button>
                  <button
                    onClick={toggleContact}
                    className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-transform ${
                      isContact ? 'bg-red-500/20 text-red-500' : 'bg-white/10 text-white'
                    }`}
                  >
                    {isContact ? <XIcon size={18} /> : <PlusIcon size={18} />}
                    {isContact ? 'Удалить' : 'В контакты'}
                  </button>
                </div>
              )}

              {/* ====== ПАНЕЛЬ АДМИНА ====== */}
              {myIsAdmin && !isMe && (
                <div className="w-full mt-5 rounded-2xl overflow-hidden border border-red-500/30 shadow-lg">
                  <div className="bg-gradient-to-r from-red-600/25 to-orange-500/15 px-4 py-3 flex items-center justify-center gap-2 border-b border-red-500/20">
                    <LockIcon size={14} className="text-red-400" />
                    <span className="text-[11px] font-black uppercase tracking-widest text-red-400">
                      Панель администратора
                    </span>
                  </div>
                  <div className="p-3 bg-[#141416]">
                    {!profile.is_banned ? (
                      <div className="flex gap-2">
                        <button
                          onClick={handleWarn}
                          disabled={isProcessing}
                          className="flex-1 py-2.5 rounded-xl bg-yellow-500/15 text-yellow-400 border border-yellow-500/30 text-sm font-bold active:scale-95 transition disabled:opacity-50"
                        >
                          ⚠ Предупредить
                        </button>
                        <button
                          onClick={() => setShowBanModal(true)}
                          disabled={isProcessing}
                          className="flex-1 py-2.5 rounded-xl bg-gradient-to-br from-red-500 to-red-700 text-white text-sm font-bold active:scale-95 transition disabled:opacity-50 shadow-lg shadow-red-500/20"
                        >
                          ⛔ Забанить
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={handleUnban}
                        disabled={isProcessing}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-br from-green-500 to-emerald-700 text-white text-sm font-bold active:scale-95 transition disabled:opacity-50 shadow-lg shadow-green-500/20"
                      >
                        ✓ Разблокировать
                      </button>
                    )}
                  </div>
                </div>
              )}

              {!profile.is_banned && (
                <div className="mt-6 p-2 bg-white rounded-xl shadow-lg">
                  <img src={qrUrl} alt="QR" className="w-20 h-20" />
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* ====== МОДАЛКА БАНА (ВЫНЕСЕНА НАРУЖУ — не закрывает профиль) ====== */}
      <AnimatePresence>
        {showBanModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100000] bg-black/90 flex items-center justify-center p-4 backdrop-blur-md"
            onClick={() => setShowBanModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              className="bg-[#1c1c1e] rounded-3xl p-6 w-full max-w-sm border border-red-500/20 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col items-center mb-4">
                <div className="w-14 h-14 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center mb-2">
                  <LockIcon size={26} className="text-red-500" />
                </div>
                <h3 className="text-lg font-bold text-white">Заблокировать аккаунт</h3>
                <p className="text-xs text-gray-400 mt-1">@{profile.username}</p>
              </div>

              <label className="text-xs text-gray-400 mb-2 block font-semibold uppercase tracking-wider">
                Срок блокировки
              </label>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {BAN_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setBanDuration(opt.id)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                      banDuration === opt.id
                        ? 'bg-red-500 text-white border-red-500 shadow-lg shadow-red-500/30'
                        : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <label className="text-xs text-gray-400 mb-2 block font-semibold uppercase tracking-wider">
                Причина (видна всем)
              </label>
              <input
                type="text"
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                className="w-full bg-black/40 text-white p-3 rounded-xl mb-5 outline-none border border-white/10 focus:border-red-500/50 transition text-sm"
                placeholder="Например: спам, оскорбления..."
              />

              <div className="flex gap-2">
                <button
                  onClick={() => setShowBanModal(false)}
                  className="flex-1 py-3 bg-white/10 text-white rounded-xl font-bold active:scale-95 transition"
                >
                  Отмена
                </button>
                <button
                  onClick={handleBan}
                  disabled={isProcessing}
                  className="flex-1 py-3 bg-gradient-to-br from-red-500 to-red-700 text-white rounded-xl font-bold active:scale-95 transition disabled:opacity-50 shadow-lg shadow-red-500/30"
                >
                  {isProcessing ? '...' : 'Забанить'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
        }
