import { CSSProperties } from 'react';

export type GiftType =
  | 'heart'
  | 'mask'
  | 'crown'
  | 'mic'
  | 'headphones'
  | 'lightstick'
  | 'football'
  | 'rose'
  | 'fire'
  | 'diamond'
  | 'rocket'
  | 'crystal';

interface GiftProps {
  type?: GiftType;
  size?: number;
  isStatic?: boolean;
}

// ============================================================
// ХЕЛПЕРЫ
// ============================================================

/** Анимированный стиль (или none, если static) */
const anim = (isStatic: boolean, value: string): CSSProperties =>
  isStatic ? {} : { animation: value, willChange: 'transform, opacity' };

/** Искры — CSS-частицы */
function Sparkles({
  isStatic, size, color, count = 5, shape = 'circle',
}: {
  isStatic: boolean;
  size: number;
  color: string;
  count?: number;
  shape?: 'circle' | 'star';
}) {
  if (isStatic) return null;
  return (
    <>
      {[...Array(count)].map((_, i) => {
        const dx = `${(Math.random() - 0.5) * 100}%`;
        const dy = `${-40 - Math.random() * 50}px`;
        const duration = 2 + Math.random() * 1.5;
        const delay = i * 0.35;
        const px = size * 0.05;
        const style: CSSProperties & { '--dx'?: string; '--dy'?: string } = {
          position: 'absolute',
          width: px,
          height: px,
          background: `radial-gradient(circle, #fff 0%, ${color} 55%, transparent 100%)`,
          borderRadius: shape === 'star' ? '20%' : '50%',
          boxShadow: `0 0 ${size * 0.06}px ${color}`,
          top: '60%',
          left: '50%',
          zIndex: 40,
          pointerEvents: 'none',
          '--dx': dx,
          '--dy': dy,
          animation: `gift-sparkle ${duration}s ease-out ${delay}s infinite`,
          willChange: 'transform, opacity',
        };
        if (shape === 'star') {
          style.clipPath = 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)';
        }
        return <div key={i} style={style} />;
      })}
    </>
  );
}

