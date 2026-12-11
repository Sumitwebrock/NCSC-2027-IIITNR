import { useEffect, useRef, useState } from 'react';

/**
 * Wraps a lucide icon and plays a small motion (hop, ring, spin, tilt, twinkle, drop, wiggle, nod).
 * It plays when it first appears (after `delay` ms, unless playOnMount is false) and again each
 * time it is hovered or tapped. Changing `replay` plays it again, e.g. when a tab becomes active.
 * The element is never re-created, so taps and clicks on the surrounding link keep working.
 */
export default function AnimatedIcon({
  icon: Icon,
  motion = 'hop',
  delay = 0,
  playOnMount = true,
  replay,
  className = ''
}) {
  const [playing, setPlaying] = useState(playOnMount);
  const [first, setFirst] = useState(true);

  const lastReplay = useRef(replay);

  useEffect(() => {
    // Play again only when `replay` actually changes (mounting is handled by playOnMount).
    if (lastReplay.current !== replay) setPlaying(true);
    lastReplay.current = replay;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replay]);

  const play = () => setPlaying(true);

  return (
    <span
      className={`inline-flex${playing ? ` ic-${motion}` : ''}`}
      style={first && delay ? { animationDelay: `${delay}ms` } : undefined}
      onMouseEnter={play}
      onPointerDown={play}
      onAnimationEnd={() => {
        setPlaying(false);
        setFirst(false);
      }}
    >
      <Icon className={className} />
    </span>
  );
}
