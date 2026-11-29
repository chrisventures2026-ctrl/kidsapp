import type { ReactNode } from 'react';
import { useNav } from '../nav';
import type { Route } from '../contracts';
import { useActiveProfile, useDivision } from './hooks';
import type { DivisionId } from '../contracts';

/** The collection that only grows, per division (CURRICULUM §8). */
export const COLLECTION: Record<DivisionId, { route: Route; name: string; short: string; picture: string }> = {
  sprouts: { route: { name: 'garden' }, name: "Pip's Garden", short: 'Garden', picture: 'sprout' },
  builders: { route: { name: 'workshop' }, name: "Pip's Workshop", short: 'Workshop', picture: 'gear' },
  labs: { route: { name: 'lablog' }, name: 'Lab Log', short: 'Lab Log', picture: 'notebook' },
};
import { Avatar, avatarName } from './Avatar';
import { Button, HomeIcon, LockIcon } from './Button';
import { Picture } from './Picture';
import { PipFace } from './Characters';

/**
 * Child top bar: avatar (→ switch player, no lock) · title · Word Book · the division's collection (Garden / Workshop /
 * Lab Log) · small grown-up button (→ parent lock). No hearts, points or notifications ever live here; the Labs weekly
 * streak is passed in via `right` by the Labs path screen only (CURRICULUM §8).
 */
export function TopBar({
  title,
  back,
  backLabel = 'Path',
  showBook = true,
  showGarden = true,
  showAvatar = true,
  showGrownUp = true,
  right,
}: {
  title?: ReactNode;
  /** Shows a back button instead of the avatar. */
  back?: () => void;
  backLabel?: string;
  showBook?: boolean;
  showGarden?: boolean;
  showAvatar?: boolean;
  showGrownUp?: boolean;
  right?: ReactNode;
}) {
  const go = useNav((s) => s.go);
  const reset = useNav((s) => s.reset);
  const route = useNav((s) => s.route);
  const p = useActiveProfile();
  const division = useDivision();
  const coll = COLLECTION[division];
  const grownUp = () => go({ name: 'parentLock', then: { name: 'parent' } satisfies Route });

  return (
    <header className="flex min-h-[88px] shrink-0 flex-wrap items-center gap-3 px-4 py-3 md:px-7">
      {back ? (
        <Button size="md" onClick={back} icon={<HomeIcon />} aria-label={`Back to ${backLabel}`}>
          <span className="max-sm:hidden">{backLabel}</span>
        </Button>
      ) : showAvatar && p ? (
        <button
          type="button"
          onClick={() => reset({ name: 'who' })}
          aria-label={`${avatarName(p)}. Tap to switch player`}
          className="pip-press inline-flex min-h-[var(--pip-tap,64px)] items-center gap-2.5 rounded-full border-[2.5px] border-ink bg-sheet py-1 pr-5 pl-1 font-display text-[20px] font-semibold shadow-[0_3px_0_var(--color-ink)]"
        >
          <Avatar animal={p.animal} color={p.color} size={54} />
          <span className="max-sm:hidden">{avatarName(p)}</span>
        </button>
      ) : (
        <div className="flex items-center gap-3 font-display text-[28px] font-semibold">
          <span className="grid h-[54px] w-[54px] place-items-center rounded-[16px] border-[2.5px] border-ink bg-green-wash">
            <PipFace size={40} />
          </span>
          <span className="max-sm:hidden">Pip &amp; Logic</span>
        </div>
      )}
      {title ? (
        <h1 className="m-0 min-w-0 flex-1 truncate font-display text-[26px] leading-tight font-semibold md:text-[30px]">{title}</h1>
      ) : (
        <span className="flex-1" />
      )}
      {right}
      {showBook && p && route.name !== 'wordbook' && (
        <Button size="md" onClick={() => go({ name: 'wordbook' })} icon={<Picture id="book" size={34} label="" />} aria-label="Word Book">
          <span className="max-md:hidden">Word Book</span>
        </Button>
      )}
      {showGarden && p && route.name !== coll.route.name && (
        <Button size="md" onClick={() => go(coll.route)} icon={<Picture id={coll.picture} size={34} label="" />} aria-label={coll.name}>
          <span className="max-md:hidden">{coll.short}</span>
        </Button>
      )}
      {showGrownUp && (
        <Button
          size="sm"
          variant="plain"
          onClick={grownUp}
          icon={<LockIcon />}
          aria-label="Grown-ups: opens a grown-up check"
          className="!min-h-[var(--pip-tap,64px)] text-[16px]"
        >
          <span className="max-sm:hidden">Grown-ups</span>
        </Button>
      )}
    </header>
  );
}

export default TopBar;
