import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon, SendIcon } from './Icons';

export default function CircleRecorder({ onClose, onSend }: { onClose: () => void, onSend: (file: File) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [timer, setTimer] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState(false);
  const chunks = useRef<Blob[]>([]);

  useEffect(() => {
    let currentStream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        currentStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: true
        });
        setStream(currentStream);
        if (videoRef.current) {
          videoRef.current.srcObject = currentStream;
          videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        setCameraError(true);
      }
    };
    startCamera();

    return () => {
      if (currentStream) currentStream.getTracks().forEach(t => t.stop());
    };
  }, []);

  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setTimer(prev => {
          if (prev >= 15) { stopRecording(); return 15; }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // ✅ ИСПРАВЛЕННАЯ ФУНКЦИЯ ЗАПИСИ (С ПОДДЕРЖКОЙ MP4)
  const startRecording = () => {
    if (!stream) return;
    chunks.current = [];

    // Проверяем, какие форматы поддерживает устройство (MP4 приоритетнее)
    const mimeTypes = [
      'video/mp4;codecs=h264', 
      'video/mp4',
      'video/webm;codecs=vp9', 
      'video/webm;codecs=vp8', 
      'video/webm'
    ];
    
    let selectedMimeType = 'video/webm'; // По умолчанию
    
    for (const type of mimeTypes) {
      if (MediaRecorder.isTypeSupported(type)) {
        selectedMimeType = type;
        break;
      }
    }

    console.log('Запись кружочка в формате:', selectedMimeType);

    const mediaRecorder = new MediaRecorder(stream, { mimeType: selectedMimeType });
    mediaRecorderRef.current = mediaRecorder;
    
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.current.push(e.data);
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks.current, { type: selectedMimeType });
      setRecordedBlob(blob);
    };

    mediaRecorder.start();
    setIsRecording(true);
    setTimer(0);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // ✅ ИСПРАВЛЕННАЯ ОТПРАВКА (Динамическое расширение)
  const handleSend = () => {
    if (recordedBlob) {
      const isMp4 = recordedBlob.type.includes('mp4');
      const extension = isMp4 ? 'mp4' : 'webm';
      
      const file = new File([recordedBlob], `circle_${Date.now()}.${extension}`, { type: recordedBlob.type });
      onSend(file);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[999999] bg-black/95 flex flex-col items-center justify-center backdrop-blur-2xl overflow-hidden">
      
      {/* Фоновые градиенты */}
      <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl" />
      </div>

      {/* Кнопка закрытия */}
      <button onClick={onClose} className="absolute top-10 left-6 p-3 bg-white/10 rounded-full text-white z-50 backdrop-blur-md border border-white/10 active:scale-90 transition-transform">
        <XIcon size={24} />
      </button>

      {/* Таймер */}
      <AnimatePresence>
        {isRecording && (
          <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="absolute top-12 flex items-center gap-2 px-4 py-1.5 bg-red-500/20 border border-red-500/30 rounded-full backdrop-blur-md z-50">
            <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
            <span className="text-red-500 font-bold text-sm tracking-wider">00:{timer.toString().padStart(2, '0')} / 00:15</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Контейнер с видео */}
      <div className="relative flex items-center justify-center">
        
        {/* Пульсирующие кольца при записи */}
        {isRecording && (
          <>
            <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 2, repeat: Infinity }} className="absolute w-[320px] h-[320px] rounded-full border-2 border-red-500/40" />
            <motion.div animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0, 0.3] }} transition={{ duration: 2, delay: 0.3, repeat: Infinity }} className="absolute w-[320px] h-[320px] rounded-full border border-red-500/20" />
          </>
        )}

        <div className={`relative w-72 h-72 md:w-80 md:h-80 rounded-full overflow-hidden shadow-2xl flex items-center justify-center bg-[#1c1c1e] border-4 transition-colors duration-500 ${isRecording ? 'border-red-500' : 'border-white/10'}`}>
          {cameraError ? (
            <div className="text-center px-4">
              <p className="text-white text-lg font-bold mb-2">Нет доступа к камере</p>
              <p className="text-gray-400 text-xs">Разрешите доступ в настройках</p>
            </div>
          ) : !recordedBlob ? (
            <video 
              ref={videoRef} 
              className="w-full h-full object-cover" 
              style={{ transform: 'scaleX(-1)' }} /* Убираем зеркальность при записи */
              muted 
              playsInline 
              autoPlay 
            />
          ) : (
            <video 
              src={URL.createObjectURL(recordedBlob)} 
              className="w-full h-full object-cover" 
              autoPlay 
              loop 
              playsInline 
              muted // Отключаем звук для превью, чтобы не было эха
            />
          )}
          
          {/* Затемнение при записи */}
          {isRecording && <div className="absolute inset-0 bg-red-500/10 pointer-events-none" />}
        </div>
      </div>

      {/* Кнопки управления */}
      <div className="absolute bottom-16 flex items-center gap-8 z-50">
        {!recordedBlob ? (
          <button 
            onClick={isRecording ? stopRecording : startRecording} 
            className="relative w-20 h-20 rounded-full flex items-center justify-center group"
          >
            {/* Внешнее кольцо */}
            <div className={`absolute inset-0 rounded-full border-4 transition-all duration-300 ${isRecording ? 'border-red-500 scale-110' : 'border-white/30 group-hover:border-white/60'}`} />
            
            {/* Внутренняя кнопка */}
            <div className={`transition-all duration-300 flex items-center justify-center ${isRecording ? 'w-8 h-8 bg-red-500 rounded-md' : 'w-16 h-16 bg-red-500 rounded-full shadow-[0_0_20px_rgba(239,68,68,0.5)]'}`}>
              {!isRecording && <div className="w-14 h-14 bg-red-500 rounded-full border-2 border-white/20" />}
            </div>
          </button>
        ) : (
          <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex gap-4 bg-white/10 backdrop-blur-xl p-2 rounded-full border border-white/10 shadow-2xl">
            <button onClick={() => { setRecordedBlob(null); setTimer(0); }} className="px-6 py-3 rounded-full bg-black/40 text-white font-bold text-sm hover:bg-black/60 transition-colors">
              Переснять
            </button>
            <button onClick={handleSend} className="px-6 py-3 rounded-full bg-blue-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-500/30 hover:bg-blue-400 transition-colors">
              <SendIcon size={18} /> Отправить
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
