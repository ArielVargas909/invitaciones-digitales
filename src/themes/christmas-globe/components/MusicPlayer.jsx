import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

/**
 * Música de fondo. La ruta del archivo se define en data/config.json → music.src
 * (por ejemplo "/musica/navidad.mp3", con el archivo guardado en public/musica/).
 * Si src está vacío no se muestra nada.
 *
 * En React 19, "ref" es una prop normal: el tema llama a musicRef.current.play()
 * dentro del toque del usuario para que el navegador permita reproducir.
 */
export default function MusicPlayer({ ref, src, volume = 0.6, loop = true }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      play: () => audioRef.current?.play().catch(() => {})
    }),
    []
  );

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  if (!src) return null;

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop={loop}
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Silenciar música' : 'Reproducir música'}
        className={`cg-music ${playing ? 'is-playing' : ''}`}
      >
        {playing ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
      </button>
    </>
  );
}
