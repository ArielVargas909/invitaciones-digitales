import { useState } from 'react';
import Particles from './Particles';
import { useTimers } from './Intros';
import SceneArt, { CornerDecor, sceneColors } from './Scenes';

/**
 * Apertura "Entrar por la escena": se muestra la ilustración grande del tema (arco de flores,
 * puertas de jardín, árbol de Navidad...). Al tocarla, las puertas se abren (si las hay) y la
 * cámara "atraviesa" la ilustración hasta mostrar la invitación.
 */
export function SceneIntro({ t, guestName = null, onReveal, onDone }) {
  const [open, setOpen] = useState(false);
  const later = useTimers();
  const scene = t.look.scene || 'floral-arch';

  const go = () => {
    if (open) return;
    setOpen(true);
    later(onReveal, 1100);
    later(onDone, 2000);
  };

  return (
    <div className={`eng-intro is-scene ${open ? 'is-open' : ''}`} style={{ transition: 'opacity 0.6s ease 1.3s', opacity: open ? 0 : 1 }}>
      <Particles t={t} />
      <CornerDecor t={t} />
      <div className="eng-intro-body">
        <button type="button" onClick={go} className="eng-scene-btn" aria-label="Abrir la invitación">
          {guestName && (
            <span className="eng-guest-pill">
              Invitación para <strong>{guestName}</strong>
            </span>
          )}
          <span className="eng-intro-title">{t.intro.title}</span>
          <span className="eng-scene-intro">
            <SceneArt name={scene} col={sceneColors(t)} open={open} age={t.content.age} />
          </span>
          <span className="eng-intro-name">{t.content.name}</span>
          <span className="eng-intro-hint">{t.intro.hint}</span>
        </button>
      </div>
    </div>
  );
}

export const SCENE_INTROS = { scene: SceneIntro };
