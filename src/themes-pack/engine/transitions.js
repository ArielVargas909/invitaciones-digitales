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
  }
};
