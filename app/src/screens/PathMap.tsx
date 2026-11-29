import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { AppState, DivisionId, PracticePocket, Section, Week, WeekStatus } from '../contracts';
import { useAppStore } from '../data/store';
import { pathEngine } from '../data/pathEngine';
import { content } from '../content';
import { useNav } from '../nav';
import { TopBar } from '../ui/TopBar';
import { Character } from '../ui/Characters';
import { Bubble } from '../ui/Bubble';
import { Button } from '../ui/Button';
import { Picture, pictureEmoji } from '../ui/Picture';
import { useActiveProfile, useAutoSpeak, useDivision, useGraduated, useLabsStreak, usePipLook, usePracticePockets, useReducedMotion, useWindDown } from '../ui/hooks';
import { divisionCurrentWeekId, divisionWeekStatus } from '../data/division';
import { collectionFor, labLog, partFor, workshopParts } from '../data/collections';
import { STREAK_COPY } from '../data/streak';
import { COLLECTION } from '../ui/TopBar';
import { MachinePart, PartGlyph } from '../ui/Parts';
import { POCKET_ASK } from './PracticePocket';
import { setVoiceChoice, speak } from '../ui/speech';
import { RECORDED_VOICES, VOICE_SAMPLE, type RecordedVoice } from '../ui/voiceLines';
import { play } from '../ui/sound';
import { useIdle } from '../ui/motion';
import { allWeeksOpen } from '../devFlags';

// CSS variables so the Labs dark theme and division colours restyle the map (index.css).
const INK = 'var(--color-ink)';
const INK_SOFT = 'var(--color-ink-soft)';
const FOG_FILL = 'var(--pip-fog-fill)';
const FOG_INK = 'var(--pip-fog-ink)';
const ACCENT = 'var(--pip-accent)';
const ROW_H = 172;
const HEADER_H = 96;
const STOP_R = 42;

const VOICE_NAME: Record<RecordedVoice, string> = { heart: 'Warm', bella: 'Lively' };

const COPY = {
  tap: 'Tap the glowing stop!',
  fog: 'Not reached yet. Keep going, one stop at a time!',
  unbuilt: 'Pip is still building this stop. It will be ready soon.',
  pacing: "That's today's new lesson. See you tomorrow! You can replay any lesson.",
  welcome: {
    sprouts: 'Welcome back! Your garden is just as you left it.',
    builders: 'Welcome back! Your workshop is just as you left it.',
    labs: 'Welcome back! Your Lab Log is just as you left it.',
  } as Record<DivisionId, string>,
  almost: 'Almost time to rest.',
  allDone: 'You finished every stop Pip has built so far! You can replay any lesson.',
  pickOpen: 'Tap a stop to play!',
};

interface Placed {
  week: Week;
  x: number;
  y: number;
  status: WeekStatus;
}

const POCKET_R = 32;
const POCKET_BAND = 132;

interface PlacedPocket {
  pocket: PracticePocket;
  x: number;
  y: number;
  ax: number;
  ay: number;
}

interface Layout {
  W: number;
  H: number;
  stops: Placed[];
  pockets: PlacedPocket[];
  headers: { section: Section; y: number }[];
  fogStart: number;
}

function cloud(cx: number, cy: number, s: number, fill = 'var(--pip-cloud)', key?: string | number) {
  return (
    <g key={key} aria-hidden="true" opacity={0.94}>
      <ellipse cx={cx - 30 * s} cy={cy + 6 * s} rx={34 * s} ry={22 * s} fill={fill} />
      <ellipse cx={cx + 30 * s} cy={cy + 8 * s} rx={36 * s} ry={22 * s} fill={fill} />
      <ellipse cx={cx} cy={cy - 8 * s} rx={40 * s} ry={30 * s} fill={fill} />
      <path
        d={`M${cx - 62 * s} ${cy + 14 * s} Q${cx - 66 * s} ${cy - 10 * s} ${cx - 34 * s} ${cy - 14 * s} Q${cx - 22 * s} ${cy - 42 * s} ${cx + 6 * s} ${cy - 36 * s} Q${cx + 34 * s} ${cy - 30 * s} ${cx + 36 * s} ${cy - 10 * s} Q${cx + 70 * s} ${cy - 8 * s} ${cx + 64 * s} ${cy + 16 * s}`}
        fill="none"
        stroke={FOG_INK}
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray="5 7"
      />
    </g>
  );
}

