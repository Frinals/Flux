import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { themes, useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import {
  BackIcon, ImageIcon, PlayIcon, VerifiedIcon, LockIcon, BellIcon,
  LeafIcon, MusicIcon, ChevronRightIcon, PaletteIcon, EditIcon, GiftIcon,
  ChatIcon, BookmarkIcon, UserIcon, StarIcon, SearchIcon, XIcon,
  PlusIcon, TrashIcon, EyeIcon,
} from '@/components/Icons';
import { Html5QrcodeScanner } from 'html5-qrcode';
import FlcCard from './FlcCard';
import GiftAnimation from './GiftAnimation';

type SubPage =
  | 'main' | 'edit_profile' | 'appearance' | 'privacy' | 'notifications'
  | 'currency' | 'studio' | 'gifts' | 'cards' | 'language' | 'terms'
  | 'contacts' | 'scan_qr' | 'chat_settings' | 'about' | 'danger_zone';

const DEFAULT_TERMS = `ПОЛЬЗОВАТЕЛЬСКОЕ СОГЛАШЕНИЕ И ПРАВИЛА FLUX

1. ОБЩИЕ ПОЛОЖЕНИЯ
1.1. Приложение Flux предоставляется на условиях «как есть».
1.2. Администрация вправе изменять функционал и Правила без предупреждения.
1.3. Использование Приложения означает согласие с данными Правилами.

2. АККАУНТ
2.1. Пользователь обязан предоставлять достоверные данные.
2.2. Пользователь несёт ответственность за сохранность пароля.
2.3. Запрещено создание аккаунтов для обхода блокировок.

3. КОНФИДЕНЦИАЛЬНОСТЬ И ШИФРОВАНИЕ (E2EE)
3.1. Личные переписки защищены сквозным шифрованием.
3.2. Ключи хранятся только на устройствах участников.
3.3. При утере устройства старые сообщения могут стать недоступны.

4. ВНУТРЕННЯЯ ВАЛЮТА (ЛИСТИКИ И FLUX COIN)
4.1. Листики (🍃) и Flux Coin (FLC) — внутренние виртуальные единицы.
4.2. Вывод внутренней валюты в реальные деньги невозможен.
4.3. Возврат средств за потраченную валюту не производится.
4.4. При блокировке аккаунта баланс может быть аннулирован.

5. ЗАПРЕЩЁННЫЙ КОНТЕНТ
5.1. Спам, реклама, фишинг.
5.2. Экстремизм, нацизм.
5.3. Порнография, особенно с несовершеннолетними.
5.4. Призывы к насилию, терроризму, суициду.
5.5. Нарушение авторских прав.
5.6. Вредоносное ПО.

6. БЛОКИРОВКИ
6.1. За нарушение — предупреждение или бан.
6.2. Сроки: 1 день, 15 дней, 30 дней, 1 год, навсегда.
6.3. Во время бана нельзя писать и менять профиль.
6.4. Разбан — автоматически по истечении срока или вручную.

7. ОТВЕТСТВЕННОСТЬ
7.1. Администрация не отвечает за перебои связи.
7.2. Администрация не отвечает за действия третьих лиц.
7.3. Конфликты решаются пользователями самостоятельно.

8. ЗАКЛЮЧИТЕЛЬНЫЕ ПОЛОЖЕНИЯ
8.1. Дата последнего обновления указана внизу.
8.2. Официальный канал: @flux_official.`;

const THEME_LABELS: Record<string, string> = {
  pitch_black: 'Тёмная',
  light: 'Светлая',
  violet: 'Фиолетовая',
  cyberpunk: 'Киберпанк',
  halloween: 'Хэллоуин',
  new_year: 'Новый год',
  matrix: 'Матрица',
  aurora: 'Аврора',
  sunset: 'Закат',
};

const THEME_PREVIEWS: Record<string, { bg: string; accent: string }> = {
  pitch_black: { bg: '#0f1115', accent: '#3b82f6' },
  light: { bg: '#f5f6f8', accent: '#2563eb' },
  violet: { bg: '#0b0312', accent: '#8b5cf6' },
  cyberpunk: { bg: '#050510', accent: '#ff007f' },
  halloween: { bg: '#0a0505', accent: '#ff5500' },
  new_year: { bg: '#0a192f', accent: '#0f766e' },
  matrix: { bg: '#000a00', accent: '#00ff41' },
  aurora: { bg: '#0a0e1a', accent: '#22d3ee' },
  sunset: { bg: '#1a0a1f', accent: '#f43f5e' },
};

// ============================================================
// ХЕЛПЕРЫ
// ============================================================

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`w-12 h-7 rounded-full transition-colors relative flex-shrink-0 ${
        checked ? 'bg-green-500' : 'bg-gray-700'
      }`}
      type="button"
    >
      <div
        className={`w-5 h-5 rounded-full bg-white absolute top-1 transition-all shadow-md ${
          checked ? 'left-6' : 'left-1'
        }`}
      />
    </button>
  );
}

