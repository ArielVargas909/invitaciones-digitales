import { useState } from 'react';

export default function TheaterCurtain({
  title = 'Ana & Carlos',
  subtitle = 'Toca el telón para abrir',
  onOpen
}) {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = () => {
    if (!isOpen) {
      setIsOpen(true);
      if (onOpen) onOpen();
    }
  };

  return (
    <div
      onClick={handleOpen}
      onTouchStart={handleOpen}
      className={`theater-curtain-overlay ${isOpen ? 'is-open' : ''}`}
    >
      <style>{`
        /* Contenedor principal del telón en tonos Crema Dorado */
        .theater-curtain-overlay {
          position: fixed;
          inset: 0;
          z-index: 50;
          overflow: hidden;
          cursor: pointer;
          pointer-events: auto;
          background-color: rgba(250, 244, 232, 0.95);
          transition: background-color 1.5s ease;
        }

        /* Al abrirse, desaparece por completo sin dejar bordes tipo "puerta" */
        .theater-curtain-overlay.is-open {
          background-color: rgba(250, 244, 232, 0);
          pointer-events: none;
          cursor: default;
        }

        /* 1. CENEFA SUPERIOR EN CREMA DORADO (Se eleva suavemente al abrir para no dejar sombras duras) */
        .theater-valance {
          position: absolute;
          top: 0;
          left: -2%;
          width: 104%;
          height: 18vh;
          z-index: 30;
          background-color: #f5ebd6;
          background-image:
            linear-gradient(
              180deg,
              rgba(184, 148, 84, 0.35) 0%,
              rgba(255, 252, 245, 0.6) 40%,
              rgba(218, 190, 135, 0.45) 85%,
              #d4af37 100%
            ),
            repeating-linear-gradient(
              90deg,
              #dec699 0%,
              #f6ecd8 4%,
              #fffdf9 8%,
              #e8d5ae 12%,
              #dec699 16%
            );
          border-bottom: 3px solid #d4af37;
          border-radius: 0 0 40% 40% / 0 0 24px 24px;
          box-shadow: 0 8px 24px rgba(140, 109, 70, 0.22);
          transition: transform 1.6s cubic-bezier(0.65, 0, 0.35, 1), opacity 1.4s ease;
        }

        .theater-curtain-overlay.is-open .theater-valance {
          transform: translateY(-110%);
          opacity: 0;
        }

        /* 2. PANELES PRINCIPALES (IZQUIERDO Y DERECHO) EN SEDA CREMA Y ORO SUAVE */
        .theater-panel {
          position: absolute;
          top: 0;
          height: 100vh;
          width: 50.5%;
          z-index: 20;
          background-color: #f7efe0;
          background-image:
            linear-gradient(
              180deg,
              rgba(175, 140, 80, 0.22) 0%,
              rgba(255, 255, 255, 0.15) 30%,
              rgba(255, 255, 255, 0.1) 70%,
              rgba(165, 130, 70, 0.28) 100%
            ),
            repeating-linear-gradient(
              90deg,
              #d8be8e 0px,
              #ebd8b4 16px,
              #fbf6ec 32px,
              #fffdf9 44px,
              #efe0c2 58px,
              #DFC89C 74px,
              #cdb07c 88px
            );
          transition: transform 1.75s cubic-bezier(0.65, 0, 0.35, 1),
                      opacity 1.75s ease;
          will-change: transform;
          backface-visibility: hidden;
          transform: translate3d(0, 0, 0);
        }

        .theater-panel-left {
          left: 0;
          border-right: 2px solid #d4af37;
          box-shadow:
            8px 0 25px rgba(140, 109, 70, 0.22),
            inset -18px 0 32px rgba(165, 130, 75, 0.2);
        }

        .theater-panel-right {
          right: 0;
          border-left: 2px solid #d4af37;
          box-shadow:
            -8px 0 25px rgba(140, 109, 70, 0.22),
            inset 18px 0 32px rgba(165, 130, 75, 0.2);
        }

        /* 3. APERTURA LIMPIA SIN BORDES RÍGIDOS DE PUERTA */
        .theater-curtain-overlay.is-open .theater-panel-left {
          transform: translate3d(-102%, 0, 0);
        }

        .theater-curtain-overlay.is-open .theater-panel-right {
          transform: translate3d(102%, 0, 0);
        }

        /* Con "reducir movimiento" en el teléfono: desvanecer en vez de saltarse la apertura */
        @media (prefers-reduced-motion: reduce) {
          .theater-panel,
          .theater-valance {
            transition: opacity 0.7s ease !important;
          }
          .theater-curtain-overlay.is-open .theater-panel-left,
          .theater-curtain-overlay.is-open .theater-panel-right {
            transform: none;
            opacity: 0;
          }
        }

        /* 4. DESTELLOS DE LUZ CÁLIDA DORADA (SPOTLIGHTS) */
        .theater-spotlights {
          position: absolute;
          inset: 0;
          z-index: 25;
          pointer-events: none;
          opacity: 1;
          transition: opacity 0.9s ease;
        }

        .theater-curtain-overlay.is-open .theater-spotlights {
          opacity: 0;
        }

        .theater-spotlights::before,
        .theater-spotlights::after {
          content: '';
          position: absolute;
          width: 55vw;
          height: 55vw;
          max-width: 520px;
          max-height: 520px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(255, 252, 235, 0.7) 0%,
            rgba(249, 228, 152, 0.3) 40%,
            rgba(255, 255, 255, 0) 70%
          );
        }

        .theater-spotlights::before {
          top: 15%;
          left: 12%;
          animation: spotlightMoveLeft 7s ease-in-out infinite alternate;
        }

        .theater-spotlights::after {
          bottom: 15%;
          right: 12%;
          animation: spotlightMoveRight 8.5s ease-in-out infinite alternate;
        }

        @keyframes spotlightMoveLeft {
          0% { transform: translate(-8%, -5%) scale(0.95); }
          50% { transform: translate(40%, 20%) scale(1.1); }
          100% { transform: translate(12%, 35%) scale(1); }
        }

        @keyframes spotlightMoveRight {
          0% { transform: translate(8%, 5%) scale(1); }
          50% { transform: translate(-40%, -20%) scale(1.12); }
          100% { transform: translate(-12%, -30%) scale(0.92); }
        }

        /* Sello / Moño Central en Crema y Oro */
        .theater-center-badge {
          position: absolute;
          top: 52%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 35;
          padding: 1.4rem 2.5rem;
          border-radius: 9999px;
          background: radial-gradient(circle at 30% 30%, #ffffff 0%, #fdf8ed 65%, #efe0be 100%);
          border: 3px double #c59b27;
          box-shadow:
            0 0 0 6px rgba(212, 175, 55, 0.28),
            0 14px 35px rgba(140, 109, 70, 0.32);
          text-align: center;
          transition: opacity 0.6s ease, transform 0.8s ease;
        }

        .theater-curtain-overlay:hover .theater-center-badge {
          transform: translate(-50%, -50%) scale(1.05);
        }

        .theater-curtain-overlay.is-open .theater-center-badge {
          opacity: 0;
          transform: translate(-50%, -50%) scale(1.22);
          pointer-events: none;
        }
      `}</style>

      {/* 1. Cenefa Superior en Crema Dorado */}
      <div className="theater-valance" />

      {/* 2. Paneles Izquierdo y Derecho en Seda Crema Dorado */}
      <div className="theater-panel theater-panel-left" />
      <div className="theater-panel theater-panel-right" />

      {/* 3. Brillos cálidos sobre el telón */}
      <div className="theater-spotlights" />

      {/* 4. Sello Central de Apertura */}
      <div className="theater-center-badge">
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#9A7B2C] font-semibold mb-0.5">
          Invitación Especial
        </p>
        <p className="font-script text-3xl md:text-4xl text-[#8C6D46] leading-tight">
          {title}
        </p>
        <p className="text-[10px] uppercase tracking-[0.22em] text-stone-500 font-medium mt-1.5 animate-pulse">
          ✨ {subtitle} ✨
        </p>
      </div>
    </div>
  );
}
