import { useState, useRef, useEffect } from 'react';
import { XIcon, SendIcon } from './Icons';

export default function CircleRecorder({ onClose, onSend }: { onClose: () => void; onSend: (file: File) => void }) {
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
          audio: true,
        });
        setStream(currentStream);
        if (videoRef.current) {
          videoRef.current.srcObject = currentStream;
          videoRef.current.play().catch(() => {});
        }
      } catch {
        setCameraError(true);
      }
    };
    startCamera();
    return () => {
      if (currentStream) currentStream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    if (!isRecording) return;
    const int = setInterval(() => {
      setTimer((prev) => {
        if (prev >= 15) {
          if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
          }
          setIsRecording(false);
          return 15;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(int);
  }, [isRecording]);

  const startRecording = () => {
    if (!stream) return;
    chunks.current = [];

    const mimeTypes = ['video/mp4;codecs=h264', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
    let selected = 'video/webm';
    for (const type of mimeTypes) {
      if (MediaRecorder.isTypeSupported(type)) {
        selected = type;
        break;
      }
    }

    const recorder = new MediaRecorder(stream, { mimeType: selected });
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.current.push(e.data);
    };
    recorder.onstop = () => {
      setRecordedBlob(new Blob(chunks.current, { type: selected }));
    };

    recorder.start();
    setIsRecording(true);
    setTimer(0);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSend = () => {
    if (!recordedBlob) return;
    const isMp4 = recordedBlob.type.includes('mp4');
    const ext = isMp4 ? 'mp4' : 'webm';
    const file = new File([recordedBlob], `circle_${Date.now()}.${ext}`, { type: recordedBlob.type });
    onSend(file);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[999999] bg-[#0a0a0a] flex flex-col items-center justify-center overflow-hidden">
      {/* Простой градиент без blur */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 25% 25%, rgba(59,130,246,0.15) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(168,85,247,0.15) 0%, transparent 50%)',
        }}
      />

      <button
        onClick={onClose}
        className="absolute top-10 left-6 p-3 bg-white/10 rounded-full text-white z-50 border border-white/10 active:scale-90 transition-transform"
      >
        <XIcon size={24} />
      </button>

      {isRecording && (
        <div className="absolute top-12 flex items-center gap-2 px-4 py-1.5 bg-red-500/20 border border-red-500/30 rounded-full z-50">
          <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
          <span className="text-red-500 font-bold text-sm tracking-wider">
            00:{timer.toString().padStart(2, '0')} / 00:15
          </span>
        </div>
      )}

      <div className="relative flex items-center justify-center">
        {isRecording && (
          <div className="absolute w-[320px] h-[320px] rounded-full border-2 border-red-500/40 animate-ping pointer-events-none" />
        )}

        <div
          className={`relative w-72 h-72 rounded-full overflow-hidden shadow-2xl flex items-center justify-center bg-[#1c1c1e] border-4 transition-colors duration-300 ${
            isRecording ? 'border-red-500' : 'border-white/10'
          }`}
        >
          {cameraError ? (
            <div className="text-center px-4">
              <p className="text-white text-lg font-bold mb-2">Нет доступа к камере</p>
              <p className="text-gray-400 text-xs">Разрешите доступ в настройках</p>
            </div>
          ) : !recordedBlob ? (
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              style={{ transform: 'scaleX(-1)' }}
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
              muted
            />
          )}
        </div>
      </div>

      <div className="absolute bottom-16 flex items-center gap-8 z-50">
        {!recordedBlob ? (
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className="relative w-20 h-20 rounded-full flex items-center justify-center active:scale-95 transition-transform"
          >
            <div
              className={`absolute inset-0 rounded-full border-4 transition-all duration-200 ${
                isRecording ? 'border-red-500 scale-110' : 'border-white/30'
              }`}
            />
            <div
              className={`transition-all duration-200 flex items-center justify-center ${
                isRecording ? 'w-8 h-8 bg-red-500 rounded-md' : 'w-16 h-16 bg-red-500 rounded-full'
              }`}
            />
          </button>
        ) : (
          <div className="flex gap-4 bg-white/10 p-2 rounded-full border border-white/10">
            <button
              onClick={() => {
                setRecordedBlob(null);
                setTimer(0);
              }}
              className="px-6 py-3 rounded-full bg-black/40 text-white font-bold text-sm active:scale-95 transition-transform"
            >
              Переснять
            </button>
            <button
              onClick={handleSend}
              className="px-6 py-3 rounded-full bg-blue-500 text-white font-bold text-sm flex items-center gap-2 active:scale-95 transition-transform"
            >
              <SendIcon size={18} /> Отправить
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
