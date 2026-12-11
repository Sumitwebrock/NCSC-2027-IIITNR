import { useId } from 'react';

/**
 * Cartoon 3D-style profile picture (original artwork): round glasses, big brown eyes,
 * pink collared shirt on a blue backdrop. "female" gets long hair and earrings,
 * everyone else gets the swept-up hair and short beard.
 */
export default function ProfileAvatar({ gender = 'Male', size = 96, className = '' }) {
  const female = String(gender).toLowerCase() === 'female';
  const rid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const u = (name) => `pa${rid}-${name}`;
  const url = (name) => `url(#${u(name)})`;

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={female ? 'Female avatar' : 'Male avatar'}
    >
      <defs>
        <radialGradient id={u('bg')} cx="50%" cy="55%" r="70%">
          <stop offset="0" stopColor="#A9DCF2" />
          <stop offset="0.55" stopColor="#5E9CC8" />
          <stop offset="1" stopColor="#2D5A88" />
        </radialGradient>
        <radialGradient id={u('skin')} cx="45%" cy="38%" r="70%">
          <stop offset="0" stopColor="#FFE4D0" />
          <stop offset="0.55" stopColor="#F5C3A2" />
          <stop offset="0.9" stopColor="#E3A07E" />
          <stop offset="1" stopColor="#CF8866" />
        </radialGradient>
        <radialGradient id={u('ear')} cx="45%" cy="45%" r="65%">
          <stop offset="0" stopColor="#F7B49C" />
          <stop offset="1" stopColor="#E07F68" />
        </radialGradient>
        <linearGradient id={u('neck')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D18A68" />
          <stop offset="1" stopColor="#EDB394" />
        </linearGradient>
        <radialGradient id={u('hair')} cx="45%" cy="20%" r="85%">
          <stop offset="0" stopColor="#6E4A38" />
          <stop offset="0.5" stopColor="#3E2820" />
          <stop offset="1" stopColor="#1F130E" />
        </radialGradient>
        <linearGradient id={u('beard')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A5540" />
          <stop offset="1" stopColor="#553626" />
        </linearGradient>
        <linearGradient id={u('shirt')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FAD6DC" />
          <stop offset="1" stopColor="#EDB3BE" />
        </linearGradient>
        <radialGradient id={u('iris')} cx="45%" cy="35%" r="70%">
          <stop offset="0" stopColor="#C2864F" />
          <stop offset="0.6" stopColor="#7A4522" />
          <stop offset="1" stopColor="#3A1C0A" />
        </radialGradient>
        <radialGradient id={u('jaw')} cx="50%" cy="100%" r="60%">
          <stop offset="0" stopColor="#B86F4E" stopOpacity="0.5" />
          <stop offset="1" stopColor="#B86F4E" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={u('blush')} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#F27A7A" stopOpacity="0.4" />
          <stop offset="1" stopColor="#F27A7A" stopOpacity="0" />
        </radialGradient>
        <filter id={u('soft')} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <clipPath id={u('circle')}>
          <circle cx="100" cy="100" r="100" />
        </clipPath>
        <clipPath id={u('face')}>
          <path d="M100 50 C133 50 147 76 147 104 C147 135 128 158 100 158 C72 158 53 135 53 104 C53 76 67 50 100 50 Z" />
        </clipPath>
      </defs>

      <g clipPath={url('circle')}>
        <rect width="200" height="200" fill={url('bg')} />

        {/* long hair behind the shoulders */}
        {female && <path d="M52 92 C38 132 36 176 46 204 L154 204 C164 176 162 132 148 92 Z" fill={url('hair')} />}

        {/* shirt with collar */}
        <path d="M14 204 C18 178 42 166 76 161 L100 180 L124 161 C158 166 182 178 186 204 Z" fill={url('shirt')} />
        <path d="M84 140 L84 167 Q100 177 116 167 L116 140 Z" fill={url('neck')} />
        <path d="M75 158 L100 181 L87 189 L68 167 Z" fill="#FCE3E7" stroke="#E2A3B0" strokeWidth="1.2" />
        <path d="M125 158 L100 181 L113 189 L132 167 Z" fill="#FCE3E7" stroke="#E2A3B0" strokeWidth="1.2" />
        <path d="M100 182 L100 204" stroke="#E2A3B0" strokeWidth="1.4" />
        <circle cx="100" cy="194" r="2.2" fill="#FFFFFF" stroke="#E2A3B0" strokeWidth="0.8" />

        {/* long hair strands in front of the shoulders */}
        {female && (
          <>
            <path d="M56 108 C46 138 50 172 62 204 L80 204 C70 174 68 142 72 116 Z" fill={url('hair')} />
            <path d="M144 108 C154 138 150 172 138 204 L120 204 C130 174 132 142 128 116 Z" fill={url('hair')} />
          </>
        )}
      </g>

      <g transform="translate(100 118) scale(1.1) translate(-100 -118)">
        {/* ears */}
        <ellipse cx="54" cy="110" rx="9" ry="13" fill={url('ear')} />
        <ellipse cx="146" cy="110" rx="9" ry="13" fill={url('ear')} />
        {female && (
          <>
            <circle cx="53" cy="125" r="3" fill="#F5C542" />
            <circle cx="147" cy="125" r="3" fill="#F5C542" />
          </>
        )}

        {/* face */}
        <path
          d="M100 50 C133 50 147 76 147 104 C147 135 128 158 100 158 C72 158 53 135 53 104 C53 76 67 50 100 50 Z"
          fill={url('skin')}
        />
        <g clipPath={url('face')}>
          <ellipse cx="100" cy="166" rx="56" ry="30" fill={url('jaw')} />
          <ellipse cx="88" cy="74" rx="22" ry="10" fill="#FFFFFF" opacity="0.25" filter={url('soft')} />
        </g>
        <ellipse cx="72" cy="124" rx="11" ry="7" fill={url('blush')} />
        <ellipse cx="128" cy="124" rx="11" ry="7" fill={url('blush')} />

        {/* beard and moustache */}
        {!female && (
          <g>
            <path
              d="M56 112 C59 138 72 161 100 163 C128 161 141 138 144 112 C141 126 135 136 128 140 C120 135 110 133 100 133 C90 133 80 135 72 140 C65 136 59 126 56 112 Z"
              fill={url('beard')}
            />
            <path
              d="M70 140 l2 4 M80 148 l1 4 M92 152 l0 4 M108 152 l0 4 M120 148 l-1 4 M130 140 l-2 4"
              stroke="#2E1C14"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.5"
            />
          </g>
        )}

        {/* hair on top */}
        {female ? (
          <path
            d="M54 108 C46 66 70 34 104 34 C136 34 156 62 146 108 C143 88 134 74 120 66 C106 78 82 86 62 90 C58 96 56 102 54 108 Z"
            fill={url('hair')}
          />
        ) : (
          <g>
            <path
              d="M55 104 C49 76 56 50 77 38 C97 25 130 26 146 44 C156 57 154 82 146 104 C144 92 140 83 134 78 C124 70 104 68 88 71 C74 74 64 82 60 94 Z"
              fill={url('hair')}
            />
            <path
              d="M64 72 C68 48 92 34 118 36 C136 38 147 50 147 62 C138 53 122 49 108 53 C94 57 82 63 74 73 Z"
              fill="#6B4735"
              opacity="0.75"
            />
            <path d="M56 100 L59 122 L64 122 L62 98 Z" fill={url('hair')} />
            <path d="M144 100 L141 122 L136 122 L138 98 Z" fill={url('hair')} />
          </g>
        )}
        <path
          d={female ? 'M74 56 C88 42 112 40 128 48' : 'M76 46 C92 32 120 30 138 42'}
          stroke="#9A6E55"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* eyebrows */}
        <path
          d="M69 92 C75 84 89 83 96 88 L95 92.5 C88 89.5 78 90 70.5 96 Z"
          fill="#2A1A13"
          transform={female ? 'translate(0 -6) scale(1 0.8) translate(0 22)' : 'translate(0 -7)'}
        />
        <path
          d="M131 92 C125 84 111 83 104 88 L105 92.5 C112 89.5 122 90 129.5 96 Z"
          fill="#2A1A13"
          transform={female ? 'translate(0 -6) scale(1 0.8) translate(0 22)' : 'translate(0 -7)'}
        />

        {/* eyes */}
        {[82, 118].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy="105" rx="10.5" ry="8.5" fill="#FFFFFF" />
            <circle cx={cx} cy="106" r="7" fill={url('iris')} />
            <circle cx={cx} cy="106" r="3.2" fill="#140A04" />
            <circle cx={cx + 2.6} cy="103.2" r="2.2" fill="#FFFFFF" />
            <path
              d={`M${cx - 11} 103 C${cx - 6} 95 ${cx + 6} 95 ${cx + 11} 103`}
              stroke="#2A160C"
              strokeWidth={female ? 2.6 : 1.8}
              fill="none"
              strokeLinecap="round"
            />
            {female && (
              <path
                d={cx < 100 ? `M${cx - 11} 103 l-3 -3` : `M${cx + 11} 103 l3 -3`}
                stroke="#2A160C"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </g>
        ))}

        {/* nose */}
        <path d="M100 103 C96 115 91 122 93 128 Q100 134 107 128 C109 122 104 115 100 103 Z" fill="#E9A584" />
        <ellipse cx="100" cy="126" rx="6" ry="4.5" fill="#F0A090" opacity="0.6" />
        <ellipse cx="98.5" cy="123" rx="2.2" ry="1.8" fill="#FFFFFF" opacity="0.5" />

        {/* smile */}
        {!female && (
          <path
            d="M81 137 C87 130 97 131 100 133.5 C103 131 113 130 119 137 C112 135 105 136 100 137 C95 136 88 135 81 137 Z"
            fill="#4A2F22"
          />
        )}
        <path d="M84 139 Q100 135 116 139 Q112 153 100 154 Q88 153 84 139 Z" fill="#5A1E1E" />
        <path d="M86.5 139.5 Q100 136 113.5 139.5 L112.5 143.5 Q100 145.5 87.5 143.5 Z" fill="#FFFFFF" />
        <path
          d="M88 152 Q100 158 112 152"
          stroke={female ? '#E0707A' : '#D98C80'}
          strokeWidth={female ? 3 : 2.2}
          fill="none"
          strokeLinecap="round"
        />
        {female && (
          <path
            d="M83 139 Q92 134.5 100 136 Q108 134.5 117 139"
            stroke="#E0707A"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
          />
        )}

        {/* round glasses */}
        <g fill="none" stroke="#141414">
          <circle cx="82" cy="105" r="15.5" strokeWidth="4.2" fill="#FFFFFF" fillOpacity="0.07" />
          <circle cx="118" cy="105" r="15.5" strokeWidth="4.2" fill="#FFFFFF" fillOpacity="0.07" />
          <path d="M97.5 103 Q100 99.5 102.5 103" strokeWidth="3.6" />
          <path d="M66.5 102 L55 99" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M133.5 102 L145 99" strokeWidth="3.4" strokeLinecap="round" />
        </g>
        <path
          d="M72 96 Q76 92 81 91.5"
          stroke="#FFFFFF"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          opacity="0.6"
        />
        <path
          d="M108 96 Q112 92 117 91.5"
          stroke="#FFFFFF"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          opacity="0.6"
        />
      </g>
    </svg>
  );
}
