/**
 * The four hosts, drawn as simple ink-outline SVGs (placeholder art, drawn by people later — never "AI").
 * Pip: small round green robot with an antenna (Sprouts look). Logic: calm cat. Data Duck. Byte Bunny.
 */
import type { CharacterId } from '../contracts';
import './ui.css';

export type Mood = 'happy' | 'think' | 'oops' | 'sleepy' | 'cheer';

/** Outline ink: follows the theme (`--color-ink` is light in the Labs dark lab), so silhouettes stay visible on dark paper. */
const INK = 'var(--color-ink, #18181B)';
/** Face ink: eyes, mouths and details drawn on top of light fills stay dark in every theme. */
const FACE = '#18181B';

export const CHARACTER_NAMES: Record<CharacterId, string> = {
  pip: 'Pip the robot',
  logic: 'Logic the cat',
  duck: 'Data Duck',
  bunny: 'Byte Bunny',
};

function Eyes({ x1, x2, y, mood, r = 7.5 }: { x1: number; x2: number; y: number; mood: Mood; r?: number }) {
  if (mood === 'sleepy') {
    return (
      <g className="pip-eyes" stroke={FACE} strokeWidth={3} fill="none" strokeLinecap="round">
        <path d={`M${x1 - 6} ${y} Q${x1} ${y + 5} ${x1 + 6} ${y}`} />
        <path d={`M${x2 - 6} ${y} Q${x2} ${y + 5} ${x2 + 6} ${y}`} />
      </g>
    );
  }
  if (mood === 'cheer') {
    return (
      <g className="pip-eyes" stroke={FACE} strokeWidth={3} fill="none" strokeLinecap="round">
        <path d={`M${x1 - 6} ${y + 2} Q${x1} ${y - 6} ${x1 + 6} ${y + 2}`} />
        <path d={`M${x2 - 6} ${y + 2} Q${x2} ${y - 6} ${x2 + 6} ${y + 2}`} />
      </g>
    );
  }
  const dx = mood === 'think' ? 2 : 0;
  const dy = mood === 'think' ? -3 : mood === 'oops' ? 1 : 0;
  return (
    <g className="pip-eyes">
      {[x1, x2].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill="#fff" stroke={FACE} strokeWidth={3} />
          <circle cx={x + dx} cy={y + dy} r={r * 0.5} fill={FACE} />
          {mood === 'happy' && <circle cx={x + 1.5} cy={y - 1.6} r={1.3} fill="#fff" />}
        </g>
      ))}
    </g>
  );
}

function Mouth(props: { x: number; y: number; mood: Mood }) {
  return <g className="pip-mouth"><MouthShape {...props} /></g>;
}

function MouthShape({ x, y, mood }: { x: number; y: number; mood: Mood }) {
  if (mood === 'oops') return <ellipse cx={x} cy={y + 2} rx={4} ry={3.4} fill={FACE} />;
  if (mood === 'think') return <path d={`M${x - 7} ${y + 2} Q${x} ${y} ${x + 7} ${y + 3}`} stroke={FACE} strokeWidth={3} fill="none" strokeLinecap="round" />;
  if (mood === 'sleepy') return <path d={`M${x - 5} ${y + 1} Q${x} ${y + 4} ${x + 5} ${y + 1}`} stroke={FACE} strokeWidth={3} fill="none" strokeLinecap="round" />;
  if (mood === 'cheer') return <path d={`M${x - 9} ${y - 1} Q${x} ${y + 11} ${x + 9} ${y - 1} Z`} fill={FACE} stroke={FACE} strokeWidth={2} strokeLinejoin="round" />;
  return <path d={`M${x - 8} ${y} Q${x} ${y + 7} ${x + 8} ${y}`} stroke={FACE} strokeWidth={3} fill="none" strokeLinecap="round" />;
}

/** Pip "grows up" with the child (CURRICULUM §1, §7): Sprouts round robot, Builders + tools and a backpack, Labs + tool belt. */
export type PipLook = 'sprouts' | 'builders' | 'labs';

