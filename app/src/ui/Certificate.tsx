import type { DivisionId, Profile } from '../contracts';
import { content } from '../content';
import { Avatar } from './Avatar';
import { Character, type PipLook } from './Characters';

/** Certificate copy per division (CURRICULUM §7). The app never asks for a name: a grown-up writes it by hand. */
export const CERTIFICATE: Record<DivisionId, { heading: string; line: (title: string) => string; look: PipLook; accent: string; wash: string; paper: string }> = {
  sprouts: {
    heading: 'Certificate of graduation',
    line: (t) => `who finished ${t} and is now ready for Pip Builders.`,
    look: 'builders',
    accent: 'var(--color-green-t)',
    wash: 'var(--color-green-wash)',
    paper: 'paperlines',
  },
  builders: {
    heading: 'Certificate of graduation',
    line: (t) => `who finished ${t} and is now ready for Pip Labs.`,
    look: 'labs',
    accent: 'var(--color-blue-t)',
    wash: 'var(--color-blue-wash)',
    paper: 'pegboard',
  },
  labs: {
    heading: 'Pip Labs certificate',
    line: (t) => `who finished ${t}: 36 weeks of code, data and AI, built, tested, fixed and explained.`,
    look: 'labs',
    accent: 'var(--color-teal-t)',
    wash: 'var(--color-teal-wash)',
    paper: 'graphpaper',
  },
};

/** Printable certificate (behind the parent lock): avatar, blank name line, division, date. */
export function Certificate({ profile, divisionId, at }: { profile: Pick<Profile, 'animal' | 'color'>; divisionId: DivisionId; at: number }) {
  const division = content.divisions.find((d) => d.id === divisionId);
  const c = CERTIFICATE[divisionId];
  const date = new Date(at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <article
      className="pip-certificate mx-auto flex max-w-[860px] flex-col items-center gap-5 rounded-card border-[3px] border-ink bg-white p-8 text-center text-[#18181B] shadow-sketch md:p-12"
      aria-label={`${division?.title ?? ''} graduation certificate`}
      data-division={divisionId}
      style={{ borderColor: c.accent, outline: `10px solid ${c.wash}`, outlineOffset: '-16px' }}
    >
      <div className="font-body text-[16px] font-extrabold tracking-[0.2em] uppercase" style={{ color: c.accent }}>
        Pip &amp; Logic · {division?.title}
      </div>
      <h2 className="m-0 font-display text-[44px] leading-tight font-semibold">{c.heading}</h2>
      <div className={`${c.paper} flex items-end justify-center gap-6 rounded-[24px] border-2 border-[#E7E3D8] px-8 py-3`}>
        <Avatar animal={profile.animal} color={profile.color} size={120} />
        <Character id="pip" size={120} mood="cheer" look={c.look} />
      </div>
      <p className="m-0 text-[22px] font-bold">This certificate is for</p>
      <div className="w-full max-w-[560px]">
        <div className="h-14 border-b-[3px] border-[#18181B]" />
        <div className="mt-1 text-[14px] font-semibold text-[#52525B]">for a grown-up to write the name</div>
      </div>
      <p className="m-0 max-w-[640px] font-display text-[26px] leading-snug font-semibold">{c.line(division?.title ?? 'the path')}</p>
      <div className="flex w-full max-w-[560px] justify-between gap-6 pt-4 text-left text-[17px] font-bold">
        <div>
          <div className="text-[#52525B]">Division</div>
          <div>
            {division?.title} · ages {division?.ages}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[#52525B]">Date</div>
          <div>{date}</div>
        </div>
      </div>
    </article>
  );
}

export default Certificate;