/** Ореол (без blur — просто радиальный градиент) */
function Glow({
  size, color, intensity = 0.5, offsetY = 0,
}: { size: number; color: string; intensity?: number; offsetY?: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: -size * 0.12,
        top: -size * 0.12 + offsetY,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${color} 0%, ${color}55 30%, transparent 65%)`,
        opacity: intensity,
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}

/** Тень на "полу" */
function GroundShadow({ size, color = 'rgba(0,0,0,0.65)' }: { size: number; color?: string }) {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: -size * 0.03,
        left: '50%',
        transform: 'translateX(-50%)',
        width: size * 0.55,
        height: size * 0.08,
        borderRadius: '50%',
        background: `radial-gradient(ellipse, ${color} 0%, transparent 70%)`,
        zIndex: 1,
        pointerEvents: 'none',
      }}
    />
  );
}

// ============================================================
// ГЛАВНЫЙ КОМПОНЕНТ
// ============================================================

export default function GiftAnimation({ type = 'heart', size = 100, isStatic = false }: GiftProps) {
  const container: CSSProperties = {
    width: size,
    height: size,
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  // ------------------------------------------------------------
  // ❤️ СЕРДЦЕ
  // ------------------------------------------------------------
  if (type === 'heart') {
    return (
      <div style={container}>
        <Glow size={size} color="rgba(239,68,68,0.7)" intensity={0.5} />
        <GroundShadow size={size} color="rgba(127,29,29,0.55)" />
        <Sparkles isStatic={isStatic} size={size} color="#ff6b6b" count={5} />
        <div style={{ position: 'relative', width: size * 0.55, height: size * 0.5, ...anim(isStatic, 'gift-float 3.6s ease-in-out infinite') }}>
          {/* Тень */}
          <div style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0,0,0,0.4) 0%, transparent 70%)',
            transform: 'translateY(10%)',
          }} />
          {/* Левая половина */}
          <div style={{
            position: 'absolute', left: '50%', top: '5%',
            width: '50%', height: '95%',
            background: 'radial-gradient(circle at 75% 25%, #ffb3b3 0%, #ff6b6b 25%, #ef4444 55%, #b91c1c 80%, #7f1d1d 100%)',
            borderRadius: '100% 100% 0 0',
            transform: 'rotate(-45deg)',
            transformOrigin: '0 100%',
            boxShadow: 'inset -4px -6px 10px rgba(0,0,0,0.4), inset 3px 3px 6px rgba(255,255,255,0.3)',
          }}>
            <div style={{
              position: 'absolute', top: '14%', left: '22%',
              width: '45%', height: '32%',
              background: 'radial-gradient(ellipse at 40% 30%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.2) 45%, transparent 80%)',
              borderRadius: '50%',
            }} />
          </div>
          {/* Правая половина */}
          <div style={{
            position: 'absolute', left: 0, top: '5%',
            width: '50%', height: '95%',
            background: 'radial-gradient(circle at 25% 25%, #ffb3b3 0%, #ff6b6b 25%, #ef4444 55%, #b91c1c 80%, #7f1d1d 100%)',
            borderRadius: '100% 100% 0 0',
            transform: 'rotate(45deg)',
            transformOrigin: '100% 100%',
            boxShadow: 'inset 4px -6px 10px rgba(0,0,0,0.4)',
          }} />
          {/* Нос */}
          <div style={{
            position: 'absolute', left: '50%', top: '68%',
            width: '22%', height: '34%',
            transform: 'translateX(-50%) rotate(45deg)',
            background: 'linear-gradient(135deg, #b91c1c 0%, #7f1d1d 45%, #450a0a 100%)',
            zIndex: -1,
          }} />
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // 👑 КОРОНА
  // ------------------------------------------------------------
  if (type === 'crown') {
    return (
      <div style={container}>
        <Glow size={size} color="rgba(234,179,8,0.75)" intensity={0.55} />
        <GroundShadow size={size} color="rgba(120,80,0,0.55)" />
        <Sparkles isStatic={isStatic} size={size} color="#fde047" count={7} shape="star" />
        <div style={{
          width: size * 0.85, height: size * 0.72,
          position: 'relative', marginTop: size * 0.1,
          ...anim(isStatic, 'gift-float 3.4s ease-in-out infinite'),
        }}>
          {/* Задние зубцы */}
          <div style={{ position: 'absolute', bottom: '32%', left: '12%', width: '24%', height: '52%', background: 'linear-gradient(to top, #713f12 0%, #a16207 100%)', clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)', filter: 'brightness(0.55)' }} />
          <div style={{ position: 'absolute', bottom: '32%', right: '12%', width: '24%', height: '52%', background: 'linear-gradient(to top, #713f12 0%, #a16207 100%)', clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)', filter: 'brightness(0.55)' }} />
          {/* Передние зубцы */}
          <div style={{ position: 'absolute', bottom: '30%', left: '0%', width: '33%', height: '68%', background: 'linear-gradient(135deg, #fef08a 0%, #fde047 25%, #eab308 60%, #a16207 100%)', clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)', zIndex: 2 }} />
          <div style={{ position: 'absolute', bottom: '30%', left: '33.5%', width: '33%', height: '92%', background: 'linear-gradient(to top, #a16207 0%, #eab308 40%, #fde047 75%, #fef9c3 100%)', clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)', zIndex: 4 }} />
          <div style={{ position: 'absolute', bottom: '30%', right: '0%', width: '33%', height: '68%', background: 'linear-gradient(225deg, #fef08a 0%, #fde047 25%, #eab308 60%, #a16207 100%)', clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)', zIndex: 2 }} />
          {/* Основа */}
          <div style={{
            position: 'absolute', bottom: 0, width: '100%', height: '42%',
            borderRadius: '6px 6px 22px 22px',
            background: 'linear-gradient(to bottom, #fef9c3 0%, #fde047 18%, #eab308 55%, #a16207 90%, #713f12 100%)',
            zIndex: 10,
            boxShadow: 'inset 0 6px 10px rgba(255,255,255,0.65), inset 0 -6px 12px rgba(0,0,0,0.5), 0 8px 18px rgba(0,0,0,0.5)',
          }}>
            {/* Глянец */}
            <div style={{ position: 'absolute', top: '10%', left: '6%', width: '88%', height: '18%', background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.85), transparent)', borderRadius: '50%', opacity: 0.6 }} />
            {/* Рубин */}
            <div style={{ position: 'absolute', top: '22%', left: '17%', width: '15%', height: '56%', borderRadius: '50%', background: 'radial-gradient(circle at 30% 30%, #fecaca 0%, #f87171 25%, #dc2626 55%, #7f1d1d 100%)', boxShadow: 'inset -2px -2px 4px rgba(0,0,0,0.7), 0 0 10px rgba(239,68,68,0.7)' }}>
              <div style={{ position: 'absolute', top: '15%', left: '22%', width: '28%', height: '26%', borderRadius: '50%', background: 'rgba(255,255,255,0.9)' }} />
            </div>
            <div style={{ position: 'absolute', top: '22%', right: '17%', width: '15%', height: '56%', borderRadius: '50%', background: 'radial-gradient(circle at 30% 30%, #fecaca 0%, #f87171 25%, #dc2626 55%, #7f1d1d 100%)', boxShadow: 'inset -2px -2px 4px rgba(0,0,0,0.7), 0 0 10px rgba(239,68,68,0.7)' }}>
              <div style={{ position: 'absolute', top: '15%', left: '22%', width: '28%', height: '26%', borderRadius: '50%', background: 'rgba(255,255,255,0.9)' }} />
            </div>
            {/* Сапфир */}
            <div style={{ position: 'absolute', top: '-38%', left: '40%', width: '20%', height: '138%', transform: 'rotate(45deg)', background: 'radial-gradient(circle at 30% 30%, #dbeafe 0%, #60a5fa 25%, #3b82f6 50%, #1e40af 80%, #172554 100%)', boxShadow: 'inset -2px -2px 6px rgba(0,0,0,0.6), 0 0 14px rgba(59,130,246,0.8)' }}>
              <div style={{ position: 'absolute', top: '12%', left: '12%', width: '30%', height: '30%', background: 'rgba(255,255,255,0.9)' }} />
            </div>
          </div>
          {/* Алмаз на центральном зубце */}
          <div style={{ position: 'absolute', bottom: '112%', left: '42%', width: '16%', height: '16%', transform: 'rotate(45deg)', background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #e0f2fe 30%, #bae6fd 60%, #38bdf8 100%)', boxShadow: '0 0 16px rgba(255,255,255,0.9), 0 0 28px rgba(56,189,248,0.6)', zIndex: 20 }} />
          {/* Боковые алмазы */}
          <div style={{ position: 'absolute', bottom: '95%', left: '5%', width: '10%', height: '10%', transform: 'rotate(45deg)', background: 'radial-gradient(circle, #fff 0%, #bae6fd 50%, #38bdf8 100%)', boxShadow: '0 0 10px rgba(255,255,255,0.8)', zIndex: 15 }} />
          <div style={{ position: 'absolute', bottom: '95%', right: '5%', width: '10%', height: '10%', transform: 'rotate(45deg)', background: 'radial-gradient(circle, #fff 0%, #bae6fd 50%, #38bdf8 100%)', boxShadow: '0 0 10px rgba(255,255,255,0.8)', zIndex: 15 }} />
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // 🎭 МАСКА
  // ------------------------------------------------------------
  if (type === 'mask') {
    return (
      <div style={container}>
        <Glow size={size} color="rgba(168,85,247,0.55)" intensity={0.45} />
        <GroundShadow size={size} color="rgba(30,10,50,0.55)" />
        <Sparkles isStatic={isStatic} size={size} color="#c084fc" count={4} />
        <div style={{
          width: size * 0.82, height: size * 0.92,
          position: 'relative',
          ...anim(isStatic, 'gift-shake 3.2s ease-in-out infinite'),
        }}>
          {/* Волосы */}
          <div style={{
            position: 'absolute', top: 0, left: '8%', width: '84%', height: '55%',
            borderRadius: '50% 50% 30% 30%',
            background: 'linear-gradient(to bottom, #4b5563 0%, #1f2937 45%, #0a0a0a 100%)',
            boxShadow: 'inset 0 -4px 10px rgba(255,255,255,0.1), 0 6px 16px rgba(0,0,0,0.7)',
            zIndex: 1,
          }} />
          {/* Лицо */}
          <div style={{
            position: 'absolute', top: '10%', left: '4%', width: '92%', height: '88%',
            borderRadius: '50% 50% 42% 42%',
            background: 'radial-gradient(ellipse at 50% 30%, #ffffff 0%, #f3f4f6 25%, #e5e7eb 45%, #d1d5db 70%, #9ca3af 100%)',
            boxShadow: 'inset -8px -8px 18px rgba(0,0,0,0.3), inset 6px 6px 14px rgba(255,255,255,0.9), 0 12px 24px rgba(0,0,0,0.55)',
            zIndex: 3,
            overflow: 'hidden',
          }}>
            {/* Румянец */}
            <div style={{ position: 'absolute', top: '56%', left: '6%', width: '20%', height: '12%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,150,150,0.5), transparent 70%)' }} />
            <div style={{ position: 'absolute', top: '56%', right: '6%', width: '20%', height: '12%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,150,150,0.5), transparent 70%)' }} />
            {/* Брови */}
            <div style={{ position: 'absolute', top: '28%', left: '16%', width: '24%', height: '4.5%', background: 'linear-gradient(to bottom, #1f2937, #000)', borderRadius: '10px', transform: 'rotate(-18deg)' }} />
            <div style={{ position: 'absolute', top: '28%', right: '16%', width: '24%', height: '4.5%', background: 'linear-gradient(to bottom, #1f2937, #000)', borderRadius: '10px', transform: 'rotate(18deg)' }} />
            {/* Глаза */}
            <div style={{ position: 'absolute', top: '40%', left: '20%', width: '20%', height: '12%', background: 'radial-gradient(ellipse, #111 40%, #333 90%)', borderRadius: '50%', transform: 'rotate(-8deg)' }}>
              <div style={{ position: 'absolute', top: '18%', left: '24%', width: '26%', height: '26%', background: 'radial-gradient(circle, #fff, transparent 70%)', borderRadius: '50%', opacity: 0.9 }} />
            </div>
            <div style={{ position: 'absolute', top: '40%', right: '20%', width: '20%', height: '12%', background: 'radial-gradient(ellipse, #111 40%, #333 90%)', borderRadius: '50%', transform: 'rotate(8deg)' }}>
              <div style={{ position: 'absolute', top: '18%', right: '24%', width: '26%', height: '26%', background: 'radial-gradient(circle, #fff, transparent 70%)', borderRadius: '50%', opacity: 0.9 }} />
            </div>
            {/* Нос */}
            <div style={{ position: 'absolute', top: '46%', left: '40%', width: '20%', height: '18%', background: 'linear-gradient(to bottom, rgba(229,231,235,0.9), rgba(156,163,175,0.6))', borderRadius: '50% 50% 40% 40%' }} />
            {/* Усы */}
            <div style={{ position: 'absolute', bottom: '26%', left: '6%', width: '88%', height: '18%', background: 'linear-gradient(to bottom, #1f2937, #000)', borderRadius: '50% 50% 15% 15%', transform: 'scaleY(0.7)' }} />
            {/* Бородка */}
            <div style={{ position: 'absolute', bottom: '8%', left: '38%', width: '24%', height: '20%', background: 'linear-gradient(to bottom, #111, #000)', clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />
            {/* Улыбка */}
            <div style={{ position: 'absolute', bottom: '22%', left: '30%', width: '40%', height: '3%', background: 'rgba(0,0,0,0.7)', borderRadius: '50%', transform: 'rotate(-2deg)' }} />
          </div>
          {/* Блик */}
          <div style={{ position: 'absolute', top: '14%', left: '24%', width: '30%', height: '16%', borderRadius: '50%', background: 'radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.85) 0%, transparent 70%)', zIndex: 4, pointerEvents: 'none' }} />
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // 🎙️ МИКРОФОН
  // ------------------------------------------------------------
  if (type === 'mic') {
    return (
      <div style={container}>
        <Glow size={size} color="rgba(59,130,246,0.7)" intensity={0.55} />
        <GroundShadow size={size} color="rgba(30,58,138,0.55)" />
        {/* Звуковые волны (CSS) */}
        {!isStatic && (
          <>
            <div style={{ position: 'absolute', width: '70%', height: '70%', borderRadius: '50%', border: '2px solid rgba(96,165,250,0.65)', animation: 'gift-wave 2s ease-out infinite' }} />
            <div style={{ position: 'absolute', width: '70%', height: '70%', borderRadius: '50%', border: '2px solid rgba(168,85,247,0.45)', animation: 'gift-wave 2s ease-out 0.5s infinite' }} />
          </>
        )}
        <div style={{
          width: size * 0.44, height: size * 0.86,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          zIndex: 10,
          ...anim(isStatic, 'gift-float 3.5s ease-in-out infinite'),
        }}>
          {/* Голова */}
          <div style={{
            width: '100%', height: '66%', borderRadius: '100px',
            position: 'relative', overflow: 'hidden',
            background: 'linear-gradient(90deg, #1e293b 0%, #475569 15%, #94a3b8 35%, #e2e8f0 48%, #f8fafc 52%, #e2e8f0 65%, #94a3b8 85%, #1e293b 100%)',
            boxShadow: 'inset 0 0 18px rgba(0,0,0,0.55), 0 12px 20px rgba(0,0,0,0.6)',
          }}>
            {/* Сетка */}
            <div style={{
              position: 'absolute', inset: '6px', borderRadius: '95px',
              background: 'repeating-linear-gradient(45deg, #0f172a 0px, #0f172a 2px, transparent 2px, transparent 4px), repeating-linear-gradient(-45deg, #0f172a 0px, #0f172a 2px, transparent 2px, transparent 4px), radial-gradient(circle at 50% 50%, #1e293b 0%, #000 100%)',
              boxShadow: 'inset 0 0 16px rgba(0,0,0,0.95)',
            }} />
            {/* Неон */}
            <div style={{ position: 'absolute', inset: 0, borderRadius: '100px', border: '2px solid rgba(96,165,250,0.8)', boxShadow: '0 0 16px rgba(96,165,250,0.65), inset 0 0 8px rgba(96,165,250,0.35)' }} />
            {/* Блик */}
            <div style={{ position: 'absolute', top: '8%', left: '18%', width: '15%', height: '52%', background: 'linear-gradient(to bottom, rgba(255,255,255,0.9), transparent)', borderRadius: '50%' }} />
          </div>
          {/* Ножка */}
          <div style={{
            width: '44%', height: '38%',
            borderRadius: '0 0 12px 12px',
            background: 'linear-gradient(90deg, #0f172a 0%, #475569 50%, #0f172a 100%)',
            marginTop: '-2px',
            boxShadow: '0 8px 14px rgba(0,0,0,0.7), inset 0 3px 4px rgba(255,255,255,0.12)',
            position: 'relative', zIndex: 5,
          }}>
            <div style={{ width: '100%', height: '3px', background: '#1e293b', marginTop: '22%' }} />
            <div style={{ width: '100%', height: '3px', background: '#1e293b', marginTop: '18%' }} />
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // 🎧 НАУШНИКИ
  // ------------------------------------------------------------
  if (type === 'headphones') {
    return (
      <div style={container}>
        <Glow size={size} color="rgba(168,85,247,0.7)" intensity={0.55} />
        <GroundShadow size={size} color="rgba(60,20,120,0.55)" />
        <Sparkles isStatic={isStatic} size={size} color="#c084fc" count={4} />
        <div style={{
          width: size * 0.85, height: size * 0.85,
          position: 'relative',
          ...anim(isStatic, 'gift-float-slow 3.8s ease-in-out infinite'),
        }}>
          {/* Внешняя дуга */}
          <div style={{
            position: 'absolute', top: 0, left: '10%', width: '80%', height: '80%',
            border: '12px solid transparent', borderTopColor: '#a855f7', borderLeftColor: '#a855f7', borderRightColor: '#a855f7',
            borderRadius: '50% 50% 0 0',
          }} />
          {/* Тень дуги */}
          <div style={{ position: 'absolute', top: '5px', left: '13%', width: '74%', height: '76%', border: '4px solid transparent', borderTopColor: '#4c1d95', borderLeftColor: '#4c1d95', borderRightColor: '#4c1d95', borderRadius: '50% 50% 0 0', zIndex: 2 }} />
          {/* Левый амбушюр */}
          <div style={{
            position: 'absolute', bottom: '4%', left: 0, width: '32%', height: '48%',
            borderRadius: '22px',
            background: 'radial-gradient(ellipse at 40% 30%, #3b0764 0%, #2e1065 30%, #1e1b4b 60%, #0a0a1a 100%)',
            boxShadow: 'inset 4px 4px 12px rgba(255,255,255,0.1), inset -4px -4px 12px rgba(0,0,0,0.85), 0 12px 20px rgba(0,0,0,0.75)',
            zIndex: 5,
          }}>
            <div style={{ position: 'absolute', top: '15%', right: '12%', width: '13%', height: '70%', background: 'linear-gradient(to bottom, #f3e8ff 0%, #d8b4fe 100%)', borderRadius: '10px', boxShadow: '0 0 12px #d8b4fe, 0 0 22px #a855f7' }} />
          </div>
          {/* Правый амбушюр */}
          <div style={{
            position: 'absolute', bottom: '4%', right: 0, width: '32%', height: '48%',
            borderRadius: '22px',
            background: 'radial-gradient(ellipse at 60% 30%, #3b0764 0%, #2e1065 30%, #1e1b4b 60%, #0a0a1a 100%)',
            boxShadow: 'inset -4px 4px 12px rgba(255,255,255,0.1), inset 4px -4px 12px rgba(0,0,0,0.85), 0 12px 20px rgba(0,0,0,0.75)',
            zIndex: 5,
          }}>
            <div style={{ position: 'absolute', top: '15%', left: '12%', width: '13%', height: '70%', background: 'linear-gradient(to bottom, #f3e8ff 0%, #d8b4fe 100%)', borderRadius: '10px', boxShadow: '0 0 12px #d8b4fe, 0 0 22px #a855f7' }} />
          </div>
          {/* Парящие ноты (CSS) */}
          {!isStatic && (
            <>
              <div style={{ position: 'absolute', top: '40%', left: '20%', fontSize: size * 0.13, color: '#d8b4fe', fontWeight: 'bold', zIndex: 30, pointerEvents: 'none', '--dx': '-15px', '--dy': '-40px', animation: 'gift-sparkle 2.2s ease-out infinite' } as CSSProperties}>♪</div>
              <div style={{ position: 'absolute', top: '40%', right: '20%', fontSize: size * 0.13, color: '#d8b4fe', fontWeight: 'bold', zIndex: 30, pointerEvents: 'none', '--dx': '15px', '--dy': '-40px', animation: 'gift-sparkle 2.2s ease-out 1.2s infinite' } as CSSProperties}>♫</div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // ✨ СВЕТОВАЯ ПАЛОЧКА
  // ------------------------------------------------------------
  if (type === 'lightstick') {
    return (
      <div style={container}>
        <Glow size={size} color="rgba(236,72,153,0.8)" intensity={0.65} />
        <GroundShadow size={size} color="rgba(120,20,80,0.55)" />
        <Sparkles isStatic={isStatic} size={size} color="#f9a8d4" count={7} shape="star" />
        <div style={{
          width: size * 0.38, height: size * 0.94,
          position: 'relative',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          zIndex: 10,
          ...anim(isStatic, 'gift-swing 2.6s ease-in-out infinite'),
        }}>
          {/* Ручка */}
          <div style={{
            width: '62%', height: '38%', marginTop: '62%',
            borderRadius: '8px',
            background: 'linear-gradient(90deg, #000 0%, #333 45%, #1a1a1a 55%, #000 100%)',
            boxShadow: '0 10px 18px rgba(0,0,0,0.75), inset 0 3px 5px rgba(255,255,255,0.1)',
            zIndex: 12, position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ width: '100%', height: '4px', background: 'linear-gradient(to right, transparent, #ec4899, transparent)', marginTop: '24%', boxShadow: '0 0 12px #ec4899' }} />
          </div>
          {/* Светящаяся часть */}
          <div style={{
            position: 'absolute', top: '0%', width: '100%', height: '65%',
            borderRadius: '50px 50px 15px 15px',
            background: 'linear-gradient(to top, #ec4899 0%, #f472b6 25%, #f9a8d4 55%, #fbcfe8 80%, #ffffff 100%)',
            boxShadow: 'inset 0 -14px 22px rgba(0,0,0,0.4), 0 0 36px rgba(236,72,153,0.8), 0 0 70px rgba(236,72,153,0.4)',
            zIndex: 2, overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', left: '47%', top: '6%', width: '6%', height: '88%', background: 'linear-gradient(to bottom, #fff 0%, #fbcfe8 100%)', borderRadius: '10px', boxShadow: '0 0 14px #fff' }} />
            <div style={{ position: 'absolute', top: '6%', left: '18%', width: '20%', height: '28%', borderRadius: '50%', background: 'radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.95) 0%, transparent 75%)' }} />
            {/* Звезда */}
            <div style={{
              position: 'absolute', top: '-13%', left: '50%', transform: 'translateX(-50%)',
              width: '36%', height: '36%',
              background: 'radial-gradient(circle, #fff 0%, #fbcfe8 55%, #f9a8d4 100%)',
              clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
            }} />
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // ⚽ МЯЧ
  // ------------------------------------------------------------
  if (type === 'football') {
    return (
      <div style={container}>
        <GroundShadow size={size} color="rgba(0,0,0,0.65)" />
        <div style={{
          width: '100%', height: '100%', position: 'relative',
          perspective: '800px',
        }}>
          <div style={{
            width: '100%', height: '100%', position: 'relative',
            ...anim(isStatic, 'gift-spin-y 5s linear infinite'),
          }}>
            <div style={{
              width: '100%', height: '100%', borderRadius: '50%', position: 'relative', overflow: 'hidden',
              background: 'radial-gradient(circle at 32% 28%, #ffffff 0%, #f3f4f6 18%, #e5e7eb 32%, #d1d5db 50%, #9ca3af 72%, #4b5563 90%, #1f2937 100%)',
              boxShadow: 'inset -18px -20px 40px rgba(0,0,0,0.8), inset 12px 12px 24px rgba(255,255,255,0.6), 0 18px 32px rgba(0,0,0,0.65)',
            }}>
              <div style={{ position: 'absolute', top: '28%', left: '40%', width: '22%', height: '22%', background: 'radial-gradient(circle at 35% 30%, #374151 0%, #1f2937 40%, #030712 100%)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
              <div style={{ position: 'absolute', top: '-8%', left: '-8%', width: '32%', height: '32%', background: 'radial-gradient(circle at 35% 30%, #374151 0%, #1f2937 40%, #030712 100%)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
              <div style={{ position: 'absolute', bottom: '-8%', right: '-8%', width: '32%', height: '32%', background: 'radial-gradient(circle at 35% 30%, #374151 0%, #1f2937 40%, #030712 100%)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
              <div style={{ position: 'absolute', top: '5%', right: '-5%', width: '28%', height: '28%', background: 'radial-gradient(circle at 35% 30%, #374151 0%, #1f2937 40%, #030712 100%)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
              <div style={{ position: 'absolute', bottom: '5%', left: '-5%', width: '28%', height: '28%', background: 'radial-gradient(circle at 35% 30%, #374151 0%, #1f2937 40%, #030712 100%)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
              <div style={{ position: 'absolute', top: '10%', left: '12%', width: '42%', height: '32%', borderRadius: '50%', background: 'radial-gradient(ellipse at 35% 30%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.2) 45%, transparent 80%)' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // 🌹 РОЗА (новый)
  // ------------------------------------------------------------
  if (type === 'rose') {
    return (
      <div style={container}>
        <Glow size={size} color="rgba(239,68,68,0.65)" intensity={0.5} />
        <GroundShadow size={size} color="rgba(120,20,20,0.5)" />
        <Sparkles isStatic={isStatic} size={size} color="#fca5a5" count={5} />
        <div style={{
          width: size * 0.55, height: size * 0.92,
          position: 'relative',
          ...anim(isStatic, 'gift-float-slow 4s ease-in-out infinite'),
        }}>
          {/* Стебель */}
          <div style={{
            position: 'absolute', bottom: 0, left: '46%',
            width: '8%', height: '55%',
            background: 'linear-gradient(to right, #14532d 0%, #22c55e 50%, #14532d 100%)',
            borderRadius: '4px',
            transform: 'rotate(5deg)',
            boxShadow: 'inset 2px 0 2px rgba(255,255,255,0.2), inset -2px 0 2px rgba(0,0,0,0.5)',
          }} />
          {/* Листья */}
          <div style={{
            position: 'absolute', bottom: '15%', left: '52%',
            width: '22%', height: '12%',
            background: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)',
            borderRadius: '100% 0 100% 0',
            transform: 'rotate(-15deg)',
            boxShadow: 'inset 1px 1px 2px rgba(255,255,255,0.3)',
          }} />
          <div style={{
            position: 'absolute', bottom: '28%', left: '24%',
            width: '20%', height: '10%',
            background: 'linear-gradient(225deg, #22c55e 0%, #15803d 100%)',
            borderRadius: '0 100% 0 100%',
            transform: 'rotate(20deg)',
          }} />
          {/* Цветок: 3 слоя лепестков */}
          {/* Задние лепестки */}
          <div style={{
            position: 'absolute', top: '2%', left: '12%',
            width: '40%', height: '42%',
            background: 'radial-gradient(circle at 40% 30%, #fecaca 0%, #ef4444 40%, #991b1b 100%)',
            borderRadius: '50% 40% 50% 40%',
            transform: 'rotate(-30deg)',
            boxShadow: 'inset -2px -2px 4px rgba(0,0,0,0.4)',
          }} />
          <div style={{
            position: 'absolute', top: '2%', right: '12%',
            width: '40%', height: '42%',
            background: 'radial-gradient(circle at 60% 30%, #fecaca 0%, #ef4444 40%, #991b1b 100%)',
            borderRadius: '40% 50% 40% 50%',
            transform: 'rotate(30deg)',
            boxShadow: 'inset 2px -2px 4px rgba(0,0,0,0.4)',
          }} />
          {/* Средние лепестки */}
          <div style={{
            position: 'absolute', top: '8%', left: '24%',
            width: '52%', height: '46%',
            background: 'radial-gradient(circle at 50% 40%, #fee2e2 0%, #f87171 30%, #dc2626 70%, #7f1d1d 100%)',
            borderRadius: '50% 50% 45% 45%',
            boxShadow: 'inset -3px -3px 6px rgba(0,0,0,0.4), inset 2px 2px 4px rgba(255,255,255,0.5)',
          }} />
          {/* Внутренние лепестки */}
          <div style={{
            position: 'absolute', top: '18%', left: '34%',
            width: '32%', height: '30%',
            background: 'radial-gradient(circle at 50% 50%, #fee2e2 0%, #fca5a5 30%, #dc2626 70%, #991b1b 100%)',
            borderRadius: '50% 50% 50% 50%',
            boxShadow: 'inset -1px -1px 3px rgba(0,0,0,0.4)',
          }} />
          {/* Блик */}
          <div style={{
            position: 'absolute', top: '16%', left: '38%',
            width: '10%', height: '8%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.95), transparent 70%)',
            borderRadius: '50%',
          }} />
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // 🔥 ОГОНЬ (новый)
  // ------------------------------------------------------------
  if (type === 'fire') {
    return (
      <div style={container}>
        <Glow size={size} color="rgba(249,115,22,0.85)" intensity={0.65} />
        <GroundShadow size={size} color="rgba(120,40,0,0.5)" />
        <Sparkles isStatic={isStatic} size={size} color="#fbbf24" count={7} />
        <div style={{
          width: size * 0.7, height: size * 0.85,
          position: 'relative',
          ...anim(isStatic, 'gift-float 3s ease-in-out infinite'),
        }}>
          {/* Внешний язык (красный) */}
          <div style={{
            position: 'absolute', bottom: '5%', left: '15%',
            width: '70%', height: '80%',
            background: 'radial-gradient(ellipse at 50% 90%, #fbbf24 0%, #f59e0b 25%, #ef4444 55%, #b91c1c 85%, transparent 100%)',
            clipPath: 'polygon(50% 0%, 62% 20%, 70% 10%, 80% 35%, 88% 30%, 85% 55%, 75% 75%, 60% 95%, 40% 95%, 25% 75%, 15% 55%, 12% 30%, 20% 35%, 30% 10%, 38% 20%)',
            ...anim(isStatic, 'gift-flicker 1.2s ease-in-out infinite'),
          }} />
          {/* Средний язык (оранжевый) */}
          <div style={{
            position: 'absolute', bottom: '10%', left: '28%',
            width: '44%', height: '65%',
            background: 'radial-gradient(ellipse at 50% 90%, #fef3c7 0%, #fbbf24 30%, #f97316 70%, #dc2626 100%)',
            clipPath: 'polygon(50% 0%, 65% 22%, 70% 15%, 78% 40%, 82% 60%, 70% 85%, 50% 98%, 30% 85%, 18% 60%, 22% 40%, 30% 15%, 35% 22%)',
            ...anim(isStatic, 'gift-flicker 1s ease-in-out 0.2s infinite'),
          }} />
          {/* Ядро (белое) */}
          <div style={{
            position: 'absolute', bottom: '20%', left: '40%',
            width: '20%', height: '40%',
            background: 'radial-gradient(ellipse at 50% 80%, #ffffff 0%, #fef3c7 40%, #fbbf24 80%, transparent 100%)',
            clipPath: 'polygon(50% 0%, 65% 30%, 70% 60%, 60% 90%, 40% 90%, 30% 60%, 35% 30%)',
          }} />
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // 💎 АЛМАЗ (новый)
  // ------------------------------------------------------------
  if (type === 'diamond') {
    return (
      <div style={container}>
        <Glow size={size} color="rgba(125,211,252,0.75)" intensity={0.6} />
        <GroundShadow size={size} color="rgba(30,64,175,0.5)" />
        <Sparkles isStatic={isStatic} size={size} color="#bae6fd" count={8} shape="star" />
        <div style={{
          width: size * 0.75, height: size * 0.75,
          position: 'relative',
          ...anim(isStatic, 'gift-float 3.4s ease-in-out infinite'),
        }}>
          {/* Верхняя часть (огранка) */}
          <div style={{
            position: 'absolute', top: '8%', left: '10%',
            width: '80%', height: '35%',
            background: 'linear-gradient(180deg, #e0f2fe 0%, #7dd3fc 40%, #0ea5e9 100%)',
            clipPath: 'polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)',
            boxShadow: 'inset 0 4px 6px rgba(255,255,255,0.6)',
          }} />
          {/* Нижняя часть (конус) */}
          <div style={{
            position: 'absolute', top: '43%', left: '10%',
            width: '80%', height: '50%',
            background: 'linear-gradient(180deg, #38bdf8 0%, #0284c7 40%, #075985 80%, #0c4a6e 100%)',
            clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)',
            boxShadow: 'inset -3px -3px 6px rgba(0,0,0,0.4)',
          }} />
          {/* Левая грань-блик */}
          <div style={{
            position: 'absolute', top: '8%', left: '10%',
            width: '40%', height: '35%',
            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, transparent 70%)',
            clipPath: 'polygon(20% 0%, 50% 0%, 20% 100%, 0% 100%)',
          }} />
          {/* Правая тень */}
          <div style={{
            position: 'absolute', top: '8%', left: '50%',
            width: '40%', height: '35%',
            background: 'linear-gradient(225deg, rgba(0,0,0,0.3) 0%, transparent 70%)',
            clipPath: 'polygon(20% 0%, 80% 0%, 100% 100%, 80% 100%)',
          }} />
          {/* Центральный блик */}
          <div style={{
            position: 'absolute', top: '48%', left: '40%',
            width: '20%', height: '30%',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.7) 0%, transparent 70%)',
            clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)',
            ...anim(isStatic, 'gift-breathe 2.4s ease-in-out infinite'),
          }} />
          {/* Сверкающая звёздочка */}
          <div style={{
            position: 'absolute', top: '12%', left: '42%',
            width: '16%', height: '16%',
            background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)',
            clipPath: 'polygon(50% 0%, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0% 50%, 40% 40%)',
            ...anim(isStatic, 'gift-shine 3s ease-in-out infinite'),
          }} />
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // 🚀 РАКЕТА (новый)
  // ------------------------------------------------------------
  if (type === 'rocket') {
    return (
      <div style={container}>
        <Glow size={size} color="rgba(239,68,68,0.5)" intensity={0.4} />
        <Sparkles isStatic={isStatic} size={size} color="#fbbf24" count={6} />
        <div style={{
          width: size * 0.5, height: size * 0.9,
          position: 'relative',
          ...anim(isStatic, 'gift-rocket-fly 2.8s ease-in-out infinite'),
        }}>
          {/* Пламя */}
          <div style={{
            position: 'absolute', bottom: '-5%', left: '35%',
            width: '30%', height: '30%',
            background: 'radial-gradient(ellipse at 50% 0%, #fef3c7 0%, #fbbf24 30%, #f97316 60%, #dc2626 90%, transparent 100%)',
            clipPath: 'polygon(0% 0%, 100% 0%, 70% 50%, 85% 70%, 50% 100%, 15% 70%, 30% 50%)',
            ...anim(isStatic, 'gift-flicker 0.5s ease-in-out infinite'),
          }} />
          {/* Корпус */}
          <div style={{
            position: 'absolute', top: '18%', left: '25%',
            width: '50%', height: '60%',
            background: 'linear-gradient(90deg, #94a3b8 0%, #f8fafc 30%, #ffffff 50%, #f8fafc 70%, #94a3b8 100%)',
            borderRadius: '50% 50% 20% 20% / 40% 40% 10% 10%',
            boxShadow: 'inset -3px 0 6px rgba(0,0,0,0.3), inset 3px 0 6px rgba(255,255,255,0.6)',
          }} />
          {/* Нос */}
          <div style={{
            position: 'absolute', top: '8%', left: '25%',
            width: '50%', height: '20%',
            background: 'radial-gradient(ellipse at 50% 100%, #fca5a5 0%, #ef4444 40%, #b91c1c 100%)',
            borderRadius: '50% 50% 50% 50% / 100% 100% 0 0',
          }} />
          {/* Иллюминатор */}
          <div style={{
            position: 'absolute', top: '35%', left: '40%',
            width: '20%', height: '20%',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 35%, #dbeafe 0%, #60a5fa 50%, #1e40af 100%)',
            boxShadow: 'inset -2px -2px 4px rgba(0,0,0,0.5), inset 1px 1px 3px rgba(255,255,255,0.9), 0 0 8px rgba(96,165,250,0.6)',
            border: '2px solid #cbd5e1',
          }} />
          {/* Левый плавник */}
          <div style={{
            position: 'absolute', bottom: '20%', left: '10%',
            width: '20%', height: '30%',
            background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
            clipPath: 'polygon(100% 0%, 100% 100%, 0% 90%)',
            boxShadow: 'inset 1px 1px 3px rgba(255,255,255,0.3)',
          }} />
          {/* Правый плавник */}
          <div style={{
            position: 'absolute', bottom: '20%', right: '10%',
            width: '20%', height: '30%',
            background: 'linear-gradient(225deg, #ef4444 0%, #b91c1c 100%)',
            clipPath: 'polygon(0% 0%, 100% 90%, 0% 100%)',
            boxShadow: 'inset -1px 1px 3px rgba(255,255,255,0.3)',
          }} />
          {/* Сопло */}
          <div style={{
            position: 'absolute', bottom: '18%', left: '35%',
            width: '30%', height: '8%',
            background: 'linear-gradient(180deg, #475569 0%, #1e293b 100%)',
            borderRadius: '4px',
          }} />
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------
  // 🔮 КРИСТАЛЛ (новый)
  // ------------------------------------------------------------
  if (type === 'crystal') {
    return (
      <div style={container}>
        <Glow size={size} color="rgba(139,92,246,0.85)" intensity={0.7} />
        <GroundShadow size={size} color="rgba(50,20,120,0.55)" />
        <Sparkles isStatic={isStatic} size={size} color="#c4b5fd" count={7} shape="star" />
        <div style={{
          width: size * 0.75, height: size * 0.9,
          position: 'relative',
          ...anim(isStatic, 'gift-float 3.6s ease-in-out infinite'),
        }}>
          {/* Основа шара */}
          <div style={{
            position: 'absolute', top: '5%', left: '15%',
            width: '70%', height: '62%',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #e0e7ff 0%, #a78bfa 25%, #7c3aed 55%, #4c1d95 85%, #1e1b4b 100%)',
            boxShadow: 'inset -8px -8px 20px rgba(0,0,0,0.55), inset 6px 6px 14px rgba(255,255,255,0.5), 0 0 32px rgba(139,92,246,0.7)',
          }}>
            {/* Звёздочки внутри */}
            <div style={{ position: 'absolute', top: '25%', left: '30%', width: '8%', height: '8%', background: 'radial-gradient(circle, #fff, transparent 70%)', borderRadius: '50%', ...anim(isStatic, 'gift-breathe 1.8s ease-in-out infinite') }} />
            <div style={{ position: 'absolute', top: '50%', left: '55%', width: '6%', height: '6%', background: 'radial-gradient(circle, #fff, transparent 70%)', borderRadius: '50%', ...anim(isStatic, 'gift-breathe 2.2s ease-in-out 0.4s infinite') }} />
            <div style={{ position: 'absolute', top: '40%', left: '20%', width: '5%', height: '5%', background: 'radial-gradient(circle, #fef3c7, transparent 70%)', borderRadius: '50%', ...anim(isStatic, 'gift-breathe 2.6s ease-in-out 0.8s infinite') }} />
            <div style={{ position: 'absolute', top: '65%', left: '40%', width: '7%', height: '7%', background: 'radial-gradient(circle, #bae6fd, transparent 70%)', borderRadius: '50%', ...anim(isStatic, 'gift-breathe 2s ease-in-out 1.2s infinite') }} />
            {/* Внутренний блик */}
            <div style={{ position: 'absolute', top: '15%', left: '22%', width: '30%', height: '25%', borderRadius: '50%', background: 'radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.85) 0%, transparent 70%)' }} />
          </div>
          {/* Подставка */}
          <div style={{
            position: 'absolute', bottom: '8%', left: '50%',
            transform: 'translateX(-50%)',
            width: '55%', height: '18%',
            background: 'linear-gradient(180deg, #4c1d95 0%, #2e1065 50%, #1e1b4b 100%)',
            clipPath: 'polygon(15% 0%, 85% 0%, 100% 100%, 0% 100%)',
            boxShadow: 'inset 0 3px 5px rgba(255,255,255,0.15), 0 4px 8px rgba(0,0,0,0.5)',
          }} />
          {/* Свечение вокруг шара */}
          {!isStatic && (
            <div style={{
              position: 'absolute', top: '5%', left: '15%',
              width: '70%', height: '62%',
              borderRadius: '50%',
              boxShadow: '0 0 24px rgba(139,92,246,0.7), 0 0 48px rgba(167,139,250,0.4)',
              pointerEvents: 'none',
              animation: 'gift-breathe 2.4s ease-in-out infinite',
            }} />
          )}
        </div>
      </div>
    );
  }

  // fallback — если неизвестный тип
  return null;
            }