function shortTitle(t: string, n = 16) {
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
}

/** Home: a winding path of weekly stops for the child's division. Fog ahead, never a padlock or price. */
export default function PathMap() {
  const p = useActiveProfile();
  const results = useAppStore((s: AppState) => s.results);
  const garden = useAppStore((s: AppState) => s.garden);
  const wordBook = useAppStore((s: AppState) => s.wordBook);
  const savedWork = useAppStore((s: AppState) => s.savedWork);
  const updateSettings = useAppStore((s: AppState) => s.updateSettings);
  const moveToDivision = useAppStore((s: AppState) => s.moveToDivision);
  /** ?unlock=all: every week open, and the division strip jumps straight to that division (testing and demos). */
  const demo = allWeeksOpen();
  const divisionId = useDivision();
  const streak = useLabsStreak();
  const sproutsDone = useGraduated('sprouts');
  const buildersDone = useGraduated('builders');
  const go = useNav((s) => s.go);
  const reset = useNav((s) => s.reset);
  const reduced = useReducedMotion();
  const wind = useWindDown();
  const look = usePipLook();
  const allPockets = usePracticePockets();
  const pockets = useMemo(() => allPockets.filter((x) => !x.done), [allPockets]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef<SVGGElement>(null);
  const [cols, setCols] = useState(4);
  const [note, setNote] = useState<string | null>(null);
  /** Pre-readers who sit still get a "tap here" hand on the glowing stop (Sprouts and Builders). */
  const idle = useIdle(divisionId === 'labs' ? Infinity : 7000);

  useEffect(() => {
    if (!p) reset({ name: 'who' });
  }, [p, reset]);
  useEffect(() => {
    if (wind.timeUp) reset({ name: 'rest' });
  }, [wind.timeUp, reset]);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setCols(e && e.contentRect.width < 560 ? 3 : 4));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const all = content.allWeeks;
  const curId = useMemo(() => (p ? divisionCurrentWeekId(p, divisionId, results, all) : null), [p, divisionId, results, all]);
  const curWeek = curId ? content.getWeek(curId) : undefined;
  const division = content.divisions.find((d) => d.id === divisionId) ?? content.divisions[0];
  /** The other divisions, shown calmly in a "Coming up" / "Been there" strip under the path. */
  const otherDivisions = useMemo(() => content.divisions.filter((d) => d.id !== division?.id), [division]);
  const laterDivisions = useMemo(() => {
    const i = content.divisions.findIndex((d) => d.id === division?.id);
    return content.divisions.slice(i + 1);
  }, [division]);

  const layout: Layout | null = useMemo(() => {
    if (!p || !division) return null;
    const W = cols === 4 ? 720 : 540;
    const xs = Array.from({ length: cols }, (_, i) => 90 + (i * (W - 180)) / (cols - 1));
    const stops: Placed[] = [];
    const placedPockets: PlacedPocket[] = [];
    const headers: Layout['headers'] = [];
    let y = 20;
    let row = 0;
    for (const section of division.sections) {
      headers.push({ section, y });
      y += HEADER_H;
      section.weeks.forEach((week, k) => {
        const inRow = k % cols;
        if (k > 0 && inRow === 0) row += 1;
        const rowInSection = Math.floor(k / cols);
        const col = row % 2 === 0 ? inRow : cols - 1 - inRow;
        stops.push({ week, x: xs[col] ?? 90, y: y + rowInSection * ROW_H + 52, status: divisionWeekStatus(week, p, results, all) });
      });
      y += Math.ceil(section.weeks.length / cols) * ROW_H;
      row += 1;
      // Practice pockets (CURRICULUM §5): small optional side stops in a band just under the section's checkpoint.
      const here = pockets.filter((pk) => section.weeks.some((w) => w.id === pk.anchorWeekId));
      if (here.length) {
        for (const [i, pk] of here.entries()) {
          const a = stops.find((st) => st.week.id === pk.anchorWeekId);
          if (!a) continue;
          // Step inwards, away from the side where the path curves down to the next row.
          const dir = a.x > W / 2 ? -1 : 1;
          const x = Math.min(W - 60, Math.max(60, a.x + dir * (40 + i * (POCKET_R * 2 + 50))));
          placedPockets.push({ pocket: pk, x, y: y + 34, ax: a.x, ay: a.y + STOP_R + 54 });
        }
        y += POCKET_BAND;
      }
    }
    const fogStart = y;
    const H = y + (laterDivisions.length ? 70 : 30);
    return { W, H, stops, pockets: placedPockets, headers, fogStart };
  }, [p, division, cols, results, all, laterDivisions.length, pockets]);

  useEffect(() => {
    const t = window.setTimeout(() => currentRef.current?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }), 120);
    return () => window.clearTimeout(t);
  }, [curId, cols, reduced]);

  const now = Date.now();
  const canNew = p ? pathEngine.canStartNewLesson(p, results, now) : true;
  const lastPlay = results.reduce((m, r) => Math.max(m, r.finishedAt), 0);
  const isWelcomeBack = lastPlay > 0 && now - lastPlay > 3 * 24 * 3600_000;

  // When every stop from the start on is unbuilt or done, offer the first open (earlier) stop instead.
  const openWeek = curWeek ?? layout?.stops.find((s) => s.status === 'open')?.week;
  let hello = COPY.tap;
  if (wind.almost) hello = COPY.almost;
  else if (!curId) hello = results.length ? COPY.allDone : openWeek ? COPY.pickOpen : COPY.unbuilt;
  else if (!canNew) hello = COPY.pacing;
  else if (isWelcomeBack) hello = COPY.welcome[divisionId];
  const shown = note ?? hello;
  useAutoSpeak(hello, [curId]);

  if (!p || !layout || !division) return null;

  const openStop = (s: Placed) => {
    if (s.status === 'fog') {
      play('fog');
      setNote(COPY.fog);
      speak(COPY.fog);
      return;
    }
    if (s.status === 'unbuilt') {
      play('fog');
      setNote(COPY.unbuilt);
      speak(COPY.unbuilt);
      return;
    }
    go({ name: 'week', weekId: s.week.id });
  };
  const onKey = (e: KeyboardEvent, s: Placed) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openStop(s);
    }
  };

  // path line through every stop
  const pts = layout.stops;
  let d = pts.length ? `M${pts[0]!.x} ${pts[0]!.y}` : '';
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    if (Math.abs(a.y - b.y) > 1) {
      const cx = a.x + (a.x > layout.W / 2 ? 80 : -80);
      d += ` C${cx} ${a.y} ${cx} ${b.y} ${b.x} ${b.y}`;
    } else d += ` L${b.x} ${b.y}`;
  }
  const last = pts[pts.length - 1];
  if (last && laterDivisions.length) d += ` Q${last.x} ${layout.fogStart + 20} ${layout.W / 2} ${layout.fogStart + 56}`;

  const stopEl = (s: Placed, idx: number) => {
    const { x, y, status, week } = s;
    const fog = status === 'fog' || status === 'unbuilt';
    const isGate = week.kind === 'checkpoint';
    const isGrad = week.kind === 'graduation';
    const fill = status === 'done' ? ACCENT : fog ? FOG_FILL : 'var(--color-sheet)';
    const stroke = fog ? FOG_INK : INK;
    const label = isGate ? 'Checkpoint' : `Week ${week.number}`;
    const plant = pathEngine.plantFor(week.lessons[0]?.id ?? week.id);
    const aria =
      `${label}: ${week.title}. ` +
      (status === 'done' ? 'Done. Tap to play again.' : status === 'current' ? 'Next stop.' : status === 'open' ? 'Open.' : status === 'unbuilt' ? 'Pip is still building it.' : 'Not reached yet.');
    const doneSprouts = status === 'done' && week.division === 'sprouts';
    const inner =
      status === 'done'
        ? week.division === 'sprouts'
          ? pictureEmoji(plant)
          : week.division === 'labs'
            ? '✓'
            : ''
        : isGate
          ? ''
          : isGrad
            ? '⭐'
            : String(week.number);
    return (
      <g
        key={week.id}
        ref={status === 'current' ? currentRef : undefined}
        role="button"
        tabIndex={0}
        aria-label={aria}
        onClick={() => openStop(s)}
        onKeyDown={(e) => onKey(e, s)}
        className={`cursor-pointer outline-none focus-visible:[&_.ring]:stroke-blue ${reduced ? '' : 'pip-stop-in'}`}
        style={reduced ? undefined : { animationDelay: `${Math.min(idx, 24) * 28}ms` }}
        data-stop={week.id}
      >
        {/* generous invisible hit area */}
        <circle cx={x} cy={y + 14} r={66} fill="transparent" />
        {status === 'current' && (
          <circle className={reduced ? '' : 'pip-glow'} cx={x} cy={y} r={STOP_R + 16} fill="none" stroke="var(--color-amber)" strokeWidth={12} opacity={reduced ? 0.8 : undefined} />
        )}
        {isGate ? (
          <g>
            <rect className="ring" x={x - STOP_R - 2} y={y - STOP_R - 2} width={(STOP_R + 2) * 2} height={(STOP_R + 2) * 2} rx={20} fill={fill} stroke={stroke} strokeWidth={3} strokeDasharray={fog ? '6 6' : undefined} />
            {status === 'done' ? (
              week.division === 'builders' ? (
                <PartGlyph part={partFor(week.lessons[0]?.id ?? week.id)} x={x} y={y} size={56} />
              ) : (
                <text x={x} y={y + 12} textAnchor="middle" fontSize={34} fill={doneSprouts ? INK : 'var(--pip-done-ink)'} fontWeight={700}>{inner}</text>
              )
            ) : (
              <path d={`M${x - 20} ${y + 22} V${y - 4} A20 20 0 0 1 ${x + 20} ${y - 4} V${y + 22} M${x - 28} ${y - 12} H${x + 28}`} fill="none" stroke={fog ? FOG_INK : 'var(--color-amber-t)'} strokeWidth={5} strokeLinecap="round" />
            )}
          </g>
        ) : (
          <>
            <circle className="ring" cx={x} cy={y} r={STOP_R} fill={fill} stroke={stroke} strokeWidth={3} strokeDasharray={fog ? '6 6' : undefined} />
            {status === 'done' && week.division === 'builders' ? (
              <PartGlyph part={partFor(week.lessons[0]?.id ?? week.id)} x={x} y={y} size={58} />
            ) : (
              <text
                x={x}
                y={y + (status === 'done' ? 12 : 11)}
                textAnchor="middle"
                fontSize={status === 'done' ? 36 : 30}
                fontFamily="var(--font-display)"
                fontWeight={600}
                fill={fog ? FOG_INK : status === 'done' && !doneSprouts ? 'var(--pip-done-ink)' : INK}
              >
                {inner}
              </text>
            )}
          </>
        )}
        <text x={x} y={y + STOP_R + 26} textAnchor="middle" fontSize={16} fontFamily="var(--font-body)" fontWeight={800} fill={fog ? FOG_INK : INK}>
          {label}
        </text>
        <text x={x} y={y + STOP_R + 46} textAnchor="middle" fontSize={15} fontFamily="var(--font-body)" fontWeight={700} fill={fog ? FOG_INK : INK_SOFT}>
          {shortTitle(week.title)}
        </text>
        {fog && cloud(x + 26, y - 22, status === 'unbuilt' ? 0.62 : 0.42)}
      </g>
    );
  };

  const pocketEl = ({ pocket, x, y, ax, ay }: PlacedPocket) => (
    <g
      key={pocket.id}
      role="button"
      tabIndex={0}
      aria-label={`${POCKET_ASK} Optional practice stop.`}
      onClick={() => go({ name: 'pocket', pocketId: pocket.id })}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          go({ name: 'pocket', pocketId: pocket.id });
        }
      }}
      className="cursor-pointer outline-none focus-visible:[&_.ring]:stroke-blue"
      data-pocket={pocket.id}
    >
      <path d={`M${ax} ${ay} Q${ax} ${y} ${x} ${y}`} fill="none" stroke={FOG_INK} strokeWidth={3} strokeDasharray="3 8" strokeLinecap="round" aria-hidden="true" />
      <circle cx={x} cy={y + 10} r={POCKET_R + 14} fill="transparent" />
      <circle className="ring" cx={x} cy={y} r={POCKET_R} fill="var(--color-amber-wash)" stroke={INK} strokeWidth={3} strokeDasharray="7 5" />
      <text x={x} y={y + 12} textAnchor="middle" fontSize={32} aria-hidden="true">{pictureEmoji('backpack')}</text>
      <text x={x} y={y + POCKET_R + 24} textAnchor="middle" fontSize={16} fontFamily="var(--font-body)" fontWeight={800} fill={INK} aria-hidden="true">
        Practice?
      </text>
    </g>
  );

  const subLine = openWeek ? `Week ${openWeek.number}: ${openWeek.title}` : undefined;
  const coll = COLLECTION[divisionId];
  const isLabs = divisionId === 'labs';
  const dark = isLabs && p.settings.labsTheme === 'dark';
  const pathBg = divisionId === 'builders' ? 'pegboard' : isLabs ? 'graphpaper' : 'bg-[image:var(--pip-path-bg)]';

  /** Labs weekly streak (CURRICULUM §8): only here, in the Labs path top bar. Never a falling number, never red. */
  const streakChip = isLabs && streak && (
    <div
      className="flex min-h-[var(--pip-tap,48px)] items-center gap-2 rounded-full border-[2.5px] border-ink bg-sheet py-1 pr-4 pl-1 shadow-sketch"
      data-testid="labs-streak"
      aria-label={
        streak.restarted || streak.current === 0
          ? `Weekly streak. ${streak.restarted ? STREAK_COPY.restarted : STREAK_COPY.first} ${streak.freezesLeft} freezes left.`
          : `Weekly streak: ${STREAK_COPY.weeks(streak.current)}. ${streak.freezesLeft} of ${streak.freezesTotal ?? 2} freezes left.`
      }
      role="status"
    >
      <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-teal text-[22px]" aria-hidden="true">⚗️</span>
      <span className="font-display text-[19px] leading-none font-semibold whitespace-nowrap">
        {streak.restarted || streak.current === 0 ? 'New streak' : STREAK_COPY.weeks(streak.current)}
      </span>
      <span className="flex items-center gap-0.5 rounded-full border-[1.5px] border-blue-t px-2 py-0.5 text-[14px] font-extrabold text-blue-t" aria-hidden="true">
        {Array.from({ length: streak.freezesTotal ?? 2 }, (_, i) => (
          <span key={i} className={i < streak.freezesLeft ? '' : 'opacity-30'}>❄</span>
        ))}
      </span>
    </div>
  );
  /** Pip's voice, picked by the child: Warm (default) or Lively. Saved per child; Pip says hello in the new voice. */
  const voice = p.settings.voice ?? 'heart';
  const pickVoice = (v: RecordedVoice) => {
    void updateSettings(p.id, { voice: v });
    void setVoiceChoice(v).then(() => speak(VOICE_SAMPLE));
  };
  const voiceSwitch = (
    <div role="group" aria-label="Pip's voice" data-testid="voice-switch" className="flex flex-wrap items-center gap-2">
      <span className="font-display text-[18px] font-semibold" aria-hidden="true">
        🔊 Pip's voice
      </span>
      {RECORDED_VOICES.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={voice === v}
          onClick={() => pickVoice(v)}
          className={`pip-press min-h-[var(--pip-tap,48px)] rounded-full border-[2.5px] border-ink px-4 font-display text-[18px] font-semibold ${voice === v ? 'bg-ink text-white' : 'bg-sheet'}`}
        >
          {VOICE_NAME[v]}
        </button>
      ))}
    </div>
  );
  const themeToggle = isLabs && (
    <button
      type="button"
      onClick={() => void updateSettings(p.id, { labsTheme: dark ? 'light' : 'dark' })}
      aria-label={dark ? 'Switch to the light lab' : 'Switch to the dark lab'}
      aria-pressed={dark}
      className="pip-press grid h-[var(--pip-tap,48px)] w-[var(--pip-tap,48px)] place-items-center rounded-full border-[2.5px] border-ink bg-sheet text-[22px] shadow-sketch"
    >
      <span aria-hidden="true">{dark ? '☀️' : '🌙'}</span>
    </button>
  );

  const parts = divisionId === 'builders' ? workshopParts(garden, all) : [];
  const log = isLabs ? labLog(results, savedWork, all) : [];
  const sproutPlants = collectionFor('sprouts', garden, all);
  const collectionCard = (
    <button
      type="button"
      onClick={() => go(coll.route)}
      className="pip-press hidden rounded-card border-[2.5px] border-ink bg-sheet p-4 text-left shadow-sketch lg:block"
    >
      <span className="flex items-center gap-2 font-display text-[21px] font-semibold">
        <Picture id={coll.picture} size={30} label="" /> {coll.name}
      </span>
      <span className="mt-1 block text-[16px] font-bold text-ink-soft">
        {divisionId === 'builders'
          ? "One machine part for every lesson. It builds Pip's machine and only grows."
          : isLabs
            ? `Your finished projects and saved work: ${log.length} ${log.length === 1 ? 'entry' : 'entries'}. It only grows.`
            : 'One new plant for every lesson. It only grows.'}
      </span>
      {divisionId === 'builders' ? (
        <span className="mt-2 flex flex-wrap gap-0.5" aria-label={`${parts.length} parts`}>
          {parts.slice(-12).map((x) => (
            <MachinePart key={x.lessonId} part={x.part} size={26} label="" />
          ))}
        </span>
      ) : isLabs ? (
        <span className="mt-2 block text-[15px] font-bold text-ink-soft">{log[0] ? `Latest: ${log[0].title}` : 'Nothing yet.'}</span>
      ) : (
        <span className="mt-2 flex flex-wrap gap-0.5 text-[22px] leading-none" aria-label={`${garden.length} plants`}>
          {sproutPlants.slice(-24).map((g) => (
            <span key={g.lessonId} aria-hidden="true">{pictureEmoji(g.plant)}</span>
          ))}
        </span>
      )}
    </button>
  );

  /** Calm strip of the other divisions: earlier ones link to their collection; later ones are "coming up" (fog). */
  const divisionIndex = content.divisions.findIndex((d) => d.id === divisionId);
  const strip = (
    <div className="flex flex-col gap-2 px-4 pt-1 pb-5 sm:flex-row" role="list" aria-label="Other parts of the path">
      {otherDivisions.map((dv) => {
        const later = content.divisions.findIndex((d) => d.id === dv.id) > divisionIndex;
        const been = (dv.id === 'sprouts' && (sproutsDone || sproutPlants.length > 0)) || (dv.id === 'builders' && (buildersDone || workshopParts(garden, all).length > 0));
        const say = demo
          ? `${dv.title}, ages ${dv.ages}: demo mode, tap to open this part of the path.`
          : later
          ? `${dv.title}, ages ${dv.ages}: further along the path.`
          : been
            ? `${dv.title}, ages ${dv.ages}: where you have been.`
            : `${dv.title}, ages ${dv.ages}: earlier on the path. A grown-up can open it for you.`;
        const onTap = () => {
          if (demo) {
            play('whoosh');
            void moveToDivision(p.id, dv.id).catch(() => {
              /* storage blocked: stay where we are */
            });
          } else if (!later && been) go(dv.id === 'sprouts' ? { name: 'garden' } : { name: 'workshop' });
          else {
            setNote(say);
            speak(say);
          }
        };
        return (
          <button
            key={dv.id}
            type="button"
            role="listitem"
            onClick={onTap}
            aria-label={`${say}${!demo && !later && been ? ` Tap to see ${dv.id === 'sprouts' ? "Pip's Garden" : "Pip's Workshop"}.` : ''}`}
            data-division-strip={dv.id}
            className={`flex min-h-[var(--pip-tap,64px)] flex-1 items-center gap-3 rounded-[20px] border-[2.5px] border-dashed px-4 py-2 text-left ${
              demo ? 'border-ink bg-sheet' : later || !been ? 'border-[var(--pip-fog-ink)] bg-[var(--pip-fog-fill)] text-ink-soft' : 'border-ink bg-sheet'
            }`}
          >
            <span className="text-[26px]" aria-hidden="true">{demo ? '🔓' : later ? '☁️' : !been ? '↩️' : dv.id === 'sprouts' ? '🌱' : '⚙️'}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-extrabold tracking-wider uppercase">{demo ? 'Demo · open' : later ? 'Coming up' : been ? 'Been there' : 'Earlier on the path'}</span>
              <span className="block font-display text-[19px] leading-tight font-semibold">{dv.title}</span>
              <span className="block text-[14px] font-bold">ages {dv.ages}{!demo && !later && been ? (dv.id === 'sprouts' ? ' · the view from the Workshop' : " · Pip's Workshop") : ''}</span>
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="paperlines flex h-full flex-col" data-division={divisionId}>
      <TopBar
        right={
          isLabs ? (
            <>
              {streakChip}
              {themeToggle}
            </>
          ) : undefined
        }
      />
      <div className="flex min-h-0 flex-1 flex-col gap-4 px-3 pb-4 md:px-6 lg:flex-row-reverse">
        {/* side: Pip + the one primary action */}
        <aside className="flex shrink-0 flex-col gap-3 lg:w-[340px]">
          <div className="flex items-start gap-3">
            <Character id="pip" size={isLabs ? 84 : 96} mood={wind.almost ? 'sleepy' : 'happy'} float={!reduced} look={look} talk />
            <Bubble say={shown} sub={note ? undefined : subLine} className="flex-1">
              {shown}
            </Bubble>
          </div>
          {voiceSwitch}
          {isLabs && streak?.restarted && (
            <p className="m-0 rounded-[18px] border-2 border-line bg-teal-wash px-4 py-3 text-[16px] font-bold" data-testid="streak-restarted">
              {STREAK_COPY.restarted}
            </p>
          )}
          {openWeek && (
            <Button variant="go" size="lg" block onClick={() => go({ name: 'week', weekId: openWeek.id })} aria-label={`Go to week ${openWeek.number}`}>
              ▶ Week {openWeek.number}
            </Button>
          )}
          {collectionCard}
          <button
            type="button"
            onClick={() => go({ name: 'wordbook' })}
            className="pip-press hidden rounded-card border-[2.5px] border-ink bg-sheet p-4 text-left shadow-sketch lg:block"
          >
            <span className="flex items-center gap-2 font-display text-[21px] font-semibold">
              <Picture id="book" size={30} label="" /> Word Book
            </span>
            <span className="mt-1 block text-[17px] font-bold text-ink-soft">{wordBook.length ? wordBook.slice(-6).join(' · ') : 'New words go here.'}</span>
          </button>
        </aside>

        {/* the path */}
        <div
          ref={wrapRef}
          className={`pip-scroll relative min-h-0 flex-1 overflow-y-auto rounded-card border-[2.5px] border-ink shadow-sketch ${pathBg}`}
        >
          {demo && (
            <div
              data-testid="demo-badge"
              className="sticky top-2 z-10 mx-auto mt-2 w-fit rounded-full border-2 border-ink bg-amber-wash px-4 py-1 text-[14px] font-extrabold shadow-sketch"
            >
              🔓 Demo mode: every week is open · switch divisions below
            </div>
          )}
          <svg viewBox={`0 0 ${layout.W} ${layout.H}`} width="100%" role="group" aria-label={`${division.title} path`} className="block">
            <path d={d} fill="none" stroke="var(--pip-path-line)" strokeWidth={30} strokeLinecap="round" />
            <path d={d} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="2 14" strokeLinecap="round" />

            {layout.headers.map(({ section, y }) => {
              const text = `${section.title} · ages ${section.suggestedAges}`;
              const w = Math.min(layout.W - 40, text.length * 11 + 44);
              return (
                <g key={section.id} aria-hidden="true">
                  <rect x={20} y={y + 18} width={w} height={46} rx={isLabs ? 12 : 23} fill="var(--color-sheet)" stroke={INK} strokeWidth={2.5} />
                  <circle cx={44} cy={y + 41} r={8} fill={ACCENT} stroke={INK} strokeWidth={2} />
                  <text x={60} y={y + 48} fontSize={20} fontFamily={isLabs ? 'var(--font-body)' : 'var(--font-display)'} fontWeight={isLabs ? 800 : 600} fill={INK}>
                    {text}
                  </text>
                </g>
              );
            })}

            {layout.stops.map(stopEl)}
            {layout.pockets.map(pocketEl)}
            {/* "You are here": Pip stands next to the glowing stop. */}
            {(() => {
              const cur = layout.stops.find((st) => st.status === 'current');
              if (!cur) return null;
              return (
                <g aria-hidden="true" data-testid="you-are-here" transform={`translate(${cur.x + STOP_R + 10} ${cur.y - 46})`} style={{ pointerEvents: 'none' }}>
                  <g className={reduced ? '' : 'pip-bob'}>
                    <Character id="pip" size={46} look={look} mood="happy" />
                  </g>
                  {idle && !reduced && (
                    <text className="pip-hand" x={-(STOP_R * 2 + 66)} y={62} fontSize={38} data-testid="tap-hint">
                      👉
                    </text>
                  )}
                </g>
              );
            })()}

            {laterDivisions.length > 0 && (
              <g aria-hidden="true">
                {cloud(layout.W / 2 - 60, layout.fogStart + 44, 0.7, undefined, 'a')}
                {cloud(layout.W / 2 + 70, layout.fogStart + 50, 0.6, undefined, 'b')}
              </g>
            )}
          </svg>
          {strip}
        </div>
      </div>
    </div>
  );
}
