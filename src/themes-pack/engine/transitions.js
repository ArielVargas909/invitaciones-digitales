const spring = { type: 'spring', stiffness: 200, damping: 16 };

/**
 * Transiciones entre secciones. Cada una recibe "dir" (1 = avanzar, -1 = retroceder)
 * para que las direccionales (slide, flip, rotate) respondan al sentido de navegación.
 */
export const TRANSITIONS = {
  fade: {
    initial: () => ({ opacity: 0 }),
    animate: { opacity: 1 },
    exit: () => ({ opacity: 0 })
  },
  rise: {
    initial: () => ({ opacity: 0, y: 50 }),
    animate: { opacity: 1, y: 0 },
    exit: () => ({ opacity: 0, y: -40 })
  },
  zoom: {
    initial: () => ({ opacity: 0, scale: 0.82 }),
    animate: { opacity: 1, scale: 1 },
    exit: () => ({ opacity: 0, scale: 1.12 })
  },
  slide: {
    initial: (d) => ({ opacity: 0, x: d >= 0 ? 80 : -80 }),
    animate: { opacity: 1, x: 0 },
    exit: (d) => ({ opacity: 0, x: d >= 0 ? -80 : 80 })
  },
  flip: {
    initial: (d) => ({ opacity: 0, rotateY: d >= 0 ? 80 : -80, transformPerspective: 900 }),
    animate: { opacity: 1, rotateY: 0, transformPerspective: 900 },
    exit: (d) => ({ opacity: 0, rotateY: d >= 0 ? -80 : 80, transformPerspective: 900 })
  },
  rotate: {
    initial: (d) => ({ opacity: 0, rotate: d >= 0 ? 8 : -8, scale: 0.88 }),
    animate: { opacity: 1, rotate: 0, scale: 1 },
    exit: (d) => ({ opacity: 0, rotate: d >= 0 ? -8 : 8, scale: 0.88 })
  },
  drop: {
    initial: () => ({ opacity: 0, y: -90 }),
    animate: { opacity: 1, y: 0, transition: spring },
    exit: () => ({ opacity: 0, y: 70 })
  },
  blur: {
    initial: () => ({ opacity: 0, filter: 'blur(14px)', scale: 1.04 }),
    animate: { opacity: 1, filter: 'blur(0px)', scale: 1 },
    exit: () => ({ opacity: 0, filter: 'blur(14px)' })
  },
  // Interferencia digital: salta, se desplaza y recupera el color
  glitch: {
    initial: (d) => ({ opacity: 0, x: d >= 0 ? 24 : -24, skewX: 10, filter: 'hue-rotate(120deg) saturate(2)' }),
    animate: {
      opacity: [0, 1, 0.4, 1],
      x: [24, -10, 5, 0],
      skewX: [10, -6, 3, 0],
      filter: ['hue-rotate(120deg) saturate(2)', 'hue-rotate(-60deg) saturate(1.6)', 'hue-rotate(20deg) saturate(1.2)', 'hue-rotate(0deg) saturate(1)'],
      transition: { duration: 0.45, times: [0, 0.35, 0.7, 1] }
    },
    exit: (d) => ({ opacity: 0, x: d >= 0 ? -30 : 30, skewX: -12, filter: 'hue-rotate(-90deg) saturate(2)', transition: { duration: 0.22 } })
  },
  // Salto al hiperespacio: llega girando desde el fondo y se va hacia la cámara
  warp: {
    initial: (d) => ({ opacity: 0, scale: 0.45, rotate: d >= 0 ? -18 : 18, filter: 'blur(10px)' }),
    animate: { opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' },
    exit: () => ({ opacity: 0, scale: 1.7, filter: 'blur(12px)' })
  }
};
