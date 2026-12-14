import { motion, AnimatePresence } from 'framer-motion';
import { CSSProperties } from 'react';

export type GiftType = 'heart' | 'mask' | 'crown' | 'mic' | 'headphones' | 'lightstick' | 'football';

interface GiftProps {
  type?: GiftType;
  size?: number;
  isStatic?: boolean;
}

// ============================================================
// ВСПОМОГАТЕЛЬНЫЕ КОМПОНЕНТЫ
// ============================================================

/** Светящиеся частицы вокруг подарка */
const Sparkles = ({
  color, size, count = 6, shape = 'circle',
}: { color: string; size: number; count?: number; shape?: 'circle' | 'star' | 'note' }) => {
  return (
    <>
      {[...Array(count)].map((_, i) => {
        const delay = i * 0.28;
        const driftX = (Math.random() - 0.5) * size * 0.9;
        const driftY = -(size * 0.5 + Math.random() * size * 0.6);
        const scaleStart = 0.3 + Math.random() * 0.3;
        const rot = Math.random() * 360;

        const baseStyle: CSSProperties = {
          position: 'absolute',
          width: size * 0.05,
          height: size * 0.05,
          background: `radial-gradient(circle, #fff 0%, ${color} 55%, transparent 100%)`,
          borderRadius: shape === 'circle' ? '50%' : shape === 'star' ? '20%' : '50%',
          boxShadow: `0 0 ${size * 0.06}px ${color}, 0 0 ${size * 0.14}px ${color}55`,
          top: '62%',
          left: '50%',
          zIndex: 40,
          pointerEvents: 'none',
        };

        if (shape === 'star') {
          baseStyle.clipPath =
            'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)';
        }

        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0, x: 0, y: 0, rotate: 0 }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [scaleStart * 0.4, 1, 0.9, 0.3],
              x: [0, driftX * 0.4, driftX],
              y: [0, driftY * 0.5, driftY],
              rotate: [0, rot / 2, rot],
            }}
            transition={{
              duration: 2.4 + Math.random() * 1.4,
              repeat: Infinity,
              delay,
              ease: 'easeOut',
            }}
            style={baseStyle}
          />
        );
      })}
    </>
  );
};

