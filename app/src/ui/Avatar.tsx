import type { Animal, AvatarColor, Profile } from '../contracts';
import { pictureEmoji } from './Picture';

export const ANIMALS: Animal[] = ['fox', 'owl', 'bear', 'frog', 'cat', 'panda', 'lion', 'rabbit'];
export const COLORS: AvatarColor[] = ['green', 'blue', 'purple', 'amber', 'coral', 'teal'];

export const COLOR_STYLE: Record<AvatarColor, { name: string; wash: string; fill: string }> = {
  green: { name: 'Green', wash: 'var(--color-green-wash)', fill: 'var(--color-green)' },
  blue: { name: 'Blue', wash: 'var(--color-blue-wash)', fill: 'var(--color-blue)' },
  purple: { name: 'Purple', wash: 'var(--color-purple-wash)', fill: 'var(--color-purple)' },
  amber: { name: 'Amber', wash: 'var(--color-amber-wash)', fill: 'var(--color-amber)' },
  coral: { name: 'Coral', wash: 'var(--color-coral-wash)', fill: 'var(--color-coral)' },
  teal: { name: 'Teal', wash: 'var(--color-teal-wash)', fill: 'var(--color-teal)' },
};

const ANIMAL_NAME: Record<Animal, string> = {
  fox: 'Fox', owl: 'Owl', bear: 'Bear', frog: 'Frog', cat: 'Cat', panda: 'Panda', lion: 'Lion', rabbit: 'Rabbit',
};

export function animalName(a: Animal): string {
  return ANIMAL_NAME[a] ?? a;
}

/** "Blue Fox" — the only name a profile ever has (no real names, D16). */
export function avatarName(p: Pick<Profile, 'animal' | 'color'>): string {
  return `${COLOR_STYLE[p.color]?.name ?? ''} ${animalName(p.animal)}`.trim();
}

/** Animal on a colour circle with a thick colour ring and ink outline. */
export function Avatar({ animal, color, size = 96, className = '' }: { animal: Animal; color: AvatarColor; size?: number; className?: string }) {
  const c = COLOR_STYLE[color] ?? COLOR_STYLE.green;
  return (
    <span
      role="img"
      aria-label={avatarName({ animal, color })}
      className={`inline-grid shrink-0 place-items-center rounded-full border-ink leading-none ${className}`}
      style={{
        width: size,
        height: size,
        background: c.wash,
        borderWidth: Math.max(2, Math.round(size / 40)),
        boxShadow: `inset 0 0 0 ${Math.max(3, Math.round(size / 14))}px ${c.fill}`,
        fontSize: Math.round(size * 0.56),
      }}
    >
      <span aria-hidden="true">{pictureEmoji(animal)}</span>
    </span>
  );
}

export default Avatar;
