/**
 * A friendly cartoon kid in soft 3D style (original artwork) that blinks and waves.
 * Pure SVG, so it stays sharp on every screen and works offline.
 */
export default function CuteAvatar({ size = 168, className = '' }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} role="img" aria-label="Waving avatar">
      <defs>
        <radialGradient id="av-bg" cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#FFF3B0" />
          <stop offset="1" stopColor="#FFDE2E" />
        </radialGradient>
        <radialGradient id="av-skin" cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor="#FFE3C6" />
          <stop offset="0.7" stopColor="#F7BF94" />
          <stop offset="1" stopColor="#E9A27A" />
        </radialGradient>
        <linearGradient id="av-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5A3A2B" />
          <stop offset="1" stopColor="#2E1C15" />
        </linearGradient>
        <linearGradient id="av-shirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6BCBFA" />
          <stop offset="1" stopColor="#2FA6E6" />
        </linearGradient>
        <radialGradient id="av-iris" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#6B4A3A" />
          <stop offset="1" stopColor="#24150F" />
        </radialGradient>
        <clipPath id="av-clip">
          <circle cx="100" cy="100" r="96" />
        </clipPath>
      </defs>

      <circle cx="100" cy="100" r="96" fill="url(#av-bg)" />

      <g clipPath="url(#av-clip)">
        {/* Shoulders and t-shirt */}
        <path d="M30 210 C34 168 62 152 100 152 C138 152 166 168 170 210 Z" fill="url(#av-shirt)" />
        <path d="M84 153 Q100 168 116 153" fill="none" stroke="#1E8BC8" strokeWidth="4" strokeLinecap="round" />
        {/* Neck */}
        <path d="M86 132 L86 152 Q100 160 114 152 L114 132 Z" fill="#EDAA80" />
      </g>

      {/* Ears */}
      <ellipse cx="55" cy="98" rx="10" ry="13" fill="#F2B48A" />
      <ellipse cx="145" cy="98" rx="10" ry="13" fill="#F2B48A" />
      <ellipse cx="56" cy="99" rx="5" ry="7" fill="#E39A72" />
      <ellipse cx="144" cy="99" rx="5" ry="7" fill="#E39A72" />

      {/* Head */}
      <ellipse cx="100" cy="96" rx="45" ry="49" fill="url(#av-skin)" />

      {/* Hair with a side swoop */}
      <path
        d="M55 92 C50 58 72 40 100 40 C130 40 152 58 146 94 C142 80 136 72 128 68 C116 76 96 78 78 70 C68 76 60 84 55 92 Z"
        fill="url(#av-hair)"
      />
      <path
        d="M78 52 C92 44 112 44 124 50"
        fill="none"
        stroke="#7A5442"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.6"
      />

      {/* Eyebrows */}
      <path d="M74 84 Q82 79 90 83" fill="none" stroke="#3A241B" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M110 83 Q118 79 126 84" fill="none" stroke="#3A241B" strokeWidth="3.4" strokeLinecap="round" />

      {/* Eyes (blink) */}
      <g className="av-blink">
        <ellipse cx="83" cy="98" rx="8.5" ry="10" fill="#fff" />
        <ellipse cx="117" cy="98" rx="8.5" ry="10" fill="#fff" />
        <circle cx="84" cy="99" r="6.2" fill="url(#av-iris)" />
        <circle cx="118" cy="99" r="6.2" fill="url(#av-iris)" />
        <circle cx="86.5" cy="96" r="2.2" fill="#fff" />
        <circle cx="120.5" cy="96" r="2.2" fill="#fff" />
      </g>

      {/* Cheeks, nose, smile */}
      <ellipse cx="70" cy="114" rx="9" ry="5.5" fill="#FF8FA3" opacity="0.45" />
      <ellipse cx="130" cy="114" rx="9" ry="5.5" fill="#FF8FA3" opacity="0.45" />
      <path d="M97 108 Q100 112 103 108" fill="none" stroke="#D98C66" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M86 120 Q100 136 114 120 Z" fill="#7A2E2E" />
      <path d="M93 127 Q100 132 107 127 Q100 124 93 127 Z" fill="#FF8A8A" />
      <path d="M87 120.5 Q100 123 113 120.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />

      {/* Waving arm: the sleeve stays inside the circle, the hand pops out of it */}
      <g clipPath="url(#av-clip)">
        <path
          className="av-wave"
          d="M150 210 L158 160"
          stroke="url(#av-shirt)"
          strokeWidth="16"
          strokeLinecap="round"
        />
      </g>
      <g className="av-wave">
        <g fill="#F7BF94" stroke="#E39A72" strokeWidth="1.2">
          <rect x="152" y="128" width="7" height="22" rx="3.5" transform="rotate(-14 155 139)" />
          <rect x="159" y="124" width="7" height="25" rx="3.5" transform="rotate(-4 162 136)" />
          <rect x="166" y="126" width="7" height="23" rx="3.5" transform="rotate(6 169 137)" />
          <rect x="172" y="132" width="6.5" height="19" rx="3.2" transform="rotate(16 175 141)" />
          <rect x="143" y="146" width="7" height="16" rx="3.5" transform="rotate(-52 146 154)" />
          <rect x="150" y="142" width="26" height="22" rx="10" />
        </g>
      </g>
    </svg>
  );
}