/** Мягкое фоновое свечение */
const AmbientGlow = ({
  color, size, intensity = 0.55, offsetY = 0,
}: { color: string; size: number; intensity?: number; offsetY?: number }) => (
  <div
    style={{
      position: 'absolute',
      inset: -size * 0.14,
      top: -size * 0.14 + offsetY,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${color} 0%, ${color}55 30%, transparent 70%)`,
      opacity: intensity,
      pointerEvents: 'none',
      zIndex: 0,
    }}
  />
);

/** Тень на "полу" под подарком */
const GroundShadow = ({ size, color = 'rgba(0,0,0,0.7)' }: { size: number; color?: string }) => (
  <motion.div
    animate={{ scale: [1, 0.85, 1], opacity: [0.45, 0.25, 0.45] }}
    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
    style={{
      position: 'absolute',
      bottom: -size * 0.04,
      left: '50%',
      transform: 'translateX(-50%)',
      width: size * 0.55,
      height: size * 0.09,
      borderRadius: '50%',
      background: `radial-gradient(ellipse, ${color} 0%, transparent 72%)`,
      zIndex: 1,
      pointerEvents: 'none',
    }}
  />
);

/** Краевое свечение (rim light) */
const RimLight = ({
  color, size, pos = 'top-left',
}: { color: string; size: number; pos?: 'top-left' | 'top-right' | 'bottom' }) => {
  const style: CSSProperties =
    pos === 'top-left'
      ? {
          top: -size * 0.02,
          left: -size * 0.02,
          background: `radial-gradient(circle at 20% 20%, ${color} 0%, transparent 60%)`,
        }
      : pos === 'top-right'
      ? {
          top: -size * 0.02,
          right: -size * 0.02,
          background: `radial-gradient(circle at 80% 20%, ${color} 0%, transparent 60%)`,
        }
      : {
          bottom: -size * 0.02,
          left: '50%',
          transform: 'translateX(-50%)',
          background: `radial-gradient(ellipse at 50% 80%, ${color} 0%, transparent 60%)`,
        };
  return (
    <div
      style={{
        position: 'absolute',
        width: size * 0.7,
        height: size * 0.7,
        pointerEvents: 'none',
        opacity: 0.55,
        zIndex: 2,
        ...style,
      }}
    />
  );
};

// ============================================================
// ОСНОВНОЙ КОМПОНЕНТ
// ============================================================

export default function GiftAnimation({ type = 'heart', size = 100, isStatic = false }: GiftProps) {
  // ----------------------------------------------------------
  // БАЗОВЫЕ АНИМАЦИИ
  // ----------------------------------------------------------
  const float = isStatic
    ? {}
    : { y: [0, -size * 0.075, 0], transition: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' as const } };

  const pulse = isStatic
    ? {}
    : { scale: [1, 1.06, 1], opacity: [0.55, 0.85, 0.55], transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' as const } };

  const slowPulse = isStatic
    ? {}
    : { scale: [1, 1.04, 1], transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' as const } };

  const rotateY3D = isStatic
    ? {}
    : { rotateY: 360, transition: { duration: 5.5, repeat: Infinity, ease: 'linear' as const } };

  const rotate3D = isStatic
    ? {}
    : { rotateY: [0, 360], rotateZ: [-2, 2, -2], transition: { rotateY: { duration: 6, repeat: Infinity, ease: 'linear' as const }, rotateZ: { duration: 3, repeat: Infinity, ease: 'easeInOut' as const } } };

  const shake = isStatic
    ? {}
    : { rotate: [-3, 3, -3], y: [0, -size * 0.05, 0], transition: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' as const } };

  const spin = isStatic
    ? {}
    : { rotate: 360, transition: { duration: 9, repeat: Infinity, ease: 'linear' as const } };

  const containerStyle: CSSProperties = {
    width: size,
    height: size,
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    perspective: '1300px',
    transformStyle: 'preserve-3d',
    overflow: 'visible',
  };

  return (
    <div style={containerStyle}>

      {/* ============================================================
          ❤️ СЕРДЦЕ — классическая форма с бликами и тенями
          ============================================================ */}
      {type === 'heart' && (
        <motion.div
          animate={float}
          style={{
            width: size, height: size, position: 'relative',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transformStyle: 'preserve-3d',
          }}
        >
          <AmbientGlow color="rgba(239,68,68,0.75)" size={size} intensity={0.55} />
          <GroundShadow size={size} color="rgba(127,29,29,0.6)" />
          <RimLight color="rgba(255,150,150,0.4)" size={size} pos="top-left" />
          {!isStatic && <Sparkles color="#ff6b6b" size={size} count={6} />}

          {/* Слой 1: задняя тень сердца (смещена вниз) */}
          <div
            style={{
              position: 'absolute',
              width: size * 0.55, height: size * 0.5,
              background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.5) 0%, transparent 70%)',
              borderRadius: '50%',
              transform: 'translateY(8%)',
              zIndex: 2,
            }}
          />

          {/* Слой 2: основное сердце */}
          <div
            style={{
              position: 'relative',
              width: size * 0.5, height: size * 0.45,
              zIndex: 10,
            }}
          >
            {/* Левая половина */}
            <div
              style={{
                position: 'absolute',
                left: '50%', top: '5%',
                width: '50%', height: '95%',
                background:
                  'radial-gradient(circle at 75% 25%, #ffb3b3 0%, #ff6b6b 25%, #ef4444 55%, #b91c1c 80%, #7f1d1d 100%)',
                borderRadius: '100% 100% 0 0',
                transform: 'rotate(-45deg)',
                transformOrigin: '0 100%',
                boxShadow:
                  'inset -6px -8px 14px rgba(0,0,0,0.5), inset 4px 4px 10px rgba(255,255,255,0.35)',
                overflow: 'hidden',
              }}
            >
              {/* Верхний глянцевый блик */}
              <div
                style={{
                  position: 'absolute',
                  top: '14%', left: '22%',
                  width: '45%', height: '32%',
                  background:
                    'radial-gradient(ellipse at 40% 30%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.3) 45%, transparent 80%)',
                  borderRadius: '50%',
                  filter: 'blur(0.8px)',
                }}
              />
              {/* Маленькая искра */}
              <div
                style={{
                  position: 'absolute',
                  top: '26%', right: '22%',
                  width: '8%', height: '8%',
                  background: 'radial-gradient(circle, #fff 0%, transparent 70%)',
                  borderRadius: '50%',
                  boxShadow: '0 0 4px rgba(255,255,255,0.9)',
                }}
              />
            </div>

            {/* Правая половина */}
            <div
              style={{
                position: 'absolute',
                left: '0%', top: '5%',
                width: '50%', height: '95%',
                background:
                  'radial-gradient(circle at 25% 25%, #ffb3b3 0%, #ff6b6b 25%, #ef4444 55%, #b91c1c 80%, #7f1d1d 100%)',
                borderRadius: '100% 100% 0 0',
                transform: 'rotate(45deg)',
                transformOrigin: '100% 100%',
                boxShadow:
                  'inset 6px -8px 14px rgba(0,0,0,0.5), inset -4px 4px 10px rgba(255,255,255,0.25)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '16%', right: '26%',
                  width: '38%', height: '26%',
                  background:
                    'radial-gradient(ellipse at 60% 30%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.2) 45%, transparent 80%)',
                  borderRadius: '50%',
                  filter: 'blur(1px)',
                }}
              />
            </div>

            {/* Нижний "нос" сердца (заострение) */}
            <div
              style={{
                position: 'absolute',
                left: '50%', top: '68%',
                width: '22%', height: '34%',
                transform: 'translateX(-50%) rotate(45deg)',
                background:
                  'linear-gradient(135deg, #b91c1c 0%, #7f1d1d 45%, #450a0a 100%)',
                boxShadow:
                  'inset -3px -3px 8px rgba(0,0,0,0.7), inset 3px 3px 6px rgba(255,100,100,0.3)',
                borderRadius: '0 0 30% 0',
                zIndex: -1,
              }}
            />
          </div>

          {/* Слой 3: тонкий контур */}
          {!isStatic && (
            <motion.div
              animate={{ opacity: [0.2, 0.5, 0.2] }}
              transition={{ duration: 2.4, repeat: Infinity }}
              style={{
                position: 'absolute',
                width: size * 0.62, height: size * 0.56,
                borderRadius: '50%',
                border: '1px solid rgba(255,120,120,0.35)',
                zIndex: 5,
                pointerEvents: 'none',
              }}
            />
          )}
        </motion.div>
      )}

      {/* ============================================================
          👑 КОРОНА — золотая, с драгоценностями и объёмом
          ============================================================ */}
      {type === 'crown' && (
        <motion.div
          animate={float}
          style={{
            width: size, height: size, position: 'relative',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transformStyle: 'preserve-3d',
          }}
        >
          <AmbientGlow color="rgba(234,179,8,0.8)" size={size} intensity={0.6} />
          <GroundShadow size={size} color="rgba(120,80,0,0.6)" />
          <RimLight color="rgba(254,240,138,0.5)" size={size} pos="top-right" />
          {!isStatic && <Sparkles color="#fde047" size={size} count={8} shape="star" />}

          <div
            style={{
              width: size * 0.85, height: size * 0.72,
              position: 'relative',
              marginTop: size * 0.1,
              transformStyle: 'preserve-3d',
              transform: 'rotateX(8deg)',
              zIndex: 10,
            }}
          >
            {/* === Задние зубцы (глубина) === */}
            <div
              style={{
                position: 'absolute',
                bottom: '32%', left: '12%',
                width: '24%', height: '52%',
                background: 'linear-gradient(to top, #713f12 0%, #a16207 100%)',
                clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                filter: 'brightness(0.55)',
                zIndex: 1,
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '32%', right: '12%',
                width: '24%', height: '52%',
                background: 'linear-gradient(to top, #713f12 0%, #a16207 100%)',
                clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                filter: 'brightness(0.55)',
                zIndex: 1,
              }}
            />

            {/* === Передние зубцы (3 штуки) === */}
            <div
              style={{
                position: 'absolute',
                bottom: '30%', left: '0%',
                width: '33%', height: '68%',
                background:
                  'linear-gradient(135deg, #fef08a 0%, #fde047 25%, #eab308 60%, #a16207 100%)',
                clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                zIndex: 2,
                filter: 'drop-shadow(2px 3px 3px rgba(0,0,0,0.55))',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '30%', left: '33.5%',
                width: '33%', height: '92%',
                background:
                  'linear-gradient(to top, #a16207 0%, #eab308 40%, #fde047 75%, #fef9c3 100%)',
                clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                zIndex: 4,
                filter: 'drop-shadow(0 0 6px rgba(234,179,8,0.9))',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '30%', right: '0%',
                width: '33%', height: '68%',
                background:
                  'linear-gradient(225deg, #fef08a 0%, #fde047 25%, #eab308 60%, #a16207 100%)',
                clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                zIndex: 2,
                filter: 'drop-shadow(-2px 3px 3px rgba(0,0,0,0.55))',
              }}
            />

            {/* === Основа короны (обод) === */}
            <div
              style={{
                position: 'absolute',
                bottom: 0, left: 0,
                width: '100%', height: '42%',
                borderRadius: '6px 6px 22px 22px',
                background:
                  'linear-gradient(to bottom, #fef9c3 0%, #fde047 18%, #eab308 55%, #a16207 90%, #713f12 100%)',
                zIndex: 10,
                boxShadow:
                  'inset 0 8px 12px rgba(255,255,255,0.7), inset 0 -8px 16px rgba(0,0,0,0.55), 0 12px 26px rgba(0,0,0,0.65)',
              }}
            >
              {/* Верхний глянец на ободе */}
              <div
                style={{
                  position: 'absolute',
                  top: '10%', left: '6%',
                  width: '88%', height: '18%',
                  background:
                    'linear-gradient(to right, transparent 0%, rgba(255,255,255,0.85) 50%, transparent 100%)',
                  borderRadius: '50%',
                  opacity: 0.65,
                }}
              />
              {/* Нижняя тень-борозда */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '12%', left: '4%',
                  width: '92%', height: '6%',
                  background:
                    'linear-gradient(to right, transparent, rgba(0,0,0,0.5), transparent)',
                  borderRadius: '50%',
                }}
              />

              {/* === Рубин левый === */}
              <div
                style={{
                  position: 'absolute',
                  top: '22%', left: '17%',
                  width: '15%', height: '56%',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle at 30% 30%, #fecaca 0%, #f87171 25%, #dc2626 55%, #7f1d1d 100%)',
                  boxShadow:
                    'inset -3px -3px 6px rgba(0,0,0,0.7), inset 2px 2px 4px rgba(255,255,255,0.5), 0 0 14px rgba(239,68,68,0.85)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '15%', left: '22%',
                    width: '28%', height: '26%',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.95), transparent 70%)',
                    filter: 'blur(0.8px)',
                  }}
                />
              </div>

              {/* === Рубин правый === */}
              <div
                style={{
                  position: 'absolute',
                  top: '22%', right: '17%',
                  width: '15%', height: '56%',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle at 30% 30%, #fecaca 0%, #f87171 25%, #dc2626 55%, #7f1d1d 100%)',
                  boxShadow:
                    'inset -3px -3px 6px rgba(0,0,0,0.7), inset 2px 2px 4px rgba(255,255,255,0.5), 0 0 14px rgba(239,68,68,0.85)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '15%', left: '22%',
                    width: '28%', height: '26%',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.95), transparent 70%)',
                    filter: 'blur(0.8px)',
                  }}
                />
              </div>

              {/* === Сапфир центральный === */}
              <div
                style={{
                  position: 'absolute',
                  top: '-38%', left: '40%',
                  width: '20%', height: '138%',
                  transform: 'rotate(45deg)',
                  background:
                    'radial-gradient(circle at 30% 30%, #dbeafe 0%, #60a5fa 25%, #3b82f6 50%, #1e40af 80%, #172554 100%)',
                  boxShadow:
                    'inset -3px -3px 8px rgba(0,0,0,0.7), inset 2px 2px 6px rgba(255,255,255,0.6), 0 0 18px rgba(59,130,246,0.85)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '12%', left: '12%',
                    width: '30%', height: '30%',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.95), transparent 70%)',
                    filter: 'blur(1px)',
                  }}
                />
              </div>
            </div>

            {/* === Алмаз на центральном зубце === */}
            <div
              style={{
                position: 'absolute',
                bottom: '112%', left: '42%',
                width: '16%', height: '16%',
                transform: 'rotate(45deg)',
                background:
                  'radial-gradient(circle at 30% 30%, #ffffff 0%, #e0f2fe 30%, #bae6fd 60%, #38bdf8 100%)',
                boxShadow:
                  '0 0 18px rgba(255,255,255,0.95), 0 0 32px rgba(56,189,248,0.65), inset -2px -2px 4px rgba(0,0,0,0.3)',
                zIndex: 20,
              }}
            />

            {/* === Левый алмаз на зубце === */}
            <div
              style={{
                position: 'absolute',
                bottom: '95%', left: '5%',
                width: '10%', height: '10%',
                transform: 'rotate(45deg)',
                background: 'radial-gradient(circle, #fff 0%, #bae6fd 50%, #38bdf8 100%)',
                boxShadow: '0 0 14px rgba(255,255,255,0.9)',
                zIndex: 15,
              }}
            />
            {/* === Правый алмаз на зубце === */}
            <div
              style={{
                position: 'absolute',
                bottom: '95%', right: '5%',
                width: '10%', height: '10%',
                transform: 'rotate(45deg)',
                background: 'radial-gradient(circle, #fff 0%, #bae6fd 50%, #38bdf8 100%)',
                boxShadow: '0 0 14px rgba(255,255,255,0.9)',
                zIndex: 15,
              }}
            />
          </div>
        </motion.div>
      )}

      {/* ============================================================
          🎭 МАСКА АНОНИМУСА — с объёмом и тенями
          ============================================================ */}
      {type === 'mask' && (
        <motion.div
          animate={shake}
          style={{
            width: size, height: size, position: 'relative',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transformStyle: 'preserve-3d',
          }}
        >
          <AmbientGlow color="rgba(168,85,247,0.55)" size={size} intensity={0.5} />
          <GroundShadow size={size} color="rgba(30,10,50,0.6)" />
          {!isStatic && <Sparkles color="#c084fc" size={size} count={4} />}

          <div
            style={{
              width: size * 0.82, height: size * 0.92,
              position: 'relative',
              zIndex: 10,
              transformStyle: 'preserve-3d',
              transform: 'rotateY(-4deg)',
            }}
          >
            {/* === Задний слой волос (тёмная подложка) === */}
            <div
              style={{
                position: 'absolute',
                top: 0, left: '8%',
                width: '84%', height: '55%',
                borderRadius: '50% 50% 30% 30%',
                background:
                  'linear-gradient(to bottom, #4b5563 0%, #1f2937 45%, #0a0a0a 100%)',
                boxShadow:
                  'inset 0 -6px 16px rgba(255,255,255,0.12), inset 0 8px 18px rgba(0,0,0,0.6), 0 8px 22px rgba(0,0,0,0.75)',
                zIndex: 1,
              }}
            />
            {/* Волосы: передний блеск */}
            <div
              style={{
                position: 'absolute',
                top: '2%', left: '16%',
                width: '34%', height: '16%',
                borderRadius: '50%',
                background:
                  'radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.4), transparent 70%)',
                filter: 'blur(1.5px)',
                zIndex: 2,
              }}
            />

            {/* === Лицо (основа) === */}
            <div
              style={{
                position: 'absolute',
                top: '10%', left: '4%',
                width: '92%', height: '88%',
                borderRadius: '50% 50% 42% 42%',
                background:
                  'radial-gradient(ellipse at 50% 30%, #ffffff 0%, #f3f4f6 25%, #e5e7eb 45%, #d1d5db 70%, #9ca3af 100%)',
                boxShadow:
                  'inset -12px -12px 26px rgba(0,0,0,0.35), inset 10px 10px 22px rgba(255,255,255,0.95), 0 16px 32px rgba(0,0,0,0.65)',
                zIndex: 3,
                overflow: 'hidden',
              }}
            >
              {/* Румянец левый */}
              <div
                style={{
                  position: 'absolute',
                  top: '56%', left: '6%',
                  width: '20%', height: '12%',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(255,150,150,0.55), transparent 70%)',
                  filter: 'blur(4px)',
                }}
              />
              {/* Румянец правый */}
              <div
                style={{
                  position: 'absolute',
                  top: '56%', right: '6%',
                  width: '20%', height: '12%',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(255,150,150,0.55), transparent 70%)',
                  filter: 'blur(4px)',
                }}
              />

              {/* Бровь левая */}
              <div
                style={{
                  position: 'absolute',
                  top: '28%', left: '16%',
                  width: '24%', height: '4.5%',
                  background: 'linear-gradient(to bottom, #1f2937, #000)',
                  borderRadius: '10px',
                  transform: 'rotate(-18deg)',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.35)',
                }}
              />
              {/* Бровь правая */}
              <div
                style={{
                  position: 'absolute',
                  top: '28%', right: '16%',
                  width: '24%', height: '4.5%',
                  background: 'linear-gradient(to bottom, #1f2937, #000)',
                  borderRadius: '10px',
                  transform: 'rotate(18deg)',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.35)',
                }}
              />

              {/* Глаз левый */}
              <div
                style={{
                  position: 'absolute',
                  top: '40%', left: '20%',
                  width: '20%', height: '12%',
                  background:
                    'radial-gradient(ellipse at 50% 50%, #111 40%, #333 90%)',
                  borderRadius: '50%',
                  transform: 'rotate(-8deg)',
                  boxShadow: 'inset 0 2px 3px rgba(0,0,0,0.9)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '18%', left: '24%',
                    width: '26%', height: '26%',
                    background: 'radial-gradient(circle, #fff, transparent 70%)',
                    borderRadius: '50%',
                    opacity: 0.95,
                  }}
                />
              </div>
              {/* Глаз правый */}
              <div
                style={{
                  position: 'absolute',
                  top: '40%', right: '20%',
                  width: '20%', height: '12%',
                  background:
                    'radial-gradient(ellipse at 50% 50%, #111 40%, #333 90%)',
                  borderRadius: '50%',
                  transform: 'rotate(8deg)',
                  boxShadow: 'inset 0 2px 3px rgba(0,0,0,0.9)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '18%', right: '24%',
                    width: '26%', height: '26%',
                    background: 'radial-gradient(circle, #fff, transparent 70%)',
                    borderRadius: '50%',
                    opacity: 0.95,
                  }}
                />
              </div>

              {/* Нос */}
              <div
                style={{
                  position: 'absolute',
                  top: '46%', left: '40%',
                  width: '20%', height: '18%',
                  background:
                    'linear-gradient(to bottom, rgba(229,231,235,0.9), rgba(156,163,175,0.7))',
                  borderRadius: '50% 50% 40% 40%',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)',
                }}
              />

              {/* Усы */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '26%', left: '6%',
                  width: '88%', height: '18%',
                  background: 'linear-gradient(to bottom, #1f2937, #000)',
                  borderRadius: '50% 50% 15% 15%',
                  transform: 'scaleY(0.7)',
                  boxShadow:
                    'inset 0 -4px 8px rgba(255,255,255,0.1), 0 3px 6px rgba(0,0,0,0.5)',
                }}
              />

              {/* Бородка */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '8%', left: '38%',
                  width: '24%', height: '20%',
                  background: 'linear-gradient(to bottom, #111, #000)',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  boxShadow: 'inset 0 -3px 6px rgba(255,255,255,0.1)',
                }}
              />

              {/* Улыбка / ухмылка */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '22%', left: '30%',
                  width: '40%', height: '3%',
                  background: 'rgba(0,0,0,0.75)',
                  borderRadius: '50%',
                  transform: 'rotate(-2deg)',
                }}
              />
            </div>

            {/* Блик на лице */}
            <div
              style={{
                position: 'absolute',
                top: '14%', left: '24%',
                width: '30%', height: '16%',
                borderRadius: '50%',
                background:
                  'radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.3) 40%, transparent 80%)',
                filter: 'blur(1.5px)',
                zIndex: 4,
                pointerEvents: 'none',
              }}
            />
          </div>
        </motion.div>
      )}

      {/* ============================================================
          🎙️ МИКРОФОН — студийный, металл и неон
          ============================================================ */}
      {type === 'mic' && (
        <motion.div
          animate={isStatic ? {} : { ...float, rotate: [-3, 3, -3] }}
          style={{
            width: size, height: size, position: 'relative',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transformStyle: 'preserve-3d',
          }}
        >
          <AmbientGlow color="rgba(59,130,246,0.75)" size={size} intensity={0.6} />
          <GroundShadow size={size} color="rgba(30,58,138,0.6)" />

          {/* Звуковые волны */}
          {!isStatic && (
            <>
              <motion.div
                animate={{ scale: [1, 1.55], opacity: [0.55, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                style={{
                  position: 'absolute',
                  width: '72%', height: '72%',
                  borderRadius: '50%',
                  border: '2px solid rgba(96,165,250,0.7)',
                }}
              />
              <motion.div
                animate={{ scale: [1, 1.75], opacity: [0.35, 0] }}
                transition={{ duration: 2, delay: 0.4, repeat: Infinity, ease: 'easeOut' }}
                style={{
                  position: 'absolute',
                  width: '72%', height: '72%',
                  borderRadius: '50%',
                  border: '2px solid rgba(168,85,247,0.5)',
                }}
              />
              <motion.div
                animate={{ scale: [1, 1.95], opacity: [0.2, 0] }}
                transition={{ duration: 2, delay: 0.8, repeat: Infinity, ease: 'easeOut' }}
                style={{
                  position: 'absolute',
                  width: '72%', height: '72%',
                  borderRadius: '50%',
                  border: '2px solid rgba(96,165,250,0.3)',
                }}
              />
            </>
          )}

          <div
            style={{
              width: size * 0.44, height: size * 0.86,
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              zIndex: 10,
            }}
          >
            {/* Голова микрофона */}
            <div
              style={{
                width: '100%', height: '66%',
                borderRadius: '100px',
                position: 'relative',
                overflow: 'hidden',
                background:
                  'linear-gradient(90deg, #1e293b 0%, #475569 15%, #94a3b8 35%, #e2e8f0 48%, #f8fafc 52%, #e2e8f0 65%, #94a3b8 85%, #1e293b 100%)',
                boxShadow:
                  'inset 0 0 24px rgba(0,0,0,0.6), inset 0 4px 8px rgba(255,255,255,0.35), 0 16px 28px rgba(0,0,0,0.75)',
              }}
            >
              {/* Сетка */}
              <div
                style={{
                  position: 'absolute',
                  inset: '6px',
                  borderRadius: '95px',
                  background: `repeating-linear-gradient(45deg, #0f172a 0px, #0f172a 2px, transparent 2px, transparent 4px), repeating-linear-gradient(-45deg, #0f172a 0px, #0f172a 2px, transparent 2px, transparent 4px), radial-gradient(circle at 50% 50%, #1e293b 0%, #000 100%)`,
                  boxShadow: 'inset 0 0 22px rgba(0,0,0,1)',
                }}
              />
              {/* Неоновая рамка */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '100px',
                  border: '2px solid rgba(96,165,250,0.85)',
                  boxShadow:
                    '0 0 22px rgba(96,165,250,0.75), inset 0 0 12px rgba(96,165,250,0.45)',
                }}
              />
              {/* Вертикальный блик */}
              <div
                style={{
                  position: 'absolute',
                  top: '8%', left: '18%',
                  width: '15%', height: '52%',
                  background:
                    'linear-gradient(to bottom, rgba(255,255,255,0.95), transparent)',
                  borderRadius: '50%',
                  filter: 'blur(1.5px)',
                }}
              />
              {/* Точка-индикатор */}
              <div
                style={{
                  position: 'absolute',
                  top: '48%', left: '48%',
                  width: '4%', height: '4%',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, #60a5fa, transparent 70%)',
                  boxShadow: '0 0 10px #60a5fa',
                }}
              />
            </div>

            {/* Ножка */}
            <div
              style={{
                width: '44%', height: '38%',
                borderRadius: '0 0 12px 12px',
                background:
                  'linear-gradient(90deg, #0f172a 0%, #475569 50%, #0f172a 100%)',
                marginTop: '-2px',
                boxShadow:
                  '0 12px 18px rgba(0,0,0,0.85), inset 0 3px 5px rgba(255,255,255,0.15)',
                position: 'relative',
                zIndex: 5,
              }}
            >
              <div style={{ width: '100%', height: '3px', background: '#1e293b', marginTop: '22%' }} />
              <div style={{ width: '100%', height: '3px', background: '#1e293b', marginTop: '18%' }} />
              <div style={{ width: '100%', height: '3px', background: '#1e293b', marginTop: '18%' }} />
              {/* Блик на ножке */}
              <div
                style={{
                  position: 'absolute',
                  top: '10%', left: '20%',
                  width: '10%', height: '70%',
                  background: 'rgba(255,255,255,0.35)',
                  borderRadius: '2px',
                  filter: 'blur(1px)',
                }}
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* ============================================================
          🎧 НАУШНИКИ — DJ-стиль, фиолетовый неон
          ============================================================ */}
      {type === 'headphones' && (
        <motion.div
          animate={isStatic ? {} : { ...float, rotateZ: [-4, 4, -4] }}
          style={{
            width: size, height: size, position: 'relative',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transformStyle: 'preserve-3d',
          }}
        >
          <AmbientGlow color="rgba(168,85,247,0.75)" size={size} intensity={0.6} />
          <GroundShadow size={size} color="rgba(60,20,120,0.6)" />
          {!isStatic && <Sparkles color="#c084fc" size={size} count={5} />}

          <div
            style={{
              width: size * 0.85, height: size * 0.85,
              position: 'relative',
              zIndex: 10,
            }}
          >
            {/* Внешняя дуга */}
            <div
              style={{
                position: 'absolute',
                top: 0, left: '10%',
                width: '80%', height: '80%',
                border: '13px solid transparent',
                borderTopColor: '#a855f7',
                borderLeftColor: '#a855f7',
                borderRightColor: '#a855f7',
                borderRadius: '50% 50% 0 0',
                boxShadow:
                  '0 -8px 22px rgba(168,85,247,0.85), inset 0 6px 12px rgba(255,255,255,0.25)',
                filter: 'drop-shadow(0 -4px 8px rgba(76,29,149,0.6))',
              }}
            />

            {/* Средняя дуга (тень) */}
            <div
              style={{
                position: 'absolute',
                top: '5px', left: '13%',
                width: '74%', height: '76%',
                border: '4px solid transparent',
                borderTopColor: '#4c1d95',
                borderLeftColor: '#4c1d95',
                borderRightColor: '#4c1d95',
                borderRadius: '50% 50% 0 0',
                zIndex: 2,
              }}
            />

            {/* Блик на дуге */}
            <div
              style={{
                position: 'absolute',
                top: '12%', left: '26%',
                width: '22%', height: '32%',
                border: '3px solid transparent',
                borderTopColor: 'rgba(255,255,255,0.6)',
                borderLeftColor: 'rgba(255,255,255,0.6)',
                borderRadius: '50% 0 0 0',
                zIndex: 3,
              }}
            />

            {/* Левый амбушюр */}
            <div
              style={{
                position: 'absolute',
                bottom: '4%', left: 0,
                width: '32%', height: '48%',
                borderRadius: '22px',
                background:
                  'radial-gradient(ellipse at 40% 30%, #3b0764 0%, #2e1065 30%, #1e1b4b 60%, #0a0a1a 100%)',
                boxShadow:
                  'inset 6px 6px 16px rgba(255,255,255,0.12), inset -6px -6px 16px rgba(0,0,0,0.9), 0 16px 26px rgba(0,0,0,0.85)',
                zIndex: 5,
              }}
            >
              {/* Неоновая полоска */}
              <div
                style={{
                  position: 'absolute',
                  top: '15%', right: '12%',
                  width: '13%', height: '70%',
                  background: 'linear-gradient(to bottom, #f3e8ff 0%, #d8b4fe 100%)',
                  borderRadius: '10px',
                  boxShadow: '0 0 16px #d8b4fe, 0 0 28px #a855f7, inset 0 0 6px #fff',
                }}
              />
              {/* Верхний блик */}
              <div
                style={{
                  position: 'absolute',
                  top: '6%', left: '20%',
                  width: '30%', height: '12%',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(ellipse, rgba(255,255,255,0.55), transparent 70%)',
                  filter: 'blur(1.5px)',
                }}
              />
            </div>

            {/* Правый амбушюр */}
            <div
              style={{
                position: 'absolute',
                bottom: '4%', right: 0,
                width: '32%', height: '48%',
                borderRadius: '22px',
                background:
                  'radial-gradient(ellipse at 60% 30%, #3b0764 0%, #2e1065 30%, #1e1b4b 60%, #0a0a1a 100%)',
                boxShadow:
                  'inset -6px 6px 16px rgba(255,255,255,0.12), inset 6px -6px 16px rgba(0,0,0,0.9), 0 16px 26px rgba(0,0,0,0.85)',
                zIndex: 5,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '15%', left: '12%',
                  width: '13%', height: '70%',
                  background: 'linear-gradient(to bottom, #f3e8ff 0%, #d8b4fe 100%)',
                  borderRadius: '10px',
                  boxShadow: '0 0 16px #d8b4fe, 0 0 28px #a855f7, inset 0 0 6px #fff',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '6%', right: '20%',
                  width: '30%', height: '12%',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(ellipse, rgba(255,255,255,0.55), transparent 70%)',
                  filter: 'blur(1.5px)',
                }}
              />
            </div>

            {/* Парящие ноты */}
            {!isStatic && (
              <>
                <motion.div
                  animate={{ y: [0, -size * 0.35], opacity: [0, 1, 0], x: [-size * 0.05, -size * 0.15] }}
                  transition={{ duration: 2.2, repeat: Infinity, delay: 0.2 }}
                  style={{
                    position: 'absolute',
                    top: '40%', left: '20%',
                    fontSize: size * 0.13,
                    color: '#d8b4fe',
                    fontWeight: 'bold',
                    filter: 'drop-shadow(0 0 8px #a855f7)',
                    zIndex: 30,
                    pointerEvents: 'none',
                  }}
                >
                  ♪
                </motion.div>
                <motion.div
                  animate={{ y: [0, -size * 0.35], opacity: [0, 1, 0], x: [size * 0.05, size * 0.15] }}
                  transition={{ duration: 2.2, repeat: Infinity, delay: 1.2 }}
                  style={{
                    position: 'absolute',
                    top: '40%', right: '20%',
                    fontSize: size * 0.13,
                    color: '#d8b4fe',
                    fontWeight: 'bold',
                    filter: 'drop-shadow(0 0 8px #a855f7)',
                    zIndex: 30,
                    pointerEvents: 'none',
                  }}
                >
                  ♫
                </motion.div>
              </>
            )}
          </div>
        </motion.div>
      )}

      {/* ============================================================
          ✨ СВЕТОВАЯ ПАЛОЧКА — концертная, магия
          ============================================================ */}
      {type === 'lightstick' && (
        <motion.div
          animate={isStatic ? {} : { rotate: [-12, 12, -12], y: [0, -size * 0.04, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            width: size, height: size, position: 'relative',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transformStyle: 'preserve-3d',
          }}
        >
          <AmbientGlow color="rgba(236,72,153,0.85)" size={size} intensity={0.75} />
          <GroundShadow size={size} color="rgba(120,20,80,0.6)" />
          {!isStatic && <Sparkles color="#f9a8d4" size={size} count={9} shape="star" />}

          <div
            style={{
              width: size * 0.38, height: size * 0.94,
              position: 'relative',
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              zIndex: 10,
            }}
          >
            {/* Ручка */}
            <div
              style={{
                width: '62%', height: '38%',
                marginTop: '62%',
                borderRadius: '8px',
                background:
                  'linear-gradient(90deg, #000 0%, #333 45%, #1a1a1a 55%, #000 100%)',
                boxShadow:
                  '0 12px 22px rgba(0,0,0,0.85), inset 0 4px 6px rgba(255,255,255,0.1), inset 0 -4px 6px rgba(0,0,0,0.8)',
                zIndex: 12,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Светящееся кольцо */}
              <div
                style={{
                  width: '100%', height: '4px',
                  background: 'linear-gradient(to right, transparent, #ec4899, transparent)',
                  marginTop: '24%',
                  boxShadow: '0 0 14px #ec4899, 0 0 28px #ec4899',
                }}
              />
              {/* Блик */}
              <div
                style={{
                  position: 'absolute',
                  top: '10%', left: '18%',
                  width: '10%', height: '75%',
                  background: 'rgba(255,255,255,0.15)',
                  filter: 'blur(1px)',
                }}
              />
            </div>

            {/* Светящаяся часть */}
            <div
              style={{
                position: 'absolute',
                top: '0%',
                width: '100%', height: '65%',
                borderRadius: '50px 50px 15px 15px',
                background:
                  'linear-gradient(to top, #ec4899 0%, #f472b6 25%, #f9a8d4 55%, #fbcfe8 80%, #ffffff 100%)',
                boxShadow:
                  'inset 0 -18px 30px rgba(0,0,0,0.45), inset 6px 6px 18px rgba(255,255,255,0.55), 0 0 48px rgba(236,72,153,0.9), 0 0 90px rgba(236,72,153,0.5)',
                zIndex: 2,
                overflow: 'hidden',
              }}
            >
              {/* Внутренний стержень */}
              <div
                style={{
                  position: 'absolute',
                  left: '47%', top: '6%',
                  width: '6%', height: '88%',
                  background: 'linear-gradient(to bottom, #fff 0%, #fbcfe8 100%)',
                  borderRadius: '10px',
                  filter: 'blur(0.5px)',
                  boxShadow: '0 0 18px #fff, 0 0 30px #fbcfe8',
                }}
              />
              {/* Яркий блик сверху */}
              <div
                style={{
                  position: 'absolute',
                  top: '6%', left: '18%',
                  width: '20%', height: '28%',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.95) 0%, transparent 75%)',
                  filter: 'blur(2px)',
                }}
              />
              {/* Второй стержень-блик */}
              <div
                style={{
                  position: 'absolute',
                  left: '56%', top: '16%',
                  width: '3%', height: '68%',
                  background: 'rgba(255,255,255,0.35)',
                  filter: 'blur(1px)',
                }}
              />
              {/* Звезда на конце */}
              <div
                style={{
                  position: 'absolute',
                  top: '-13%', left: '50%',
                  transform: 'translateX(-50%)',
                  width: '36%', height: '36%',
                  background:
                    'radial-gradient(circle at 50% 50%, #fff 0%, #fbcfe8 55%, #f9a8d4 100%)',
                  clipPath:
                    'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
                  filter: 'drop-shadow(0 0 14px #fff) drop-shadow(0 0 28px #f9a8d4)',
                }}
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* ============================================================
          ⚽ ФУТБОЛЬНЫЙ МЯЧ — 3D-вращение, кожа и пятиугольники
          ============================================================ */}
      {type === 'football' && (
        <div
          style={{
            width: size, height: size,
            position: 'relative',
            perspective: '1100px',
            transformStyle: 'preserve-3d',
          }}
        >
          <GroundShadow size={size} color="rgba(0,0,0,0.7)" />

          <motion.div
            animate={rotate3D}
            style={{
              width: '100%', height: '100%',
              transformStyle: 'preserve-3d',
              position: 'relative',
              zIndex: 10,
            }}
          >
            {/* Основа мяча */}
            <div
              style={{
                width: '100%', height: '100%',
                borderRadius: '50%',
                position: 'relative',
                overflow: 'hidden',
                background:
                  'radial-gradient(circle at 32% 28%, #ffffff 0%, #f3f4f6 18%, #e5e7eb 32%, #d1d5db 50%, #9ca3af 72%, #4b5563 90%, #1f2937 100%)',
                boxShadow:
                  'inset -26px -28px 55px rgba(0,0,0,0.85), inset 16px 16px 32px rgba(255,255,255,0.65), 0 26px 42px rgba(0,0,0,0.75)',
              }}
            >
              {/* Пятиугольник центральный */}
              <div
                style={{
                  position: 'absolute',
                  top: '28%', left: '40%',
                  width: '22%', height: '22%',
                  background:
                    'radial-gradient(circle at 35% 30%, #374151 0%, #1f2937 40%, #030712 100%)',
                  clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
                  filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.7))',
                }}
              />
              {/* Пятиугольник верхний-левый */}
              <div
                style={{
                  position: 'absolute',
                  top: '-8%', left: '-8%',
                  width: '32%', height: '32%',
                  background:
                    'radial-gradient(circle at 35% 30%, #374151 0%, #1f2937 40%, #030712 100%)',
                  clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
                }}
              />
              {/* Пятиугольник нижний-правый */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '-8%', right: '-8%',
                  width: '32%', height: '32%',
                  background:
                    'radial-gradient(circle at 35% 30%, #374151 0%, #1f2937 40%, #030712 100%)',
                  clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
                }}
              />
              {/* Пятиугольник верхний-правый */}
              <div
                style={{
                  position: 'absolute',
                  top: '5%', right: '-5%',
                  width: '28%', height: '28%',
                  background:
                    'radial-gradient(circle at 35% 30%, #374151 0%, #1f2937 40%, #030712 100%)',
                  clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
                }}
              />
              {/* Пятиугольник нижний-левый */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '5%', left: '-5%',
                  width: '28%', height: '28%',
                  background:
                    'radial-gradient(circle at 35% 30%, #374151 0%, #1f2937 40%, #030712 100%)',
                  clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
                }}
              />
              {/* Шовный блик */}
              <div
                style={{
                  position: 'absolute',
                  top: '55%', left: '45%',
                  width: '10%', height: '10%',
                  background: 'radial-gradient(circle, rgba(255,255,255,0.3), transparent 70%)',
                  borderRadius: '50%',
                }}
              />
              {/* Основной глянцевый блик */}
              <div
                style={{
                  position: 'absolute',
                  top: '10%', left: '12%',
                  width: '42%', height: '32%',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(ellipse at 35% 30%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.25) 45%, transparent 80%)',
                  filter: 'blur(2px)',
                }}
              />
              {/* Дополнительный маленький блик */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '14%', right: '18%',
                  width: '18%', height: '10%',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(ellipse, rgba(255,255,255,0.5), transparent 70%)',
                  filter: 'blur(3px)',
                }}
              />
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
          }