function Pip({ mood, look = 'sprouts' }: { mood: Mood; look?: PipLook }) {
  const armUp = mood === 'cheer';
  const grown = look !== 'sprouts';
  const labs = look === 'labs';
  return (
    <>
      <ellipse cx="60" cy="134" rx="34" ry="4" fill="rgba(24,24,27,.12)" />
      {grown && !labs && (
        /* the new backpack, peeking out behind the body */
        <g data-look-part="backpack">
          <rect x="24" y="70" width="72" height="44" rx="16" fill="#60A5FA" stroke={INK} strokeWidth="3" />
          <rect x="22" y="88" width="10" height="16" rx="4" fill="#93C5FD" stroke={INK} strokeWidth="2.2" />
        </g>
      )}
      <line x1="60" y1="20" x2="60" y2="8" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="7" r="5.5" fill="#F59E0B" stroke={INK} strokeWidth="2.5" />
      <path d="M37 44 L26 40 M37 49 L25 50 M83 44 L94 40 M83 49 L95 50" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="25" cy="40" r="2.4" fill="#0D9488" />
      <circle cx="24" cy="50" r="2.4" fill="#0D9488" />
      <circle cx="95" cy="40" r="2.4" fill="#0D9488" />
      <circle cx="96" cy="50" r="2.4" fill="#0D9488" />
      <circle cx="60" cy="42" r="23" fill="#fff" stroke={INK} strokeWidth="3" />
      <circle cx="44" cy="50" r="3.5" fill="#FBCFE8" opacity=".9" />
      <circle cx="76" cy="50" r="3.5" fill="#FBCFE8" opacity=".9" />
      <Eyes x1={51} x2={69} y={40} mood={mood} />
      <Mouth x={60} y={51} mood={mood} />
      <rect x="54" y="63" width="12" height="6" rx="2" fill="#E4E4E7" stroke={INK} strokeWidth="2.5" />
      {armUp ? (
        <>
          <path d="M35 80 Q22 72 20 60" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M85 80 Q98 72 100 60" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M35 82 Q24 86 24 98" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M85 82 Q96 86 96 98" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
        </>
      )}
      {/* round green body: the Sprouts look. Labs: a taller teal "lab engineer" body. */}
      {labs ? (
        <rect x="34" y="64" width="52" height="52" rx="14" fill="#5EEAD4" stroke={INK} strokeWidth="3" />
      ) : (
        <rect x="32" y="67" width="56" height="48" rx="22" fill="#86EFAC" stroke={INK} strokeWidth="3" />
      )}
      <rect x="44" y="78" width="32" height="20" rx="8" fill="#fff" stroke={FACE} strokeWidth="2.5" />
      <circle cx="52" cy="88" r="3.6" fill="#22C55E" stroke={FACE} strokeWidth="1.6" />
      <path d="M60 84 L67 88 L60 92 Z" fill="#2563EB" stroke={FACE} strokeWidth="1.4" strokeLinejoin="round" />
      {grown && (
        <g data-look-part="tools">
          {/* backpack straps (Builders) */}
          {!labs && <path d="M41 70 L41 110 M79 70 L79 110" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />}
          {/* a small wrench in Pip's hand */}
          <g transform={armUp ? 'translate(100 54) rotate(-20)' : 'translate(96 100) rotate(25)'}>
            <rect x="-2.5" y="0" width="5" height="16" rx="2" fill="#A1A1AA" stroke={INK} strokeWidth="1.8" />
            <path d="M-6 -2 A6 6 0 1 1 6 -2 L3 -2 L3 -6 L-3 -6 L-3 -2 Z" fill="#A1A1AA" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          </g>
        </g>
      )}
      {labs && (
        /* safety goggles pushed up on the head */
        <g data-look-part="goggles">
          <path d="M38 30 Q60 22 82 30" stroke="#0F766E" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="50" cy="27" r="6" fill="#CCFBF1" stroke={FACE} strokeWidth="2.4" />
          <circle cx="70" cy="27" r="6" fill="#CCFBF1" stroke={FACE} strokeWidth="2.4" />
        </g>
      )}
      {labs && (
        <g data-look-part="toolbelt">
          <rect x="31" y="100" width="58" height="8" rx="3" fill="#F59E0B" stroke={FACE} strokeWidth="2.2" />
          <rect x="40" y="104" width="6" height="9" rx="1.5" fill="#E4E4E7" stroke={FACE} strokeWidth="1.6" />
          <rect x="74" y="104" width="6" height="9" rx="1.5" fill="#E4E4E7" stroke={FACE} strokeWidth="1.6" />
        </g>
      )}
      <circle cx="46" cy="121" r="9.5" fill="#3F3F46" stroke={INK} strokeWidth="3" />
      <circle cx="46" cy="121" r="3.2" fill="#fff" />
      <circle cx="74" cy="121" r="9.5" fill="#3F3F46" stroke={INK} strokeWidth="3" />
      <circle cx="74" cy="121" r="3.2" fill="#fff" />
    </>
  );
}

