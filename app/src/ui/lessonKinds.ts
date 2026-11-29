import type { LessonKind } from '../contracts';

export const KIND_META: Record<LessonKind, { name: string; picture: string; desc: string; wash: string; fill: string }> = {
  word: { name: 'Word of the week', picture: 'book', desc: "Hear and see this week's word.", wash: 'bg-green-wash', fill: 'bg-green' },
  watch: { name: 'Watch Pip', picture: 'eyes', desc: 'Watch Pip try. What will happen?', wash: 'bg-blue-wash', fill: 'bg-blue' },
  try: { name: 'Try it', picture: 'hand', desc: 'Your turn, with hints.', wash: 'bg-blue-wash', fill: 'bg-blue' },
  fix: { name: 'Fix it', picture: 'bug', desc: 'Pip made a mistake. Can you fix it?', wash: 'bg-coral-wash', fill: 'bg-coral' },
  project: { name: 'Mini project', picture: 'star', desc: 'Make something small.', wash: 'bg-amber-wash', fill: 'bg-amber' },
  unplugged: { name: 'Unplugged + talk', picture: 'crayon', desc: 'Paper play and a grown-up question.', wash: 'bg-teal-wash', fill: 'bg-teal' },
};
