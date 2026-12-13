import { motion } from 'framer-motion';
import { CSSProperties } from 'react';

export type GiftType = 'heart' | 'mask' | 'crown' | 'mic' | 'headphones' | 'lightstick' | 'football';

interface GiftProps {
  type?: GiftType;
  size?: number;
  isStatic?: boolean;
}

// ============================================
// ВСПОМОГАТЕЛЬНЫЕ КОМПОНЕНТЫ
// ============================================

const Sparkles = ({ color, size, count = 6 }: { color: string; size: number; count?: number }) => (
  <>
    {[...Array(count)].map((_, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
        animate={{
          opacity: [0, 1, 0.8, 0],
          scale: [0.3, 1, 0.8, 0.3],
          x: [(Math.random() - 0.5) * size * 0.3, (Math.random() - 0.5) * size * 0.9],
          y: [0, -size * 0.4, -size * 0.8, -size * 1.1],
          rotate: [0, Math.random() * 360],
        }}
        transition={{
          duration: 2 + Math.random(),
          repeat: Infinity,
          delay: i * 0.25,
          ease: 'easeOut',
        }}
        style={{
          position: 'absolute',
          width: size * 0.035,
          height: size * 0.035,
          background: `radial-gradient(circle, #fff 0%, ${color} 50%, transparent 100%)`,
          borderRadius: '50%',
          boxShadow: `0 0 ${size * 0.08}px ${color}, 0 0 ${size * 0.15}px ${color}40`,
          top: '65%',
          left: '50%',
          zIndex: 50,
          pointerEvents: 'none',
        }}
      />
    ))}
  </>
);

