import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, MapPin, Send, ArrowDown, ExternalLink } from 'lucide-react';

// Variable en memoria y sessionStorage para que el logo en pantalla completa
// solo se muestre la primera vez que el usuario entra al enlace en su sesión.
let hasSeenLogoSplashMemory = false;

function hasSeenSplash() {
  if (hasSeenLogoSplashMemory) return true;
  try {
    return sessionStorage.getItem('eyp_logo_seen') === 'true';
  } catch {
    return false;
  }
}

function markSplashAsSeen() {
  hasSeenLogoSplashMemory = true;
  try {
    sessionStorage.setItem('eyp_logo_seen', 'true');
  } catch {
    // Ignorar si sessionStorage está restringido
  }
}

/**
 * Overlay de Bienvenida con el Logo (/foto.jpg) en Pantalla Completa.
 * Al hacer clic o tocar la pantalla, el logo se dispersa en partículas doradas
 * para revelar la Landing Page. Solo aparece la primera vez que entran al enlace.
 */
function LogoDisperseOverlay() {
  const [isDispersing, setIsDispersing] = useState(false);
  const [isHidden, setIsHidden] = useState(() => hasSeenSplash());
  const canvasRef = useRef(null);
  const dispersingRef = useRef(false);

  useEffect(() => {
    if (isHidden) return;
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');

    let w = (cvs.width = window.innerWidth);
    let h = (cvs.height = window.innerHeight);

    const handleResize = () => {
      w = cvs.width = window.innerWidth;
      h = cvs.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles = Array.from({ length: 220 }).map(() => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * Math.min(w, h) * 0.28;
      const speed = 6 + Math.random() * 18;
      const colors = ['#D4AF37', '#F9E498', '#FFFDF9', '#C59B27', '#E6C670'];
      return {
        x: w / 2 + Math.cos(angle) * dist,
        y: h / 2 + Math.sin(angle) * dist,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 6,
        vy: Math.sin(angle) * speed + (Math.random() - 0.5) * 6,
        size: 2.5 + Math.random() * 6,
        alpha: 0.25 + Math.random() * 0.75,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    });

    let animId;
    const render = () => {
      animId = requestAnimationFrame(render);
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        if (dispersingRef.current) {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 1.03;
          p.vy *= 1.03;
          p.size *= 0.992;
          p.alpha = Math.max(0, p.alpha - 0.012);
        } else {
          p.x += Math.sin(Date.now() * 0.001 + p.size) * 0.3;
          p.y -= 0.35;
          if (p.y < 0) p.y = h;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = '#D4AF37';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isHidden]);

  const handleDisperse = () => {
    if (dispersingRef.current) return;
    dispersingRef.current = true;
    markSplashAsSeen();
    setIsDispersing(true);

    setTimeout(() => {
      setIsHidden(true);
    }, 1650);
  };

  if (isHidden) return null;

  return (
    <div
      onClick={handleDisperse}
      onTouchStart={handleDisperse}
      role="button"
      tabIndex={0}
      aria-label="Toca la pantalla para entrar"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-neutral-950 cursor-pointer overflow-hidden transition-opacity duration-1000 ${
        isDispersing ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
      }`}
    >
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center transition-all duration-[1500ms] ease-out ${
          isDispersing ? 'scale-[2.15] opacity-0 blur-md' : 'scale-100 opacity-100 blur-0'
        }`}
      >
        <img
          src="/foto.jpg"
          alt="Eventos & Papel Logo"
          draggable="false"
          className="w-full h-full object-contain md:object-cover max-h-screen"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40 flex flex-col items-center justify-end pb-14 px-6 text-center">
          <span className="px-6 py-2.5 rounded-full bg-black/65 border border-[#D4AF37] text-[#F9E498] text-xs md:text-sm uppercase tracking-[0.25em] font-semibold shadow-2xl backdrop-blur-md animate-pulse">
            ✨ Toca la pantalla para entrar ✨
          </span>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      />
    </div>
  );
}

export default function LandingPage() {
  const currentYear = new Date().getFullYear();

  // Protección Anti-Plagio (Bloqueo de clic derecho, F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U y arrastrar imágenes)
  useEffect(() => {
    const handleContextMenu = (e) => {
      e.preventDefault();
    };

    const handleKeyDown = (e) => {
      const key = e.key?.toLowerCase();
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (key === 'i' || key === 'j')) ||
        (e.ctrlKey && key === 'u')
      ) {
        e.preventDefault();
      }
    };

    const handleDragStart = (e) => {
      if (e.target.tagName === 'IMG') {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('dragstart', handleDragStart);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('dragstart', handleDragStart);
    };
  }, []);

  const scrollToCatalog = () => {
    const catalogEl = document.getElementById('catalogo-plantillas');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const benefits = [
    {
      title: 'Interactivas',
      description: 'Animaciones envolventes, aperturas dinámicas y música para emocionar desde el primer toque.',
      icon: Sparkles
    },
    {
      title: 'Todo en un link',
      description: 'Ubicaciones con GPS en vivo, galería fotográfica, itinerario y cuenta regresiva en un solo lugar.',
      icon: MapPin
    },
    {
      title: 'Ecológico y Rápido',
      description: 'Sin impresiones costosas ni esperas. Comparte tu invitación al instante por WhatsApp.',
      icon: Send
    }
  ];

  const templates = [
    {
      id: 'boda-botanica',
      title: 'Bodas - Estilo Botánico Oscuro',
      category: 'Matrimonio',
      description: 'Diseño romántico con ilustraciones florales, lluvia de pétalos interactiva y variantes visuales.',
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
      route: '/boda'
    },
    {
      id: 'boda-cortina',
      title: 'Bodas - Estilo Premium Cortina',
      category: 'Matrimonio Luxury',
      description: 'Apertura de telón en seda crema y oro con vuelo de palomas doradas y marca de agua imperial.',
      image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
      route: '/boda-premium'
    },
    {
      id: 'boda-marfil-rosa',
      title: 'Bodas - Estilo Marfil & Palo Rosa',
      category: 'Matrimonio Orgánico',
      description: 'Diseño en blanco marfil, palo rosa y dorado suave con lluvia de pétalos, encaje botánico y carrusel de profundidad.',
      image: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80',
      route: '/wedding'
    },
    {
      id: 'quince-magico',
      title: '15 Años - Estilo Mágico',
      category: 'Quinceañera',
      description: 'Lluvia de flores celestes en 3D que se dispersan al tocar, revelando una atmósfera de ensueño.',
      image: 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?auto=format&fit=crop&w=900&q=80',
      route: '/15-anos'
    },
    {
      id: 'quince-gala',
      title: '15 Años - Estilo Gala Rosa & Oro',
      category: 'Quinceañera Gala',
      description: 'Diseño con rosas acuarela, mariposas doradas, silueta de vestido real y destellos interactivos.',
      image: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=900&q=80',
      route: '/15-anos-gala'
    },
    {
      id: 'graduacion-academic',
      title: 'Graduación - Estilo Académico Dorado',
      category: 'Graduación',
      description: 'Estética Art Déco en negro y oro con birrete imperial y lanzamiento interactivo de birretes.',
      image: '/foto graduacion.webp',
      route: '/graduacion'
    },
    {
      id: 'cumpleanos-fiesta',
      title: 'Cumpleaños - Celebración Interactiva',
      category: 'Cumpleaños',
      description: 'Invitación festiva con pastel interactivo para pedir un deseo, apagar la velita y lanzar confeti.',
      image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=80',
      route: '/cumpleanos'
    },
    {
      id: 'corporativo-ejecutivo',
      title: 'Eventos Corporativos - Gala Ejecutiva',
      category: 'Corporativo',
      description: 'Plantilla sobria y moderna para cenas de gala, aniversarios empresariales y conferencias.',
      image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80',
      route: '/corporativo'
    },
    {
      id: 'graduacion-secundaria',
      title: 'Graduación de Secundaria - Promoción',
      category: 'Promoción Escolar',
      description: 'Diseño dinámico para bachilleres con transiciones 3D, acto académico, cena de gala y fiesta de promoción.',
      image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=80',
      route: '/highschool-grad'
    },
    {
      id: 'fiesta-navidena',
      title: 'Fiesta Navideña - Noche de Navidad',
      category: 'Navidad',
      description: 'Atmósfera mágica de Nochebuena con copos de nieve, esferas navideñas, cena familiar e intercambio de regalos.',
      image: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=900&q=80',
      route: '/christmas'
    },
    {
      id: 'birthday-party',
      title: 'Fiesta de Cumpleaños - Regalo & Globos',
      category: 'Cumpleaños Infantil / Fiesta',
      description: 'Caja de regalo interactiva que se abre con confeti y globos flotantes que puedes reventar al tocar.',
      image: 'https://images.unsplash.com/photo-1464349153735-7db50ed83c84?auto=format&fit=crop&w=900&q=80',
      route: '/birthday-party'
    },
    {
      id: 'christmas-globe',
      title: 'Navidad Interactiva - Esfera de Nieve',
      category: 'Navidad Especial',
      description: 'Árbol y regalos interactivos que revelan una esfera de cristal navideña que puedes agitar para hacer nevar.',
      image: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=900&q=80',
      route: '/christmas-globe'
    }
  ];

  // Configuración oficial de WhatsApp (62138948) y TikTok
  const whatsappNumber = '59162138948';
  const whatsappMessage = encodeURIComponent(
    'Hola Eventos & Papel, deseo cotizar una invitación digital.'
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;
  const tiktokUrl = 'https://www.tiktok.com/@eventosypapel_oficial?_r=1&_t=ZS-9BPEWMclgwh';

  return (
    <div className="landing-root min-h-screen bg-[#FAFAFA] text-neutral-900 font-sans select-none">
      {/* OVERLAY DEL LOGO EN PANTALLA COMPLETA AL ENTRAR */}
      <LogoDisperseOverlay />

      {/* Estilos CSS integrados: Anti-Plagio (user-select y user-drag), acabados dorados y animaciones */}
      <style>{`
        .landing-root,
        .landing-root * {
          user-select: none;
          -webkit-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
        }

        .landing-root img {
          -webkit-user-drag: none;
          user-drag: none;
          pointer-events: none;
        }

        .gold-gradient-text {
          background: linear-gradient(135deg, #9A7B2C 0%, #D4AF37 50%, #8C6D46 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .gold-border-glow {
          border: 1px solid rgba(212, 175, 55, 0.35);
          box-shadow: 0 12px 35px -10px rgba(17, 24, 39, 0.06);
        }

        .template-card {
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
                      box-shadow 0.35s ease;
        }

        .template-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 22px 45px -12px rgba(17, 24, 39, 0.14);
        }

        @keyframes pulseWhatsapp {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(37, 211, 102, 0.55), 0 10px 25px rgba(0, 0, 0, 0.2);
          }
          50% {
            box-shadow: 0 0 0 12px rgba(37, 211, 102, 0), 0 10px 25px rgba(0, 0, 0, 0.2);
          }
        }

        .whatsapp-float-btn {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 50;
          animation: pulseWhatsapp 2.4s infinite;
        }
      `}</style>

      {/* BARRA DE NAVEGACIÓN SUPERIOR */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/foto.jpg"
              alt="Logo Eventos & Papel"
              draggable="false"
              className="w-10 h-10 rounded-full object-cover border border-[#D4AF37]/50 shadow-sm"
            />
            <span className="font-serif text-lg md:text-xl font-semibold tracking-wider text-neutral-900">
              EVENTOS <span className="text-[#C59B27]">&amp;</span> PAPEL
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToCatalog}
            className="text-xs md:text-sm uppercase tracking-[0.2em] font-medium text-neutral-700 hover:text-[#9A7B2C] transition"
          >
            Catálogo
          </button>
        </div>
      </header>

      {/* 1. HERO SECTION (INICIO) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F9F8F6] to-[#F3F1ED] py-20 md:py-32 px-6 border-b border-neutral-200/70">
        <div className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[550px] h-[550px] rounded-full bg-[#D4AF37]/10 blur-3xl" />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <img
            src="/foto.jpg"
            alt="Eventos & Papel"
            draggable="false"
            className="w-24 h-24 md:w-28 md:h-28 rounded-full object-cover mx-auto mb-6 border-2 border-[#D4AF37] shadow-lg"
          />

          <span className="inline-block px-4 py-1.5 rounded-full bg-neutral-900 text-[#F7E7B4] text-[11px] uppercase tracking-[0.28em] font-medium mb-6">
            Diseño Exclusivo Para Eventos Inolvidables
          </span>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-neutral-900 leading-tight tracking-tight">
            Eventos &amp; Papel -{' '}
            <span className="block mt-2 font-normal italic gold-gradient-text">
              Invitaciones Digitales Interactivas
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg md:text-xl text-neutral-600 max-w-2xl mx-auto font-light leading-relaxed">
            Sorprende a tus invitados, ahorra tiempo y olvídate del papel.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={scrollToCatalog}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-neutral-900 text-white text-xs sm:text-sm uppercase tracking-[0.22em] font-semibold hover:bg-[#9A7B2C] transition shadow-lg"
            >
              <span>Ver Catálogo</span>
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. SECCIÓN DE BENEFICIOS (GRID DE 3 COLUMNAS) */}
      <section className="py-16 md:py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-[0.28em] text-[#9A7B2C] font-semibold">
              Por Qué Elegirnos
            </p>
            <h2 className="font-serif text-3xl md:text-4xl text-neutral-900 mt-2">
              La evolución elegante de tus invitaciones
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((item, idx) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={idx}
                  className="gold-border-glow rounded-2xl p-8 bg-[#FCFBFA] flex flex-col items-center text-center"
                >
                  <div className="w-14 h-14 rounded-full bg-neutral-900 text-[#D4AF37] flex items-center justify-center mb-5 shadow-md">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-neutral-900 mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. SECCIÓN DE CATÁLOGO (PLANTILLAS) */}
      <section
        id="catalogo-plantillas"
        className="py-20 md:py-28 px-6 bg-[#F4F3F0] border-t border-neutral-200/80"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-[0.28em] text-[#9A7B2C] font-semibold">
              Colección Interactiva
            </p>
            <h2 className="font-serif text-3xl md:text-4xl text-neutral-900 mt-2">
              Explora Nuestras Plantillas
            </h2>
            <p className="text-sm md:text-base text-neutral-600 mt-2 max-w-xl mx-auto">
              Haz clic en cualquiera de nuestras experiencias para interactuar en tiempo real con la demostración.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="template-card rounded-2xl overflow-hidden bg-white border border-neutral-200/90 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-64 w-full overflow-hidden bg-neutral-200">
                    <img
                      src={tpl.image}
                      alt={tpl.title}
                      draggable="false"
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-neutral-900/85 backdrop-blur-sm text-[#F7E7B4] text-[10px] uppercase tracking-[0.2em] font-medium">
                      {tpl.category}
                    </span>
                  </div>

                  <div className="p-6">
                    <h3 className="font-serif text-xl font-semibold text-neutral-900">
                      {tpl.title}
                    </h3>
                    <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
                      {tpl.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <Link
                    to={tpl.route}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-neutral-900 text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#9A7B2C] transition"
                  >
                    <span>Ver Demo</span>
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. BOTÓN DE WHATSAPP FLOTANTE (ESQUINA INFERIOR DERECHA -> 62138948) */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Cotizar por WhatsApp"
        className="whatsapp-float-btn flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#25D366] text-white font-semibold text-xs sm:text-sm hover:bg-[#20bd5a] transition"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-6 h-6 shrink-0"
        >
          <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.359 4.984L2 22l5.188-1.359c1.453.797 3.109 1.219 4.844 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.828 14.125c-.25.703-1.453 1.344-2.016 1.422-.531.078-1.203.109-1.953-.125-.453-.141-1.047-.344-1.797-.672-3.156-1.359-5.219-4.547-5.375-4.766-.156-.203-1.281-1.703-1.281-3.25s.813-2.313 1.094-2.625c.297-.313.641-.391.859-.391.219 0 .422.016.609.016.188 0 .453-.078.703.531.266.625.891 2.172.969 2.328.078.156.125.344.031.547-.109.203-.156.344-.313.531-.156.188-.328.406-.469.547-.156.156-.313.328-.141.641.188.313.813 1.344 1.75 2.172 1.203 1.078 2.219 1.406 2.531 1.563.313.156.5.125.688-.078.188-.203.797-.938 1.016-1.25.219-.313.422-.266.719-.156.297.109 1.875.891 2.203 1.047.313.156.531.234.609.375.078.141.078.813-.172 1.516z" />
        </svg>
        <span className="hidden sm:inline">Cotizar Invitación</span>
      </a>

      {/* 5. FOOTER */}
      <footer className="bg-neutral-900 text-neutral-300 py-12 px-6 border-t border-neutral-800">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3.5">
            <img
              src="/foto.jpg"
              alt="Logo Eventos & Papel"
              draggable="false"
              className="w-12 h-12 rounded-full object-cover border border-[#D4AF37]/60"
            />
            <div>
              <p className="font-serif text-lg font-semibold tracking-wider text-white">
                EVENTOS <span className="text-[#D4AF37]">&amp;</span> PAPEL
              </p>
              <p className="text-xs text-neutral-400 mt-1">
                © {currentYear} Eventos &amp; Papel. Todos los derechos reservados.
              </p>
              <p className="text-xs text-neutral-400 mt-1">
                Diseñado con ❤️ por Eventos &amp; Papel
              </p>
            </div>
          </div>

          <a
            href={tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white text-xs uppercase tracking-[0.2em] transition border border-neutral-700"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-[#D4AF37]">
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
            </svg>
            <span>Síguenos en TikTok</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