function SelectPills({
  options, value, onChange,
}: { options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-2 mt-2">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          type="button"
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            value === o.value
              ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
              : 'bg-white/5 text-gray-400 hover:bg-white/10'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ============================================================
// ГЛАВНЫЙ КОМПОНЕНТ
// ============================================================

export default function SettingsView({ onViewProfile }: any) {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();

  const [subPage, setSubPage] = useState<SubPage>('main');
  const [search, setSearch] = useState('');

  // Профиль
  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editBio, setEditBio] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // FLC
  const [flcTheme, setFlcTheme] = useState('default');
  const [isEditingFlcText, setIsEditingFlcText] = useState(false);
  const [editFlcText, setEditFlcText] = useState('');

  // Модалка ошибок
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorText, setErrorText] = useState('');

  // Студия
  const [songTitle, setSongTitle] = useState('');
  const [songArtist, setSongArtist] = useState('');
  const [songLyrics, setSongLyrics] = useState('');
  const [songCover, setSongCover] = useState<string | null>(null);
  const [songBanner, setSongBanner] = useState<string | null>(null);
  const [isUploadingStudio, setIsUploadingStudio] = useState(false);

  // Подарки / контакты
  const [receivedGifts, setReceivedGifts] = useState<any[]>([]);
  const [selectedGift, setSelectedGift] = useState<any>(null);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);

  // Правила
  const [termsText, setTermsText] = useState(DEFAULT_TERMS);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isEditingTerms, setIsEditingTerms] = useState(false);
  const [editTerms, setEditTerms] = useState(DEFAULT_TERMS);
  const [isSavingTerms, setIsSavingTerms] = useState(false);

  // === НАСТРОЙКИ ЧАТА (localStorage) ===
  const [fontSize, setFontSize] = useState<string>(
    () => localStorage.getItem('flux_font_size') || 'medium'
  );
  const [animations, setAnimations] = useState<boolean>(
    () => localStorage.getItem('flux_animations') !== 'false'
  );
  const [soundEffects, setSoundEffects] = useState<boolean>(
    () => localStorage.getItem('flux_sound_effects') !== 'false'
  );
  const [hapticFeedback, setHapticFeedback] = useState<boolean>(
    () => localStorage.getItem('flux_haptic_feedback') !== 'false'
  );
  const [readReceipts, setReadReceipts] = useState<boolean>(
    () => localStorage.getItem('flux_read_receipts') !== 'false'
  );
  const [typingIndicator, setTypingIndicator] = useState<boolean>(
    () => localStorage.getItem('flux_typing') !== 'false'
  );

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const studioAudioRef = useRef<HTMLInputElement>(null);
  const studioCoverRef = useRef<HTMLInputElement>(null);
  const studioBannerRef = useRef<HTMLInputElement>(null);

  const isAdmin = !!profile?.is_admin;

  // Синхронизация настроек с DOM/CSS
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty(
      '--msg-font-size',
      fontSize === 'small' ? '13px' : fontSize === 'large' ? '17px' : '15px'
    );
    localStorage.setItem('flux_font_size', fontSize);
  }, [fontSize]);

  useEffect(() => {
    document.documentElement.classList.toggle('no-animations', !animations);
    localStorage.setItem('flux_animations', String(animations));
  }, [animations]);

  useEffect(() => localStorage.setItem('flux_sound_effects', String(soundEffects)), [soundEffects]);
  useEffect(() => localStorage.setItem('flux_haptic_feedback', String(hapticFeedback)), [hapticFeedback]);
  useEffect(() => localStorage.setItem('flux_read_receipts', String(readReceipts)), [readReceipts]);
  useEffect(() => localStorage.setItem('flux_typing', String(typingIndicator)), [typingIndicator]);

  // Профиль
  useEffect(() => {
    if (profile) {
      setEditName(profile.display_name || '');
      setEditUsername(profile.username || '');
      setEditBio(profile.bio || '');
      setFlcTheme((profile as any)?.flc_theme || 'default');
      setEditFlcText((profile as any)?.flc_custom_text || 'FLC CARD');
    }
  }, [profile]);

  // Загрузка данных подстраниц
  useEffect(() => {
    if (subPage === 'gifts' && user) {
      supabase.from('gifts').select('*').eq('receiver_id', user.id).order('created_at', { ascending: false })
        .then(({ data }) => { if (data) setReceivedGifts(data); });
    }
    if (subPage === 'contacts' && user) {
      (async () => {
        setLoadingContacts(true);
        const { data: rels } = await supabase.from('contacts').select('contact_id').eq('user_id', user.id);
        if (rels && rels.length > 0) {
          const ids = rels.map((r: any) => r.contact_id);
          const { data: profiles } = await supabase.from('profiles').select('*').in('id', ids);
          if (profiles) setContacts(profiles);
        } else setContacts([]);
        setLoadingContacts(false);
      })();
    }
    if (subPage === 'terms') {
      (async () => {
        try {
          const { data } = await supabase.from('app_settings').select('*').eq('key', 'terms_text').maybeSingle();
          if (data?.value) {
            setTermsText(data.value);
            setEditTerms(data.value);
            if (data.updated_at) {
              setLastUpdated(
                new Date(data.updated_at).toLocaleString('ru-RU', {
                  day: '2-digit', month: 'long', year: 'numeric',
                  hour: '2-digit', minute: '2-digit',
                })
              );
            }
          }
        } catch {}
      })();
    }
  }, [subPage, user]);

  const showError = (text: string) => { setErrorText(text); setShowErrorModal(true); };

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsSaving(true);
    const cleanUsername = editUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (cleanUsername.length < 3) {
      showError('Минимум 3 символа в юзернейме');
      setIsSaving(false);
      return;
    }
    const { error } = await supabase.from('profiles').update({
      display_name: editName.trim(), username: cleanUsername, bio: editBio.trim(),
    }).eq('id', user.id);
    if (error) {
      showError(error.code === '23505' ? 'Юзернейм занят' : 'Ошибка: ' + error.message);
    } else {
      await refreshProfile();
      setSubPage('main');
    }
    setIsSaving(false);
  };

  const handleSaveFlcText = async () => {
    if (!user) return;
    await supabase.from('profiles').update({ flc_custom_text: editFlcText.trim() || 'FLC CARD' }).eq('id', user.id);
    await refreshProfile();
    setIsEditingFlcText(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'banner') => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setIsSaving(true);
    const fileName = `profile/${user.id}/${type}_${Date.now()}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('media').upload(fileName, file);
    if (error) { showError('Ошибка: ' + error.message); setIsSaving(false); return; }
    const { data } = supabase.storage.from('media').getPublicUrl(fileName);
    await supabase.from('profiles').update({ [`${type}_url`]: data.publicUrl }).eq('id', user.id);
    await refreshProfile();
    setIsSaving(false);
  };

  const changeFlcTheme = async (t: string) => {
    if (!user) return;
    setFlcTheme(t);
    await supabase.from('profiles').update({ flc_theme: t }).eq('id', user.id);
    await refreshProfile();
  };

  const handleStudioImage = async (e: React.ChangeEvent<HTMLInputElement>, type: 'cover' | 'banner') => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const fileName = `studio/${user.id}/${type}_${Date.now()}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('media').upload(fileName, file);
    if (error) { showError('Ошибка: ' + error.message); return; }
    const { data } = supabase.storage.from('media').getPublicUrl(fileName);
    if (type === 'cover') setSongCover(data.publicUrl); else setSongBanner(data.publicUrl);
  };

  const handleStudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (!songTitle.trim() || !songArtist.trim()) { showError('Введите название и исполнителя!'); return; }
    if (file.size > 20 * 1024 * 1024) { showError('Файл слишком большой (макс 20 МБ)'); return; }
    setIsUploadingStudio(true);
    try {
      const fileName = `studio/${user.id}/track_${Date.now()}.${file.name.split('.').pop()}`;
      const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('media').getPublicUrl(fileName);
      const parsedLyrics = songLyrics.trim().split('\n').filter(l => l.trim()).map((line, i) => ({ time: i * 4, text: line.trim() }));
      const newStudioSong = { title: songTitle.trim(), artist: songArtist.trim(), url: data.publicUrl, cover: songCover || null, banner: songBanner || null, lyrics: parsedLyrics };
      const { error: updErr } = await supabase.from('profiles').update({ studio_song: newStudioSong }).eq('id', user.id);
      if (updErr) throw updErr;
      await refreshProfile();
      alert('Песня загружена!');
    } catch (error: any) {
      showError('Ошибка: ' + error.message);
    } finally {
      setIsUploadingStudio(false);
    }
  };

  const handleSaveTerms = async () => {
    setIsSavingTerms(true);
    const now = new Date().toISOString();
    try {
      const { error } = await supabase.from('app_settings').update({ value: editTerms, updated_at: now }).eq('key', 'terms_text');
      if (error) throw error;
      setTermsText(editTerms);
      setLastUpdated(
        new Date(now).toLocaleString('ru-RU', {
          day: '2-digit', month: 'long', year: 'numeric',
          hour: '2-digit', minute: '2-digit',
        })
      );
      setIsEditingTerms(false);
    } catch (err: any) {
      showError('Ошибка сохранения: ' + err.message);
    } finally {
      setIsSavingTerms(false);
    }
  };

  // ============================================================
  // СЕКЦИИ НАСТРОЕК
  // ============================================================
  const settingsGroups = [
    {
      title: 'Аккаунт',
      color: 'from-blue-500 to-blue-600',
      items: [
        { key: 'edit_profile', icon: EditIcon, label: 'Профиль', desc: 'Имя, юзернейм, био, аватар' },
        { key: 'cards', icon: LeafIcon, label: 'Мои карты', desc: '3D карта FLC, темы, надпись' },
        { key: 'currency', icon: StarIcon, label: 'Валюта', desc: 'Листики и Flux Coin' },
        { key: 'studio', icon: MusicIcon, label: 'Flux Studio', desc: 'Загрузить свой трек' },
        { key: 'gifts', icon: GiftIcon, label: 'Подарки', desc: 'Мои полученные подарки' },
        { key: 'contacts', icon: UserIcon, label: 'Контакты', desc: 'Друзья и добавление' },
        { key: 'scan_qr', icon: SearchIcon, label: 'Сканировать QR', desc: 'Найти по коду' },
      ],
    },
    {
      title: 'Приложение',
      color: 'from-purple-500 to-pink-500',
      items: [
        { key: 'appearance', icon: PaletteIcon, label: 'Темы', desc: 'Оформление приложения' },
        { key: 'chat_settings', icon: ChatIcon, label: 'Настройки чата', desc: 'Шрифт, анимации, звуки' },
        { key: 'language', icon: BookmarkIcon, label: 'Язык', desc: 'Русский, English, Українська' },
        { key: 'privacy', icon: LockIcon, label: 'Приватность', desc: 'Призрак, видимость карты' },
        { key: 'notifications', icon: BellIcon, label: 'Уведомления', desc: 'Звуки и вибрация' },
      ],
    },
    {
      title: 'Другое',
      color: 'from-gray-500 to-gray-600',
      items: [
        { key: 'about', icon: BookmarkIcon, label: 'О приложении', desc: 'Версия, разработчик, ссылки' },
        { key: 'terms', icon: LockIcon, label: 'Правила и соглашение', desc: 'Условия использования' },
        { key: 'danger_zone', icon: TrashIcon, label: 'Опасная зона', desc: 'Очистка, выход' },
      ],
    },
  ];

  // Поиск
  const searchLower = search.trim().toLowerCase();
  const visibleGroups = settingsGroups
    .map(g => ({
      ...g,
      items: g.items.filter(it =>
        !searchLower ||
        it.label.toLowerCase().includes(searchLower) ||
        it.desc.toLowerCase().includes(searchLower)
      ),
    }))
    .filter(g => g.items.length > 0);

  const SubPageHeader = ({ title, onBack }: { title: string; onBack: () => void }) => (
    <div className="flex items-center gap-3 p-4 sticky top-0 z-50 bg-[#0b0b0d]/95 border-b border-white/5">
      <button onClick={onBack} className="p-2 rounded-full active:scale-90 text-white">
        <BackIcon size={24} />
      </button>
      <h2 className="text-xl font-bold text-white">{title}</h2>
    </div>
  );

  // ============================================================
  // РЕНДЕР
  // ============================================================
  return (
    <div className="flex flex-col h-full overflow-y-auto relative pb-32 no-animations-safe" style={{ background: 'var(--app-bg)' }}>

      {/* Модалка ошибок */}
      <AnimatePresence>
        {showErrorModal && (
          <div className="fixed inset-0 z-[99999] bg-black/60 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
              className="rounded-3xl p-6 w-full max-w-xs text-center bg-[#1c1c1e] border border-white/10"
            >
              <p className="font-bold mb-6 text-[15px] text-white">{errorText}</p>
              <button onClick={() => setShowErrorModal(false)}
                className="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-blue-500 to-indigo-600">
                ОК
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= ГЛАВНАЯ ================= */}
      {subPage === 'main' && (
        <div>
          {/* Баннер */}
          <div
            className="relative w-full h-48 cursor-pointer group overflow-hidden"
            onClick={() => bannerInputRef.current?.click()}
          >
            {profile?.banner_url
              ? <img src={profile.banner_url} className="w-full h-full object-cover" />
              : <div className="w-full h-full bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600" />}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <ImageIcon size={32} className="text-white/70" />
            </div>
            <input type="file" ref={bannerInputRef} hidden accept="image/*" onChange={(e) => handleImageUpload(e, 'banner')} />
          </div>

          <div className="px-4 flex flex-col items-center -mt-16 relative z-10">
            {/* Аватарка */}
            <div className="relative cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
              <div
                className="w-28 h-28 rounded-full border-4 overflow-hidden flex items-center justify-center text-4xl text-white font-bold shadow-2xl ring-4 ring-blue-500/20"
                style={{ borderColor: 'var(--app-bg)', background: 'linear-gradient(135deg, #60a5fa, #a855f7)' }}
              >
                {profile?.avatar_url
                  ? <img src={profile.avatar_url} className="w-full h-full object-cover" />
                  : profile?.display_name?.[0] || 'U'}
              </div>
              <button className="absolute bottom-0 right-0 p-2 rounded-full text-white bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg border-2 border-[#0b0b0d]">
                <ImageIcon size={16} />
              </button>
              <input type="file" ref={avatarInputRef} hidden accept="image/*" onChange={(e) => handleImageUpload(e, 'avatar')} />
            </div>

            {/* Имя */}
            <div className="text-center mt-3 w-full max-w-sm flex flex-col items-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <h2 className="text-2xl font-bold text-white">{profile?.display_name || 'Пользователь'}</h2>
                {(profile as any)?.is_verified && <VerifiedIcon size={22} type="blogger" />}
              </div>
              <p className="text-sm text-gray-400 mb-2">@{profile?.username || 'user'}</p>
              <p className="text-sm text-center px-4 text-gray-200">{profile?.bio || 'Био пока не заполнено'}</p>
            </div>

            {/* FLC карта */}
            <div className="w-full max-w-md mt-6 relative px-2">
              <div onClick={() => setSubPage('cards')} className="cursor-pointer transition-transform hover:scale-[1.02] active:scale-95">
                <FlcCard profile={profile} />
              </div>
            </div>

            {/* Баланс */}
            <div className="w-full max-w-md mt-4 p-4 rounded-3xl bg-[#1c1c1e] border border-white/5 flex items-center justify-between shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl bg-gradient-to-br from-green-400/20 to-emerald-500/20 text-green-400">
                  🍃
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Баланс листиков</p>
                  <p className="font-bold text-2xl text-white">
                    {Number((profile as any)?.leaf_balance || 0).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSubPage('currency')}
                className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 text-white flex items-center justify-center active:scale-95 transition-transform shadow-lg shadow-green-500/30"
              >
                <PlusIcon size={20} />
              </button>
            </div>

            {/* Быстрая смена темы */}
            <div className="w-full max-w-md mt-4 p-3 rounded-3xl bg-[#1c1c1e] border border-white/5">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 ml-1">Быстрая смена темы</p>
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {Object.entries(THEME_PREVIEWS).map(([key, prev]) => (
                  <button
                    key={key}
                    onClick={() => setTheme(key as any)}
                    className={`flex-shrink-0 w-10 h-10 rounded-full border-2 transition-all ${
                      theme === key ? 'border-white scale-110 shadow-lg' : 'border-white/10 opacity-70 hover:opacity-100'
                    }`}
                    style={{ background: `linear-gradient(135deg, ${prev.bg}, ${prev.accent})` }}
                    title={THEME_LABELS[key]}
                  />
                ))}
              </div>
            </div>

            {/* Поиск */}
            <div className="w-full max-w-md mt-4 relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                <SearchIcon size={18} />
              </div>
              <input
                type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по настройкам..."
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#1c1c1e] border border-white/10 text-white text-sm focus:border-blue-500/50 transition"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                  <XIcon size={16} />
                </button>
              )}
            </div>

            {/* Секции */}
            <div className="w-full max-w-md mt-5 space-y-6 pb-6">
              {visibleGroups.length === 0 && searchLower && (
                <div className="text-center py-10 opacity-60">
                  <p className="text-sm text-gray-400">Ничего не найдено</p>
                </div>
              )}

              {visibleGroups.map((group, idx) => (
                <div key={idx}>
                  <h3 className="text-xs font-bold uppercase tracking-wider mb-2 ml-2 text-gray-500">
                    {group.title}
                  </h3>
                  <div className="bg-[#1c1c1e] rounded-3xl overflow-hidden border border-white/5 shadow-lg">
                    {group.items.map(({ key, icon: Icon, label, desc }, itemIdx) => (
                      <button
                        key={key}
                        onClick={() => setSubPage(key as SubPage)}
                        className={`w-full p-4 flex items-center gap-4 active:bg-white/5 transition-colors ${
                          itemIdx !== group.items.length - 1 ? 'border-b border-white/5' : ''
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center bg-gradient-to-br ${group.color} text-white shadow-lg`}>
                          <Icon size={18} />
                        </div>
                        <div className="flex-1 text-left min-w-0">
                          <span className="font-semibold block text-[15px] text-white">{label}</span>
                          <span className="text-xs block truncate text-gray-400">{desc}</span>
                        </div>
                        <ChevronRightIcon size={18} className="flex-shrink-0 opacity-40 text-gray-400" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <button
                onClick={() => signOut()}
                className="w-full py-4 rounded-3xl font-semibold text-red-500 bg-red-500/10 border border-red-500/20 active:scale-[0.98] transition-transform"
              >
                Выйти
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= РЕДАКТИРОВАТЬ ПРОФИЛЬ ================= */}
      {subPage === 'edit_profile' && (
        <div>
          <SubPageHeader title="Редактировать профиль" onBack={() => setSubPage('main')} />
          <div className="p-4 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-2 ml-1 text-gray-400">Имя</label>
              <input
                type="text" value={editName} onChange={e => setEditName(e.target.value)}
                className="w-full p-4 rounded-2xl bg-[#1c1c1e] border border-white/5 focus:border-blue-500 transition text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-2 ml-1 text-gray-400">Юзернейм (@)</label>
              <input
                type="text" value={editUsername} onChange={e => setEditUsername(e.target.value)}
                className="w-full p-4 rounded-2xl bg-[#1c1c1e] border border-white/5 focus:border-blue-500 transition text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-2 ml-1 text-gray-400">Био</label>
              <textarea
                value={editBio} onChange={e => setEditBio(e.target.value)}
                className="w-full p-4 rounded-2xl bg-[#1c1c1e] border border-white/5 focus:border-blue-500 transition text-white h-24 resize-none"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => avatarInputRef.current?.click()}
                className="flex-1 py-3 rounded-2xl bg-[#1c1c1e] border border-white/5 font-bold text-sm text-white active:scale-95 transition-transform"
              >
                Аватар
              </button>
              <button
                onClick={() => bannerInputRef.current?.click()}
                className="flex-1 py-3 rounded-2xl bg-[#1c1c1e] border border-white/5 font-bold text-sm text-white active:scale-95 transition-transform"
              >
                Баннер
              </button>
            </div>
            <button
              onClick={handleSaveProfile} disabled={isSaving}
              className="w-full py-4 rounded-2xl font-bold text-white mt-6 bg-gradient-to-r from-blue-500 to-indigo-600 active:scale-95 disabled:opacity-50 shadow-lg shadow-blue-500/30"
            >
              {isSaving ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </div>
      )}

      {/* ================= КАРТЫ ================= */}
      {subPage === 'cards' && (
        <div>
          <SubPageHeader title="Мои карты" onBack={() => setSubPage('main')} />
          <div className="p-4 flex flex-col items-center">
            <p className="text-sm mb-8 text-center px-4 text-gray-400">
              Потяните карту пальцем, чтобы осмотреть её со всех сторон
            </p>
            <FlcCard profile={profile} />

            <div className="w-full max-w-md mt-10 bg-[#1c1c1e] p-5 rounded-3xl border border-white/5">
              <h3 className="font-bold text-center mb-4 text-white">Стиль карты</h3>
              <div className="flex justify-center gap-4">
                {[
                  { id: 'default', bg: 'linear-gradient(135deg, #4c1d95, #831843)' },
                  { id: 'snow', bg: 'linear-gradient(135deg, #bae6fd, #ffffff)' },
                  { id: 'black', bg: 'linear-gradient(135deg, #111111, #333333)' },
                  { id: 'gold', bg: 'linear-gradient(135deg, #b45309, #f59e0b)' },
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => changeFlcTheme(t.id)}
                    className={`relative w-14 h-14 rounded-full border-2 transition-all flex items-center justify-center ${
                      flcTheme === t.id ? 'border-white scale-110 shadow-xl' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                    style={{ background: t.bg }}
                  >
                    {flcTheme === t.id && (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full max-w-md mt-4 p-5 rounded-3xl bg-[#1c1c1e] border border-white/5">
              <div className="flex justify-between items-center">
                <p className="font-bold text-sm text-white">Надпись на карте</p>
                {isEditingFlcText ? (
                  <div className="flex items-center gap-2">
                    <input
                      autoFocus type="text" value={editFlcText}
                      onChange={e => setEditFlcText(e.target.value)}
                      className="bg-black/30 border border-white/10 rounded-lg px-2 py-1 text-white text-sm w-28"
                    />
                    <button onClick={handleSaveFlcText} className="text-blue-500 font-bold text-sm bg-blue-500/10 px-3 py-1 rounded-lg">
                      OK
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => setIsEditingFlcText(true)}
                    className="flex items-center gap-2 cursor-pointer bg-white/5 px-3 py-1 rounded-lg"
                  >
                    <p className="text-sm font-medium text-white">
                      {(profile as any)?.flc_custom_text || 'FLC CARD'}
                    </p>
                    <EditIcon size={14} className="text-blue-500" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= ТЕМЫ ================= */}
      {subPage === 'appearance' && (
        <div>
          <SubPageHeader title="Темы" onBack={() => setSubPage('main')} />
          <div className="p-4">
            <p className="text-sm mb-4 text-gray-400 text-center">
              Выберите тему оформления. Она применится ко всему приложению.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(THEME_PREVIEWS).map(([key, prev]) => {
                const active = theme === key;
                return (
                  <motion.button
                    key={key}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setTheme(key as any)}
                    className={`relative p-4 rounded-3xl border-2 transition-all overflow-hidden ${
                      active ? 'border-blue-500' : 'border-white/10'
                    }`}
                    style={{ background: prev.bg }}
                  >
                    {/* Мини-превью */}
                    <div className="flex flex-col gap-1.5 mb-3">
                      <div className="w-full h-1.5 rounded-full" style={{ background: prev.accent, opacity: 0.7 }} />
                      <div className="w-3/4 h-1.5 rounded-full" style={{ background: prev.accent, opacity: 0.4 }} />
                      <div className="w-1/2 h-1.5 rounded-full" style={{ background: prev.accent, opacity: 0.4 }} />
                    </div>
                    <p className="text-xs font-bold text-center" style={{ color: prev.accent }}>
                      {THEME_LABELS[key]}
                    </p>
                    {active && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= НАСТРОЙКИ ЧАТА ================= */}
      {subPage === 'chat_settings' && (
        <div>
          <SubPageHeader title="Настройки чата" onBack={() => setSubPage('main')} />
          <div className="p-4 space-y-3">
            {/* Размер шрифта */}
            <div className="p-4 rounded-2xl bg-[#1c1c1e] border border-white/5">
              <p className="font-bold text-white mb-1">Размер текста</p>
              <p className="text-xs text-gray-400 mb-3">Применяется ко всем сообщениям в чатах</p>
              <SelectPills
                options={[
                  { value: 'small', label: 'Маленький' },
                  { value: 'medium', label: 'Средний' },
                  { value: 'large', label: 'Большой' },
                ]}
                value={fontSize}
                onChange={setFontSize}
              />
            </div>

            {/* Анимации */}
            <div className="p-4 rounded-2xl bg-[#1c1c1e] border border-white/5 flex items-center justify-between">
              <div className="flex-1 mr-3">
                <p className="font-bold text-white">Анимации</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Отключите, если приложение тормозит
                </p>
              </div>
              <Toggle checked={animations} onChange={setAnimations} />
            </div>

            {/* Звуки */}
            <div className="p-4 rounded-2xl bg-[#1c1c1e] border border-white/5 flex items-center justify-between">
              <div className="flex-1 mr-3">
                <p className="font-bold text-white">Звуки отправки</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Тихий клик при отправке сообщения
                </p>
              </div>
              <Toggle checked={soundEffects} onChange={setSoundEffects} />
            </div>

            {/* Вибрация */}
            <div className="p-4 rounded-2xl bg-[#1c1c1e] border border-white/5 flex items-center justify-between">
              <div className="flex-1 mr-3">
                <p className="font-bold text-white">Вибрация</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Отклик при действиях
                </p>
              </div>
              <Toggle checked={hapticFeedback} onChange={setHapticFeedback} />
            </div>

            {/* Read receipts */}
            <div className="p-4 rounded-2xl bg-[#1c1c1e] border border-white/5 flex items-center justify-between">
              <div className="flex-1 mr-3">
                <p className="font-bold text-white">Галочки прочтения</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Собеседник видит, что вы прочитали (✓✓)
                </p>
              </div>
              <Toggle checked={readReceipts} onChange={setReadReceipts} />
            </div>

            {/* Typing indicator */}
            <div className="p-4 rounded-2xl bg-[#1c1c1e] border border-white/5 flex items-center justify-between">
              <div className="flex-1 mr-3">
                <p className="font-bold text-white">«Печатает...»</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Собеседник видит, когда вы набираете
                </p>
              </div>
              <Toggle checked={typingIndicator} onChange={setTypingIndicator} />
            </div>
          </div>
        </div>
      )}

      {/* ================= ПРАВИЛА (КРАСИВО) ================= */}
      {subPage === 'terms' && (
        <div>
          <SubPageHeader title="Правила и соглашение" onBack={() => { setSubPage('main'); setIsEditingTerms(false); }} />
          <div className="p-4 pb-32">

            {/* Шапка с иконкой */}
            <div className="flex flex-col items-center mb-6 py-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-xl shadow-blue-500/30 mb-3">
                <LockIcon size={30} className="text-white" />
              </div>
              <h2 className="text-xl font-bold text-white">Пользовательское соглашение</h2>
              <p className="text-xs text-gray-400 mt-1">Правила приложения Flux</p>
            </div>

            {/* Админ-панель */}
            {isAdmin && (
              <div className="mb-4 p-3 rounded-2xl bg-gradient-to-r from-red-500/15 to-orange-500/15 border border-red-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] bg-gradient-to-r from-red-500 to-orange-500 text-white px-2 py-0.5 rounded-full font-bold">
                    ADMIN
                  </span>
                  <span className="text-xs text-gray-400">Только вы можете редактировать правила</span>
                </div>
                {!isEditingTerms ? (
                  <button
                    onClick={() => { setEditTerms(termsText); setIsEditingTerms(true); }}
                    className="w-full py-2.5 rounded-xl bg-blue-500 text-white font-bold text-sm active:scale-95 transition"
                  >
                    ✏️ Редактировать
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsEditingTerms(false)}
                      className="flex-1 py-2.5 rounded-xl bg-white/10 text-white font-bold text-sm"
                    >
                      Отмена
                    </button>
                    <button
                      onClick={handleSaveTerms}
                      disabled={isSavingTerms}
                      className="flex-1 py-2.5 rounded-xl bg-green-500 text-white font-bold text-sm disabled:opacity-50"
                    >
                      {isSavingTerms ? '...' : '💾 Сохранить'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Текст */}
            <div className="rounded-3xl bg-[#1c1c1e] border border-white/5 p-5">
              {isEditingTerms ? (
                <textarea
                  value={editTerms}
                  onChange={(e) => setEditTerms(e.target.value)}
                  className="w-full h-[55vh] p-4 bg-black/50 border border-white/20 rounded-xl text-white resize-none font-mono text-sm"
                />
              ) : (
                <div className="whitespace-pre-wrap text-sm leading-relaxed text-gray-200">
                  {termsText}
                </div>
              )}
            </div>

            {/* Дата */}
            {lastUpdated && (
              <div className="mt-4 flex justify-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/5">
                  <VerifiedIcon size={14} className="text-gray-500" />
                  <span className="text-xs text-gray-500">
                    Последнее редактирование: {lastUpdated}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= ЯЗЫК ================= */}
      {subPage === 'language' && (
        <div>
          <SubPageHeader title="Язык" onBack={() => setSubPage('main')} />
          <div className="p-4">
            <div className="bg-[#1c1c1e] rounded-3xl overflow-hidden border border-white/5">
              {[
                { id: 'ru', label: 'Русский', flag: '🇷🇺', desc: 'Русский' },
                { id: 'en', label: 'English', flag: '🇺🇸', desc: 'English' },
                { id: 'uk', label: 'Українська', flag: '🇺🇦', desc: 'Українська' },
              ].map((l, idx) => (
                <button
                  key={l.id}
                  onClick={() => setLang(l.id as any)}
                  className={`w-full p-4 flex items-center justify-between ${
                    idx !== 2 ? 'border-b border-white/5' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{l.flag}</span>
                    <span className="font-semibold text-[16px] text-white">{l.label}</span>
                  </div>
                  {lang === l.id && <StarIcon size={22} color="#3b82f6" />}
                </button>
              ))}
            </div>
            <p className="text-xs text-center mt-6 px-4 text-gray-400">
              Язык применяется к кнопкам и меню. Сообщения в чатах остаются на языке собеседника.
            </p>
          </div>
        </div>
      )}

      {/* ================= О ПРИЛОЖЕНИИ ================= */}
      {subPage === 'about' && (
        <div>
          <SubPageHeader title="О приложении" onBack={() => setSubPage('main')} />
          <div className="p-4 flex flex-col items-center">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-blue-500/30 mb-4">
              <span className="text-white text-5xl font-black">F</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">Flux Messenger</h2>
            <p className="text-sm text-gray-400 mb-6">Версия 1.0.0</p>

            <div className="w-full max-w-md space-y-2">
              <div className="p-4 rounded-2xl bg-[#1c1c1e] border border-white/5 flex items-center justify-between">
                <span className="text-sm text-gray-400">Разработчик</span>
                <span className="text-sm font-bold text-white">@Frinalds</span>
              </div>
              <div className="p-4 rounded-2xl bg-[#1c1c1e] border border-white/5 flex items-center justify-between">
                <span className="text-sm text-gray-400">Канал поддержки</span>
                <span className="text-sm font-bold text-blue-400">@flux_official</span>
              </div>
              <div className="p-4 rounded-2xl bg-[#1c1c1e] border border-white/5 flex items-center justify-between">
                <span className="text-sm text-gray-400">Шифрование</span>
                <span className="text-sm font-bold text-green-400">E2EE (X25519)</span>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center gap-1">
              <p className="text-sm text-gray-400">Сделано с</p>
              <p className="text-2xl">❤️</p>
              <p className="text-sm text-gray-400">для сообщества Flux</p>
            </div>
          </div>
        </div>
      )}

      {/* ================= ОПАСНАЯ ЗОНА ================= */}
      {subPage === 'danger_zone' && (
        <div>
          <SubPageHeader title="Опасная зона" onBack={() => setSubPage('main')} />
          <div className="p-4 space-y-3">
            <div className="p-4 rounded-2xl bg-yellow-500/10 border border-yellow-500/20">
              <p className="text-sm text-yellow-400 font-bold mb-1">⚠️ Осторожно</p>
              <p className="text-xs text-yellow-400/80">
                Действия в этом разделе могут привести к потере данных.
              </p>
            </div>

            <button
              onClick={() => {
                if (!confirm('Очистить кэш? Это удалит локальные настройки и черновики. Сообщения останутся в базе.')) return;
                const keys = Object.keys(localStorage).filter(k => k.startsWith('draft_') || k.startsWith('flux_'));
                keys.forEach(k => localStorage.removeItem(k));
                alert('Кэш очищен');
              }}
              className="w-full p-4 rounded-2xl bg-[#1c1c1e] border border-white/5 flex items-center gap-3 active:scale-[0.98] transition"
            >
              <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                <TrashIcon size={18} className="text-yellow-400" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-semibold text-white">Очистить кэш</p>
                <p className="text-xs text-gray-400">Черновики, темы, настройки чата</p>
              </div>
            </button>

            <button
              onClick={() => signOut()}
              className="w-full p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 active:scale-[0.98] transition"
            >
              <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                <LockIcon size={18} className="text-red-400" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-semibold text-red-400">Выйти из аккаунта</p>
                <p className="text-xs text-red-400/70">На этом устройстве</p>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* ================= ОСТАЛЬНЫЕ ПОДСТРАНИЦЫ ================= */}
      {subPage === 'currency' && (
        <div>
          <SubPageHeader title="Валюта" onBack={() => setSubPage('main')} />
          <div className="p-4 space-y-3">
            <div className="p-8 rounded-3xl bg-[#1c1c1e] border border-white/5 text-center shadow-lg">
              <div className="text-7xl mb-4">🍃</div>
              <p className="text-4xl font-bold mb-2 text-white">
                {Number((profile as any)?.leaf_balance || 0).toLocaleString()}
              </p>
              <p className="text-sm font-medium uppercase tracking-widest text-gray-400">Листиков</p>
              <button
                onClick={() => showError('Пополнение скоро!')}
                className="w-full mt-6 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-green-500 to-emerald-600 active:scale-95 transition-transform shadow-lg shadow-green-500/30"
              >
                Пополнить
              </button>
            </div>
            <div className="p-6 rounded-3xl bg-[#1c1c1e] border border-white/5 text-center shadow-lg">
              <div className="text-6xl mb-4">💎</div>
              <p className="text-3xl font-bold mb-2 text-white">
                {Number((profile as any)?.flc_balance || 0).toFixed(2)}
              </p>
              <p className="text-sm font-medium uppercase tracking-widest text-gray-400">Flux Coin (FLC)</p>
            </div>
          </div>
        </div>
      )}

      {subPage === 'privacy' && (
        <div>
          <SubPageHeader title="Приватность" onBack={() => setSubPage('main')} />
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#1c1c1e] border border-white/5">
              <div className="flex items-center gap-3 flex-1 mr-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <EyeIcon size={18} className="text-purple-400" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-white">Режим призрака</p>
                  <p className="text-xs text-gray-400">Скрыть статус «В сети»</p>
                </div>
              </div>
              <Toggle
                checked={!!(profile as any)?.ghost_mode}
                onChange={async () => {
                  await supabase.from('profiles').update({ ghost_mode: !(profile as any)?.ghost_mode }).eq('id', user.id);
                  refreshProfile();
                }}
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#1c1c1e] border border-white/5">
              <div className="flex items-center gap-3 flex-1 mr-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <LeafIcon size={18} className="text-blue-400" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-white">Публичная карта FLC</p>
                  <p className="text-xs text-gray-400">Показывать карту в профиле</p>
                </div>
              </div>
              <Toggle
                checked={!!(profile as any)?.is_flc_public}
                onChange={async () => {
                  await supabase.from('profiles').update({ is_flc_public: !(profile as any)?.is_flc_public }).eq('id', user.id);
                  refreshProfile();
                }}
              />
            </div>
          </div>
        </div>
      )}

      {subPage === 'notifications' && (
        <div>
          <SubPageHeader title="Уведомления" onBack={() => setSubPage('main')} />
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#1c1c1e] border border-white/5">
              <div className="flex items-center gap-3 flex-1 mr-3">
                <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                  <BellIcon size={18} className="text-yellow-400" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-white">Push-уведомления</p>
                  <p className="text-xs text-gray-400">Звуки и вибрация</p>
                </div>
              </div>
              <Toggle
                checked={(profile as any)?.notifications_enabled !== false}
                onChange={async () => {
                  await supabase.from('profiles').update({ notifications_enabled: !(profile as any)?.notifications_enabled }).eq('id', user.id);
                  refreshProfile();
                }}
              />
            </div>
          </div>
        </div>
      )}

      {subPage === 'gifts' && (
        <div>
          <SubPageHeader title="Подарки" onBack={() => setSubPage('main')} />
          <div className="p-4 grid grid-cols-2 gap-3">
            {receivedGifts.length === 0 ? (
              <div className="col-span-2 text-center py-10">
                <p className="text-5xl mb-4">🎁</p>
                <p className="text-sm font-medium text-gray-400">У вас пока нет подарков</p>
              </div>
            ) : (
              receivedGifts.map(gift => (
                <div
                  key={gift.id}
                  onClick={() => setSelectedGift(gift)}
                  className="p-4 rounded-3xl bg-[#1c1c1e] border border-white/5 flex flex-col items-center text-center cursor-pointer active:scale-95 transition-transform shadow-lg"
                >
                  <GiftAnimation type={gift.gift_type} size={80} isStatic={true} />
                  <p className="text-xs mt-3 font-bold text-white">От: {gift.sender_name}</p>
                </div>
              ))
            )}
          </div>

          <AnimatePresence>
            {selectedGift && (
              <div
                className="fixed inset-0 z-[99999] bg-black/80 flex items-center justify-center p-4"
                onClick={() => setSelectedGift(null)}
              >
                <motion.div
                  initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                  className="p-6 rounded-3xl bg-[#1c1c1e] border border-white/10 text-center max-w-xs w-full shadow-2xl"
                  onClick={e => e.stopPropagation()}
                >
                  <div className="flex justify-center mb-4">
                    <GiftAnimation type={selectedGift.gift_type} size={120} isStatic={true} />
                  </div>
                  <p className="text-sm font-bold mb-1 text-white">От: {selectedGift.sender_name}</p>
                  <p className="text-xs mb-4 text-gray-400">
                    {new Date(selectedGift.created_at).toLocaleString()}
                  </p>
                  <p className="bg-white/5 p-4 rounded-xl italic mb-6 text-white">
                    "{selectedGift.message}"
                  </p>
                  <button
                    onClick={() => setSelectedGift(null)}
                    className="w-full py-3 rounded-xl font-bold text-white bg-blue-500"
                  >
                    Закрыть
                  </button>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      )}

      {subPage === 'contacts' && (
        <div>
          <SubPageHeader title="Контакты" onBack={() => setSubPage('main')} />
          <div className="p-4">
            {loadingContacts ? (
              <div className="flex flex-col items-center py-20 opacity-50">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-400">Загрузка...</p>
              </div>
            ) : contacts.length === 0 ? (
              <div className="text-center py-16 opacity-60">
                <UserIcon size={48} className="mx-auto mb-4 text-gray-400" />
                <p className="font-bold text-lg text-white">У вас пока нет контактов</p>
                <p className="text-sm mt-2 text-gray-400">
                  Отсканируйте QR-код друга, чтобы добавить его
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {contacts.map((c: any) => (
                  <div
                    key={c.id}
                    onClick={() => { setSubPage('main'); onViewProfile(c.id); }}
                    className="p-3 rounded-2xl bg-[#1c1c1e] border border-white/5 flex items-center gap-3 cursor-pointer active:bg-white/5 transition-colors"
                  >
                    <div className="w-11 h-11 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                      {c.avatar_url
                        ? <img src={c.avatar_url} className="w-full h-full object-cover" />
                        : c.display_name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold truncate">{c.display_name}</p>
                      <p className="text-xs text-gray-400 truncate">@{c.username}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subPage === 'studio' && (
        <div>
          <SubPageHeader title="Flux Studio" onBack={() => setSubPage('main')} />
          <div className="p-4">
            {!(profile as any)?.has_studio_access ? (
              <div className="p-8 rounded-3xl bg-[#1c1c1e] border border-white/5 text-center shadow-lg">
                <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-4xl bg-purple-500/20 text-purple-500 mb-4">
                  🎙️
                </div>
                <h3 className="font-bold text-lg mb-2 text-white">Доступ закрыт</h3>
                <p className="text-sm mb-6 text-gray-400">
                  Купите доступ, чтобы загрузить свой трек
                </p>
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-2 text-2xl font-bold text-white">
                    <span>🍃</span> 80
                  </div>
                  <button
                    onClick={() => showError('Покупка скоро!')}
                    className="w-full py-4 rounded-2xl font-bold text-white bg-blue-500"
                  >
                    Купить
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-3xl bg-[#1c1c1e] border border-white/5 shadow-lg">
                {(profile as any)?.studio_song ? (
                  <div className="text-center">
                    <h3 className="font-bold text-lg mb-4 text-white">Ваш трек</h3>
                    {(profile as any).studio_song.cover && (
                      <div className="w-32 h-32 mx-auto rounded-2xl overflow-hidden mb-4 shadow-xl">
                        <img src={(profile as any).studio_song.cover} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="p-4 rounded-2xl bg-black/20 mb-4 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center text-white bg-blue-500">
                        <PlayIcon size={24} />
                      </div>
                      <div className="text-left flex-1">
                        <p className="font-bold text-[16px] text-white">{(profile as any).studio_song.title}</p>
                        <p className="text-sm text-gray-400">{(profile as any).studio_song.artist}</p>
                      </div>
                    </div>
                    <audio controls src={(profile as any).studio_song.url} className="w-full" />
                    <p className="text-xs text-red-400 mt-4">Вы уже использовали свой шанс.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg mb-4 text-white">Загрузка трека</h3>
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1 text-gray-400">Название</label>
                      <input
                        type="text" value={songTitle} onChange={e => setSongTitle(e.target.value)}
                        className="w-full p-3 rounded-xl bg-black/20 border border-white/5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1 text-gray-400">Исполнитель</label>
                      <input
                        type="text" value={songArtist} onChange={e => setSongArtist(e.target.value)}
                        className="w-full p-3 rounded-xl bg-black/20 border border-white/5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase mb-1 text-gray-400">Текст</label>
                      <textarea
                        value={songLyrics} onChange={e => setSongLyrics(e.target.value)}
                        className="w-full p-3 rounded-xl bg-black/20 border border-white/5 h-20 resize-none text-white"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => studioCoverRef.current?.click()}
                        className="flex-1 p-3 rounded-xl bg-white/5 font-bold text-xs text-white active:scale-95 transition-transform"
                      >
                        Обложка
                      </button>
                      <button
                        onClick={() => studioBannerRef.current?.click()}
                        className="flex-1 p-3 rounded-xl bg-white/5 font-bold text-xs text-white active:scale-95 transition-transform"
                      >
                        Баннер
                      </button>
                      <input type="file" ref={studioCoverRef} hidden accept="image/*" onChange={(e) => handleStudioImage(e, 'cover')} />
                      <input type="file" ref={studioBannerRef} hidden accept="image/*" onChange={(e) => handleStudioImage(e, 'banner')} />
                    </div>
                    <div className="pt-2">
                      <button
                        onClick={() => studioAudioRef.current?.click()}
                        disabled={isUploadingStudio}
                        className="w-full py-4 rounded-xl font-bold text-white bg-blue-500 disabled:opacity-50"
                      >
                        {isUploadingStudio ? 'Загрузка...' : 'Загрузить трек'}
                      </button>
                      <input type="file" ref={studioAudioRef} hidden accept="audio/*" onChange={handleStudioUpload} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {subPage === 'scan_qr' && (
        <div>
          <SubPageHeader title="Сканировать QR" onBack={() => setSubPage('main')} />
          <div className="p-4 flex flex-col items-center">
            <p className="text-sm text-center mb-6 px-4 text-gray-400">
              Наведите камеру на QR-код в профиле или на карте FLC другого пользователя.
            </p>
            <div id="reader" className="w-full max-w-sm rounded-3xl overflow-hidden bg-black border border-white/10 shadow-2xl min-h-[300px]"></div>
          </div>
        </div>
      )}

    </div>
  );
        }