// Ambient Glow — статичная тень позади
const AmbientGlow = ({ color, size, intensity = 0.5 }: { color: string; size: number; intensity?: number }) => (
  <div
    style={{
      position: 'absolute',
      inset: -size * 0.1,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${color} 0%, transparent 65%)`,
      opacity: intensity,
      pointerEvents: 'none',
      zIndex: 0,
    }}
  />
);

// Ground Shadow — тень под объектом (создаёт ощущение парения)
const GroundShadow = ({ size }: { size: number }) => (
  <motion.div
    animate={{ scale: [1, 0.85, 1], opacity: [0.4, 0.2, 0.4] }}
    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
    style={{
      position: 'absolute',
      bottom: -size * 0.02,
      left: '50%',
      transform: 'translateX(-50%)',
      width: size * 0.5,
      height: size * 0.08,
      borderRadius: '50%',
      background: 'radial-gradient(ellipse, rgba(0,0,0,0.7) 0%, transparent 70%)',
      zIndex: 1,
      pointerEvents: 'none',
    }}
  />
);

export default function GiftAnimation({ type = 'heart', size = 100, isStatic = false }: GiftProps) {

  // ============================================
  // АНИМАЦИИ
  // ============================================
  const float = isStatic ? {} : {
    y: [0, -size * 0.08, 0],
    transition: { duration: 3.5, repeat: Infinity, ease: 'easeInOut' as const },
  };

  const pulse = isStatic ? {} : {
    scale: [1, 1.06, 1],
    opacity: [0.5, 0.85, 0.5],
    transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' as const },
  };

  const rotateY3D = isStatic ? {} : {
    rotateY: 360,
    transition: { duration: 5, repeat: Infinity, ease: 'linear' as const },
  };

  const shake = isStatic ? {} : {
    rotate: [-3, 3, -3],
    y: [0, -size * 0.05, 0],
    transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' as const },
  };

  const containerStyle: CSSProperties = {
    width: size,
    height: size,
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    perspective: '1200px',
    transformStyle: 'preserve-3d',
  };

  // ============================================
  // РЕНДЕР
  // ============================================
  return (
    <div style={containerStyle}>

      {/* ========== ❤️ СЕРДЦЕ (3D с тенями и бликами) ========== */}
      {type === 'heart' && (
        <motion.div animate={float} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AmbientGlow color="rgba(239,68,68,0.7)" size={size} intensity={0.6} />
          <GroundShadow size={size} />
          {!isStatic && <Sparkles color="#ff6b6b" size={size} count={5} />}

          <div style={{
            width: size * 0.62,
            height: size * 0.62,
            transform: 'rotate(-45deg)',
            marginTop: size * 0.1,
            position: 'relative',
            zIndex: 10,
            transformStyle: 'preserve-3d',
          }}>
            {/* Слой 1: Базовая форма (тело) */}
            <div style={{
              position: 'absolute', width: '100%', height: '100%',
              background: 'radial-gradient(circle at 30% 25%, #ff8a8a 0%, #ef4444 35%, #b91c1c 70%, #7f1d1d 100%)',
              borderRadius: '50% 50% 0 50%',
              left: '-50%', top: 0,
            }} />
            <div style={{
              position: 'absolute', width: '100%', height: '100%',
              background: 'radial-gradient(circle at 70% 25%, #ff8a8a 0%, #ef4444 35%, #b91c1c 70%, #7f1d1d 100%)',
              borderRadius: '50% 50% 50% 0',
              left: 0, top: '-50%',
            }} />

            {/* Слой 2: Внутренняя тень (ambient occlusion) */}
            <div style={{
              position: 'absolute', width: '100%', height: '100%',
              background: 'radial-gradient(circle at center, transparent 30%, rgba(0,0,0,0.5) 100%)',
              borderRadius: '50% 50% 0 50%',
              left: '-50%', top: 0,
              mixBlendMode: 'multiply',
            }} />
            <div style={{
              position: 'absolute', width: '100%', height: '100%',
              background: 'radial-gradient(circle at center, transparent 30%, rgba(0,0,0,0.5) 100%)',
              borderRadius: '50% 50% 50% 0',
              left: 0, top: '-50%',
              mixBlendMode: 'multiply',
            }} />

            {/* Слой 3: Острие (нижняя точка) */}
            <div style={{
              position: 'absolute', width: '100%', height: '100%',
              background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 50%, #450a0a 100%)',
              left: '-50%', top: '-50%',
              zIndex: -1,
              boxShadow: 'inset 3px 3px 8px rgba(0,0,0,0.6)',
            }} />

            {/* Слой 4: Специкулярный блик (глянец) */}
            <div style={{
              position: 'absolute', width: '60%', height: '45%',
              background: 'radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.3) 40%, transparent 75%)',
              borderRadius: '50%',
              top: '12%', left: '12%',
              transform: 'rotate(-25deg)',
              zIndex: 20,
              filter: 'blur(1px)',
            }} />

            {/* Слой 5: Rim light (краевой свет) */}
            <div style={{
              position: 'absolute', width: '100%', height: '100%',
              borderRadius: '50% 50% 0 50%',
              left: '-50%', top: 0,
              background: 'radial-gradient(circle at 80% 80%, transparent 60%, rgba(255,150,150,0.3) 100%)',
              zIndex: 15,
              mixBlendMode: 'screen',
            }} />

            {/* Слой 6: Мелкая искра на поверхности */}
            <div style={{
              position: 'absolute', width: '8%', height: '8%',
              borderRadius: '50%',
              background: 'radial-gradient(circle, #fff 0%, transparent 70%)',
              top: '25%', left: '65%',
              zIndex: 25,
              boxShadow: '0 0 6px rgba(255,255,255,0.9)',
            }} />
          </div>
        </motion.div>
      )}

      {/* ========== 👑 КОРОНА (Золотая, с драгоценностями) ========== */}
      {type === 'crown' && (
        <motion.div animate={float} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AmbientGlow color="rgba(234,179,8,0.7)" size={size} intensity={0.6} />
          <GroundShadow size={size} />
          {!isStatic && <Sparkles color="#fde047" size={size} count={7} />}

          <div style={{
            width: size * 0.85, height: size * 0.7,
            position: 'relative',
            marginTop: size * 0.12,
            zIndex: 10,
            transformStyle: 'preserve-3d',
          }}>
            {/* Задние зубцы (глубина) */}
            <div style={{
              position: 'absolute', bottom: '30%', left: '10%',
              width: '25%', height: '55%',
              background: 'linear-gradient(to top, #a16207, #713f12)',
              clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
              zIndex: 1,
              filter: 'brightness(0.7)',
            }} />
            <div style={{
              position: 'absolute', bottom: '30%', right: '10%',
              width: '25%', height: '55%',
              background: 'linear-gradient(to top, #a16207, #713f12)',
              clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
              zIndex: 1,
              filter: 'brightness(0.7)',
            }} />

            {/* Передние зубцы */}
            <div style={{
              position: 'absolute', bottom: '30%', left: '0%',
              width: '33%', height: '70%',
              background: 'linear-gradient(to top right, #fde047 0%, #eab308 50%, #a16207 100%)',
              clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
              zIndex: 2,
              filter: 'drop-shadow(2px 2px 3px rgba(0,0,0,0.5))',
            }} />
            <div style={{
              position: 'absolute', bottom: '30%', left: '33.5%',
              width: '33%', height: '95%',
              background: 'linear-gradient(to top, #fde047 0%, #eab308 50%, #a16207 100%)',
              clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
              zIndex: 3,
              filter: 'drop-shadow(0 0 4px rgba(234,179,8,0.8))',
            }} />
            <div style={{
              position: 'absolute', bottom: '30%', right: '0%',
              width: '33%', height: '70%',
              background: 'linear-gradient(to top left, #fde047 0%, #eab308 50%, #a16207 100%)',
              clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
              zIndex: 2,
              filter: 'drop-shadow(-2px 2px 3px rgba(0,0,0,0.5))',
            }} />

            {/* Основа (обод) */}
            <div style={{
              position: 'absolute', bottom: 0,
              width: '100%', height: '42%',
              borderRadius: '6px 6px 20px 20px',
              background: 'linear-gradient(to bottom, #fef08a 0%, #fde047 20%, #eab308 60%, #a16207 100%)',
              zIndex: 10,
              boxShadow: 'inset 0 8px 12px rgba(255,255,255,0.6), inset 0 -8px 15px rgba(0,0,0,0.4), 0 12px 25px rgba(0,0,0,0.6)',
            }}>
              {/* Глянцевый блик на ободе */}
              <div style={{
                position: 'absolute', top: '15%', left: '5%',
                width: '90%', height: '20%',
                background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.8), transparent)',
                borderRadius: '50%',
                opacity: 0.6,
              }} />

              {/* Рубин левый */}
              <div style={{
                position: 'absolute', top: '25%', left: '18%',
                width: '16%', height: '55%',
                borderRadius: '50%',
                background: 'radial-gradient(circle at 30% 30%, #fca5a5 0%, #dc2626 50%, #7f1d1d 100%)',
                boxShadow: 'inset -3px -3px 6px rgba(0,0,0,0.7), 0 0 12px rgba(239,68,68,0.8)',
              }}>
                <div style={{ position: 'absolute', top: '15%', left: '20%', width: '25%', height: '25%', borderRadius: '50%', background: 'rgba(255,255,255,0.8)', filter: 'blur(1px)' }} />
              </div>

              {/* Рубин правый */}
              <div style={{
                position: 'absolute', top: '25%', right: '18%',
                width: '16%', height: '55%',
                borderRadius: '50%',
                background: 'radial-gradient(circle at 30% 30%, #fca5a5 0%, #dc2626 50%, #7f1d1d 100%)',
                boxShadow: 'inset -3px -3px 6px rgba(0,0,0,0.7), 0 0 12px rgba(239,68,68,0.8)',
              }}>
                <div style={{ position: 'absolute', top: '15%', left: '20%', width: '25%', height: '25%', borderRadius: '50%', background: 'rgba(255,255,255,0.8)', filter: 'blur(1px)' }} />
              </div>

              {/* Сапфир центральный */}
              <div style={{
                position: 'absolute', top: '-40%', left: '40%',
                width: '20%', height: '140%',
                transform: 'rotate(45deg)',
                background: 'radial-gradient(circle at 30% 30%, #93c5fd 0%, #3b82f6 40%, #1e40af 100%)',
                boxShadow: 'inset -2px -2px 6px rgba(0,0,0,0.6), 0 0 15px rgba(59,130,246,0.7)',
              }}>
                <div style={{ position: 'absolute', top: '10%', left: '10%', width: '30%', height: '30%', background: 'rgba(255,255,255,0.7)', transform: 'rotate(0deg)' }} />
              </div>
            </div>

            {/* Алмаз на центральном зубце */}
            <div style={{
              position: 'absolute', bottom: '115%', left: '42%',
              width: '16%', height: '16%',
              transform: 'rotate(45deg)',
              background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #bae6fd 40%, #38bdf8 100%)',
              boxShadow: '0 0 18px rgba(255,255,255,0.9), 0 0 30px rgba(56,189,248,0.6)',
              zIndex: 20,
            }} />
          </div>
        </motion.div>
      )}

      {/* ========== 🎭 МАСКА (Анонимус, 3D) ========== */}
      {type === 'mask' && (
        <motion.div animate={shake} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AmbientGlow color="rgba(168,85,247,0.5)" size={size} intensity={0.5} />
          <GroundShadow size={size} />

          <div style={{
            width: size * 0.82, height: size * 0.92,
            position: 'relative',
            zIndex: 10,
            transformStyle: 'preserve-3d',
          }}>
            {/* Волосы (задний слой) */}
            <div style={{
              position: 'absolute', top: 0, left: '8%',
              width: '84%', height: '55%',
              borderRadius: '50% 50% 30% 30%',
              background: 'linear-gradient(to bottom, #374151 0%, #111827 50%, #000 100%)',
              boxShadow: 'inset 0 -5px 15px rgba(255,255,255,0.1), 0 8px 20px rgba(0,0,0,0.7)',
              zIndex: 1,
            }} />

            {/* Лицо (основа) */}
            <div style={{
              position: 'absolute', top: '10%', left: '4%',
              width: '92%', height: '88%',
              borderRadius: '50% 50% 42% 42%',
              background: 'radial-gradient(ellipse at 50% 30%, #ffffff 0%, #f3f4f6 30%, #d1d5db 70%, #9ca3af 100%)',
              boxShadow: 'inset -10px -10px 25px rgba(0,0,0,0.35), inset 8px 8px 20px rgba(255,255,255,0.9), 0 15px 30px rgba(0,0,0,0.6)',
              zIndex: 2,
            }}>
              {/* Румянец */}
              <div style={{ position: 'absolute', top: '58%', left: '8%', width: '18%', height: '12%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,150,150,0.5), transparent 70%)', filter: 'blur(4px)' }} />
              <div style={{ position: 'absolute', top: '58%', right: '8%', width: '18%', height: '12%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,150,150,0.5), transparent 70%)', filter: 'blur(4px)' }} />

              {/* Брови */}
              <div style={{ position: 'absolute', top: '30%', left: '18%', width: '22%', height: '4%', background: '#111', borderRadius: '10px', transform: 'rotate(-18deg)', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }} />
              <div style={{ position: 'absolute', top: '30%', right: '18%', width: '22%', height: '4%', background: '#111', borderRadius: '10px', transform: 'rotate(18deg)', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }} />

              {/* Глаза */}
              <div style={{ position: 'absolute', top: '42%', left: '22%', width: '18%', height: '10%', background: 'radial-gradient(ellipse, #111 40%, #333 100%)', borderRadius: '50%', transform: 'rotate(-10deg)' }}>
                <div style={{ position: 'absolute', top: '15%', left: '20%', width: '30%', height: '30%', background: '#fff', borderRadius: '50%', opacity: 0.9 }} />
              </div>
              <div style={{ position: 'absolute', top: '42%', right: '22%', width: '18%', height: '10%', background: 'radial-gradient(ellipse, #111 40%, #333 100%)', borderRadius: '50%', transform: 'rotate(10deg)' }}>
                <div style={{ position: 'absolute', top: '15%', right: '20%', width: '30%', height: '30%', background: '#fff', borderRadius: '50%', opacity: 0.9 }} />
              </div>

              {/* Нос */}
              <div style={{ position: 'absolute', top: '48%', left: '42%', width: '16%', height: '16%', background: 'linear-gradient(to bottom, #e5e7eb, #9ca3af)', borderRadius: '50% 50% 40% 40%', opacity: 0.6 }} />

              {/* Усы */}
              <div style={{ position: 'absolute', bottom: '28%', left: '8%', width: '84%', height: '16%', background: '#111', borderRadius: '50% 50% 15% 15%', transform: 'scaleY(0.7)', boxShadow: 'inset 0 -3px 8px rgba(255,255,255,0.15), 0 4px 8px rgba(0,0,0,0.4)' }} />

              {/* Бородка */}
              <div style={{ position: 'absolute', bottom: '10%', left: '40%', width: '20%', height: '18%', background: '#111', clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />
            </div>

            {/* Блик на лице */}
            <div style={{
              position: 'absolute', top: '20%', left: '25%',
              width: '25%', height: '15%',
              borderRadius: '50%',
              background: 'radial-gradient(ellipse, rgba(255,255,255,0.8), transparent 70%)',
              filter: 'blur(2px)',
              zIndex: 3,
              pointerEvents: 'none',
            }} />
          </div>
        </motion.div>
      )}

      {/* ========== 🎙️ МИКРОФОН ========== */}
      {type === 'mic' && (
        <motion.div animate={isStatic ? {} : { ...float, rotate: [-3, 3, -3] }} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AmbientGlow color="rgba(59,130,246,0.7)" size={size} intensity={0.6} />
          <GroundShadow size={size} />

          {!isStatic && (
            <>
              <motion.div animate={{ scale: [1, 1.5], opacity: [0.6, 0] }} transition={{ duration: 2, repeat: Infinity }} style={{ position: 'absolute', width: '70%', height: '70%', borderRadius: '50%', border: '2px solid rgba(96,165,250,0.7)' }} />
              <motion.div animate={{ scale: [1, 1.7], opacity: [0.4, 0] }} transition={{ duration: 2, delay: 0.4, repeat: Infinity }} style={{ position: 'absolute', width: '70%', height: '70%', borderRadius: '50%', border: '2px solid rgba(168,85,247,0.5)' }} />
              <motion.div animate={{ scale: [1, 1.9], opacity: [0.2, 0] }} transition={{ duration: 2, delay: 0.8, repeat: Infinity }} style={{ position: 'absolute', width: '70%', height: '70%', borderRadius: '50%', border: '2px solid rgba(96,165,250,0.3)' }} />
            </>
          )}

          <div style={{ width: size * 0.42, height: size * 0.82, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10 }}>
            {/* Голова */}
            <div style={{
              width: '100%', height: '68%',
              borderRadius: '100px',
              position: 'relative',
              overflow: 'hidden',
              background: 'linear-gradient(90deg, #475569 0%, #94a3b8 15%, #e2e8f0 40%, #f8fafc 50%, #e2e8f0 60%, #94a3b8 85%, #475569 100%)',
              boxShadow: 'inset 0 0 20px rgba(0,0,0,0.5), 0 15px 25px rgba(0,0,0,0.7)',
            }}>
              {/* Сетка */}
              <div style={{
                position: 'absolute', inset: '6px', borderRadius: '95px',
                background: `
                  repeating-linear-gradient(45deg, #0f172a 0px, #0f172a 2px, transparent 2px, transparent 4px),
                  repeating-linear-gradient(-45deg, #0f172a 0px, #0f172a 2px, transparent 2px, transparent 4px),
                  radial-gradient(circle at 50% 50%, #1e293b 0%, #000 100%)
                `,
                boxShadow: 'inset 0 0 20px rgba(0,0,0,1)',
              }} />

              {/* Неоновая рамка */}
              <div style={{
                position: 'absolute', inset: 0, borderRadius: '100px',
                border: '2px solid rgba(96,165,250,0.8)',
                boxShadow: '0 0 20px rgba(96,165,250,0.7), inset 0 0 10px rgba(96,165,250,0.4)',
              }} />

              {/* Блик металла */}
              <div style={{
                position: 'absolute', top: '8%', left: '18%',
                width: '15%', height: '55%',
                background: 'linear-gradient(to bottom, rgba(255,255,255,0.9), transparent)',
                borderRadius: '50%',
                filter: 'blur(1.5px)',
              }} />

              {/* Точка на сетке */}
              <div style={{
                position: 'absolute', top: '50%', left: '50%',
                width: '8%', height: '8%',
                transform: 'translate(-50%, -50%)',
                borderRadius: '50%',
                background: 'radial-gradient(circle, #60a5fa 0%, transparent 70%)',
                boxShadow: '0 0 10px #60a5fa',
              }} />
            </div>

            {/* Ножка */}
            <div style={{
              width: '42%', height: '35%',
              borderRadius: '0 0 12px 12px',
              background: 'linear-gradient(90deg, #0f172a 0%, #475569 50%, #0f172a 100%)',
              marginTop: '-2px',
              boxShadow: '0 10px 15px rgba(0,0,0,0.8), inset 0 3px 5px rgba(255,255,255,0.15)',
              position: 'relative',
              zIndex: 5,
            }}>
              <div style={{ width: '100%', height: '3px', background: '#1e293b', marginTop: '25%' }} />
              <div style={{ width: '100%', height: '3px', background: '#1e293b', marginTop: '20%' }} />
              <div style={{ width: '100%', height: '3px', background: '#1e293b', marginTop: '20%' }} />
            </div>
          </div>
        </motion.div>
      )}

      {/* ========== 🎧 НАУШНИКИ ========== */}
      {type === 'headphones' && (
        <motion.div animate={isStatic ? {} : { ...float, rotateZ: [-4, 4, -4] }} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AmbientGlow color="rgba(168,85,247,0.7)" size={size} intensity={0.6} />
          <GroundShadow size={size} />
          {!isStatic && <Sparkles color="#c084fc" size={size} count={4} />}

          <div style={{ width: size * 0.85, height: size * 0.85, position: 'relative', zIndex: 10 }}>
            {/* Дуга (внешняя) */}
            <div style={{
              position: 'absolute', top: 0, left: '10%',
              width: '80%', height: '80%',
              border: '13px solid transparent',
              borderTopColor: '#a855f7',
              borderLeftColor: '#a855f7',
              borderRightColor: '#a855f7',
              borderRadius: '50% 50% 0 0',
              boxShadow: '0 -8px 20px rgba(168,85,247,0.8), inset 0 5px 10px rgba(255,255,255,0.2)',
              filter: 'drop-shadow(0 -3px 6px rgba(76,29,149,0.5))',
            }} />

            {/* Дуга (внутренняя, темнее) */}
            <div style={{
              position: 'absolute', top: '5px', left: '13%',
              width: '74%', height: '76%',
              border: '4px solid transparent',
              borderTopColor: '#4c1d95',
              borderLeftColor: '#4c1d95',
              borderRightColor: '#4c1d95',
              borderRadius: '50% 50% 0 0',
              zIndex: 2,
            }} />

            {/* Блик на дуге */}
            <div style={{
              position: 'absolute', top: '15%', left: '28%',
              width: '20%', height: '30%',
              border: '3px solid transparent',
              borderTopColor: 'rgba(255,255,255,0.5)',
              borderLeftColor: 'rgba(255,255,255,0.5)',
              borderRadius: '50% 0 0 0',
              zIndex: 3,
            }} />

            {/* Левый амбушюр */}
            <div style={{
              position: 'absolute', bottom: '5%', left: 0,
              width: '32%', height: '48%',
              borderRadius: '20px',
              background: 'radial-gradient(ellipse at 40% 30%, #3b0764 0%, #1e1b4b 40%, #000 100%)',
              boxShadow: 'inset 6px 6px 15px rgba(255,255,255,0.1), inset -6px -6px 15px rgba(0,0,0,0.9), 0 15px 25px rgba(0,0,0,0.8)',
              zIndex: 5,
            }}>
              <div style={{ position: 'absolute', top: '15%', right: '12%', width: '14%', height: '70%', background: '#d8b4fe', borderRadius: '10px', boxShadow: '0 0 15px #d8b4fe, 0 0 25px #a855f7' }} />
            </div>

            {/* Правый амбушюр */}
            <div style={{
              position: 'absolute', bottom: '5%', right: 0,
              width: '32%', height: '48%',
              borderRadius: '20px',
              background: 'radial-gradient(ellipse at 60% 30%, #3b0764 0%, #1e1b4b 40%, #000 100%)',
              boxShadow: 'inset -6px 6px 15px rgba(255,255,255,0.1), inset 6px -6px 15px rgba(0,0,0,0.9), 0 15px 25px rgba(0,0,0,0.8)',
              zIndex: 5,
            }}>
              <div style={{ position: 'absolute', top: '15%', left: '12%', width: '14%', height: '70%', background: '#d8b4fe', borderRadius: '10px', boxShadow: '0 0 15px #d8b4fe, 0 0 25px #a855f7' }} />
            </div>
          </div>
        </motion.div>
      )}

      {/* ========== ✨ ПАЛОЧКА ========== */}
      {type === 'lightstick' && (
        <motion.div animate={isStatic ? {} : { rotate: [-12, 12, -12], y: [0, -5, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AmbientGlow color="rgba(236,72,153,0.8)" size={size} intensity={0.7} />
          <GroundShadow size={size} />
          {!isStatic && <Sparkles color="#f9a8d4" size={size} count={8} />}

          <div style={{ width: size * 0.35, height: size * 0.92, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10 }}>
            {/* Ручка */}
            <div style={{
              width: '62%', height: '38%',
              marginTop: '62%',
              borderRadius: '6px',
              background: 'linear-gradient(90deg, #000 0%, #333 50%, #000 100%)',
              boxShadow: '0 10px 20px rgba(0,0,0,0.8), inset 0 3px 5px rgba(255,255,255,0.1)',
              zIndex: 10,
              position: 'relative',
            }}>
              <div style={{ width: '100%', height: '4px', background: '#ec4899', marginTop: '25%', boxShadow: '0 0 15px #ec4899, 0 0 25px #ec4899' }} />
              <div style={{ width: '80%', height: '2px', background: '#444', margin: '15% auto 0' }} />
            </div>

            {/* Светящаяся часть */}
            <div style={{
              position: 'absolute', top: '2%',
              width: '100%', height: '62%',
              borderRadius: '50px 50px 15px 15px',
              background: 'linear-gradient(to top, #ec4899 0%, #f9a8d4 30%, #fbcfe8 60%, #ffffff 100%)',
              boxShadow: 'inset 0 -15px 25px rgba(0,0,0,0.4), inset 5px 5px 15px rgba(255,255,255,0.5), 0 0 45px rgba(236,72,153,0.9), 0 0 80px rgba(236,72,153,0.5)',
              zIndex: 1,
              overflow: 'hidden',
            }}>
              {/* Внутренний стержень */}
              <div style={{
                position: 'absolute', left: '47%', top: '8%',
                width: '6%', height: '84%',
                background: 'linear-gradient(to bottom, #fff 0%, #fbcfe8 100%)',
                borderRadius: '10px',
                filter: 'blur(0.5px)',
                boxShadow: '0 0 15px #fff',
              }} />

              {/* Блик сверху */}
              <div style={{
                position: 'absolute', top: '5%', left: '20%',
                width: '20%', height: '30%',
                borderRadius: '50%',
                background: 'radial-gradient(ellipse, rgba(255,255,255,0.9), transparent 70%)',
                filter: 'blur(2px)',
              }} />

              {/* Звезда на конце */}
              <div style={{
                position: 'absolute', top: '-12%', left: '50%',
                transform: 'translateX(-50%)',
                width: '35%', height: '35%',
                background: 'radial-gradient(circle at 50% 50%, #fff 0%, #fbcfe8 100%)',
                clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
                filter: 'drop-shadow(0 0 15px #fff) drop-shadow(0 0 25px #f9a8d4)',
              }} />
            </div>
          </div>
        </motion.div>
      )}

      {/* ========== ⚽ МЯЧ ========== */}
      {type === 'football' && (
        <div style={{ width: size, height: size, position: 'relative', perspective: '1000px' }}>
          <div style={{
            position: 'absolute', bottom: -size * 0.02, left: '50%', transform: 'translateX(-50%)',
            width: size * 0.7, height: size * 0.12, borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(0,0,0,0.8) 0%, transparent 70%)',
            filter: 'blur(6px)',
            zIndex: 1,
          }} />

          <motion.div animate={rotateY3D} style={{ width: '100%', height: '100%', transformStyle: 'preserve-3d', position: 'relative', zIndex: 10 }}>
            <div style={{
              width: '100%', height: '100%', borderRadius: '50%',
              position: 'relative', overflow: 'hidden',
              background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #f3f4f6 25%, #d1d5db 50%, #6b7280 85%, #1f2937 100%)',
              boxShadow: 'inset -25px -25px 50px rgba(0,0,0,0.8), inset 15px 15px 30px rgba(255,255,255,0.6), 0 25px 40px rgba(0,0,0,0.7)',
            }}>
              {/* Пятиугольники (черные пятна) */}
              <div style={{ position: 'absolute', top: '28%', left: '40%', width: '22%', height: '22%', background: 'radial-gradient(circle at 30% 30%, #374151 0%, #030712 100%)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)', filter: 'drop-shadow(0 4px 4px rgba(0,0,0,0.8))' }} />
              <div style={{ position: 'absolute', top: '-8%', left: '-8%', width: '32%', height: '32%', background: 'radial-gradient(circle at 30% 30%, #374151 0%, #030712 100%)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
              <div style={{ position: 'absolute', bottom: '-8%', right: '-8%', width: '32%', height: '32%', background: 'radial-gradient(circle at 30% 30%, #374151 0%, #030712 100%)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
              <div style={{ position: 'absolute', bottom: '5%', left: '-5%', width: '28%', height: '28%', background: 'radial-gradient(circle at 30% 30%, #374151 0%, #030712 100%)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
              <div style={{ position: 'absolute', top: '5%', right: '-5%', width: '28%', height: '28%', background: 'radial-gradient(circle at 30% 30%, #374151 0%, #030712 100%)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />

              {/* Глянцевый блик */}
              <div style={{
                position: 'absolute', top: '8%', left: '12%',
                width: '40%', height: '30%',
                borderRadius: '50%',
                background: 'radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.2) 50%, transparent 80%)',
                filter: 'blur(2px)',
              }} />

              {/* Тонкий блик по краю */}
              <div style={{
                position: 'absolute', bottom: '10%', right: '15%',
                width: '20%', height: '10%',
                borderRadius: '50%',
                background: 'radial-gradient(ellipse, rgba(255,255,255,0.5), transparent 70%)',
                filter: 'blur(3px)',
              }} />
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
          }