function Logic({ mood }: { mood: Mood }) {
  return (
    <>
      <ellipse cx="60" cy="134" rx="34" ry="4" fill="rgba(24,24,27,.12)" />
      {/* tail */}
      <path d="M86 118 Q110 112 104 88 Q101 78 94 82" stroke={INK} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M86 118 Q110 112 104 88 Q101 78 94 82" stroke="#D6D3D1" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* body */}
      <path d="M36 128 Q30 86 60 78 Q90 86 84 128 Z" fill="#E7E5E4" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 128 Q52 104 60 100 Q68 104 70 128" fill="#fff" stroke={FACE} strokeWidth="2.2" />
      {/* collar with an amber IF diamond */}
      <path d="M42 80 Q60 90 78 80" stroke="#B45309" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M60 84 L66 90 L60 96 L54 90 Z" fill="#F59E0B" stroke={FACE} strokeWidth="2" strokeLinejoin="round" />
      {/* ears */}
      <path d="M33 34 L36 8 L54 24 Z" fill="#E7E5E4" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M87 34 L84 8 L66 24 Z" fill="#E7E5E4" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M38 27 L39 15 L48 23 Z" fill="#FBCFE8" />
      <path d="M82 27 L81 15 L72 23 Z" fill="#FBCFE8" />
      {/* head */}
      <ellipse cx="60" cy="46" rx="30" ry="27" fill="#E7E5E4" stroke={INK} strokeWidth="3" />
      <Eyes x1={49} x2={71} y={42} mood={mood} r={7} />
      <path d="M57 53 L63 53 L60 57 Z" fill="#F43F5E" stroke={FACE} strokeWidth="1.6" strokeLinejoin="round" />
      <g transform="translate(0 6)"><Mouth x={60} y={54} mood={mood === 'happy' ? 'think' : mood} /></g>
      <path d="M40 52 L22 49 M40 57 L23 60 M80 52 L98 49 M80 57 L97 60" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

function Duck({ mood }: { mood: Mood }) {
  return (
    <>
      <ellipse cx="60" cy="134" rx="34" ry="4" fill="rgba(24,24,27,.12)" />
      <path d="M48 126 L44 132 M52 126 L50 133 M70 126 L70 133 M74 126 L78 132" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
      {/* body */}
      <ellipse cx="62" cy="100" rx="38" ry="28" fill="#FDE68A" stroke={INK} strokeWidth="3" />
      <path d="M48 96 Q62 118 84 98" stroke={FACE} strokeWidth="2.6" fill="#FCD34D" strokeLinejoin="round" />
      <path d="M96 92 L108 84 L104 100 Z" fill="#FDE68A" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {/* head */}
      <circle cx="56" cy="46" r="26" fill="#FDE68A" stroke={INK} strokeWidth="3" />
      <path d="M54 20 Q56 10 62 14 Q58 16 60 22" stroke={INK} strokeWidth="2.6" fill="#FDE68A" strokeLinecap="round" />
      <Eyes x1={46} x2={66} y={42} mood={mood} r={6.5} />
      <path className="pip-mouth" d={mood === 'oops' ? 'M44 56 Q56 50 68 56 Q60 66 52 66 Q44 63 44 56 Z' : 'M42 55 Q56 49 70 55 Q62 63 52 63 Q44 61 42 55 Z'} fill="#FB923C" stroke={FACE} strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx="38" cy="52" r="3.4" fill="#FBCFE8" />
      <circle cx="74" cy="52" r="3.4" fill="#FBCFE8" />
    </>
  );
}

function Bunny({ mood }: { mood: Mood }) {
  return (
    <>
      <ellipse cx="60" cy="134" rx="34" ry="4" fill="rgba(24,24,27,.12)" />
      {/* ears */}
      <ellipse cx="46" cy="22" rx="9" ry="24" fill="#fff" stroke={INK} strokeWidth="3" transform="rotate(-10 46 22)" />
      <ellipse cx="46" cy="24" rx="4" ry="16" fill="#FBCFE8" transform="rotate(-10 46 24)" />
      <ellipse cx="74" cy="22" rx="9" ry="24" fill="#fff" stroke={INK} strokeWidth="3" transform="rotate(12 74 22)" />
      <ellipse cx="74" cy="24" rx="4" ry="16" fill="#FBCFE8" transform="rotate(12 74 24)" />
      {/* body */}
      <path d="M34 128 Q28 86 60 80 Q92 86 86 128 Z" fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="88" cy="118" r="9" fill="#fff" stroke={INK} strokeWidth="3" />
      <ellipse cx="60" cy="110" rx="14" ry="12" fill="#FFF1F3" />
      <path d="M44 128 Q46 120 52 122 M76 128 Q74 120 68 122" stroke={FACE} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {/* head */}
      <ellipse cx="60" cy="56" rx="27" ry="25" fill="#fff" stroke={INK} strokeWidth="3" />
      <Eyes x1={50} x2={70} y={52} mood={mood} r={6.5} />
      <ellipse cx="60" cy="62" rx="4" ry="3" fill="#F43F5E" stroke={FACE} strokeWidth="1.6" />
      <g transform="translate(0 6)"><Mouth x={60} y={62} mood={mood} /></g>
      <circle cx="42" cy="64" r="3.6" fill="#FBCFE8" />
      <circle cx="78" cy="64" r="3.6" fill="#FBCFE8" />
    </>
  );
}

export function Character({
  id,
  size = 120,
  mood = 'happy',
  float = false,
  look = 'sprouts',
  className = '',
  talk = false,
  still = false,
}: {
  /** This character's mouth moves while the app is reading aloud (put it on the host next to the spoken bubble). */
  talk?: boolean;
  /** No idle blinking/breathing (e.g. tiny icons). Reduced motion stops all of it anyway. */
  still?: boolean;
  id: CharacterId;
  /** Pip only: which division look to draw. Other characters ignore it. */
  look?: PipLook;
  size?: number;
  mood?: Mood;
  /** Gentle bob. Pass false when reduced motion is on. */
  float?: boolean;
  className?: string;
}) {
  const body = id === 'logic' ? <Logic mood={mood} /> : id === 'duck' ? <Duck mood={mood} /> : id === 'bunny' ? <Bunny mood={mood} /> : <Pip mood={mood} look={look} />;
  return (
    <svg
      viewBox="0 0 120 140"
      width={size}
      height={(size * 140) / 120}
      role="img"
      aria-label={
        id === 'pip' && look === 'labs'
          ? 'Pip the robot, a lab engineer with a tool belt'
          : id === 'pip' && look === 'builders'
            ? 'Pip the robot, with a backpack and tools'
            : (CHARACTER_NAMES[id] ?? 'Pip the robot')
      }
      className={`shrink-0 ${still ? '' : 'pip-char'} ${talk ? 'pip-talker' : ''} ${mood === 'cheer' ? 'pip-cheer' : ''} ${float ? 'pip-float' : ''} ${className}`}
    >
      <g className="pip-hopper">
        <g className="pip-body">{body}</g>
      </g>
    </svg>
  );
}

/** Pip's face only, for the brand mark. */
export function PipFace({ size = 40 }: { size?: number }) {
  return (
    <svg viewBox="22 4 76 66" width={size} height={(size * 66) / 76} aria-hidden="true">
      <line x1="60" y1="19" x2="60" y2="10" stroke={INK} strokeWidth="3" />
      <circle cx="60" cy="8" r="4.5" fill="#F59E0B" stroke={INK} strokeWidth="2.5" />
      <circle cx="60" cy="42" r="23" fill="#fff" stroke={INK} strokeWidth="3.5" />
      <circle cx="51" cy="40" r="4.5" fill={FACE} />
      <circle cx="69" cy="40" r="4.5" fill={FACE} />
      <path d="M52 51 Q60 57 68 51" stroke={FACE} strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default Character;
