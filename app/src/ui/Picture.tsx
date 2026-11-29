/**
 * Picture registry (contracts: PictureId). v1 uses emoji as placeholder art until illustrators deliver (A7).
 * Keys are lower-kebab. Unknown keys render '❓'.
 */
export const PICTURES: Record<string, string> = {
  // avatar animals
  fox: '🦊', owl: '🦉', bear: '🐻', frog: '🐸', cat: '🐱', panda: '🐼', lion: '🦁', rabbit: '🐰', bunny: '🐰',
  // more animals
  dog: '🐶', puppy: '🐶', duck: '🦆', penguin: '🐧', fish: '🐟', bird: '🐦', chick: '🐤', bee: '🐝', butterfly: '🦋',
  ladybug: '🐞', snail: '🐌', turtle: '🐢', elephant: '🐘', mouse: '🐭', pig: '🐷', cow: '🐮', horse: '🐴',
  monkey: '🐵', tiger: '🐯', unicorn: '🦄', dinosaur: '🦕', whale: '🐳', octopus: '🐙', crab: '🦀', sheep: '🐑',
  'tropical-fish': '🐠', shark: '🦈',
  wrench: '🔧', hammer: '🔨', toolbox: '🧰',
  // Sprint 6: workshop parts, lab things
  bolt: '🔩', nut: '🔩', spring: '➰', wheel: '🛞', lever: '🕹️', bulb: '💡', wire: '🔌', screw: '🪛', screwdriver: '🪛',
  antenna: '📡', propeller: '🌀', flask: '⚗️', 'test-tube': '🧪', snowflake: '❄️', notebook: '📓', 'lab-log': '📓',
  goggles: '🥽', microscope: '🔬', 'chart-up': '📈', 'chart-down': '📉', keyboard: '⌨️', python: '🐍',
  laptop: '💻', save: '💾', folder: '📁', clipboard: '📋', scale: '⚖️', shield: '🛡️', lock: '🔒', workshop: '🛠️', tools: '🛠️',
  hen: '🐔', chicken: '🐔', worm: '🪱', spider: '🕷️', squirrel: '🐿️', hedgehog: '🦔', giraffe: '🦒', zebra: '🦓',
  // fruit & food
  apple: '🍎', 'red-apple': '🍎', 'green-apple': '🍏', tomato: '🍅', banana: '🍌', orange: '🍊', lemon: '🍋',
  pear: '🍐', grapes: '🍇', strawberry: '🍓', cherry: '🍒', watermelon: '🍉', peach: '🍑', pineapple: '🍍',
  carrot: '🥕', broccoli: '🥦', corn: '🌽', potato: '🥔', bread: '🍞', cheese: '🧀', egg: '🥚', milk: '🥛',
  cookie: '🍪', cake: '🎂', sandwich: '🥪', pizza: '🍕', 'ice-cream': '🍦', soup: '🍲', rice: '🍚', honey: '🍯',
  // toys & things
  'red-ball': '🔴', ball: '⚽', 'blue-ball': '🔵', 'green-ball': '🟢', 'yellow-ball': '🟡', robot: '🤖',
  teddy: '🧸', 'teddy-bear': '🧸', blocks: '🧱', block: '🧱', kite: '🪁', balloon: '🎈', puzzle: '🧩',
  drum: '🥁', guitar: '🎸', car: '🚗', bus: '🚌', train: '🚂', plane: '✈️', rocket: '🚀', boat: '⛵', bike: '🚲',
  camera: '📷', phone: '📱', tablet: '📱', computer: '💻', tv: '📺', clock: '⏰', lamp: '💡', 'light-bulb': '💡',
  key: '🔑', gift: '🎁', crayon: '🖍️', crayons: '🖍️', pencil: '✏️', paper: '📄', scissors: '✂️', paint: '🎨',
  book: '📖', books: '📚', 'word-book': '📖', bag: '🎒', backpack: '🎒', hat: '👒', shoe: '👟', sock: '🧦',
  shirt: '👕', coat: '🧥', umbrella: '☂️', glasses: '👓', magnifier: '🔍', 'magnifying-glass': '🔍',
  music: '🎵', bell: '🔔', bed: '🛏️', chair: '🪑', door: '🚪', window: '🪟', box: '📦', basket: '🧺',
  map: '🗺️', flag: '🚩', trophy: '🏆', magnet: '🧲', battery: '🔋', gear: '⚙️', 'abc': '🔤', 'numbers': '🔢',
  // body & senses
  eye: '👁️', eyes: '👀', ear: '👂', nose: '👃', mouth: '👄', hand: '✋', hands: '🙌', foot: '🦶', tooth: '🦷',
  brain: '🧠', heart: '❤️', wave: '👋', 'thumbs-up': '👍', point: '👉', clap: '👏', listen: '👂', look: '👀',
  // people & feelings
  baby: '👶', child: '🧒', grownup: '🧑', 'grown-up': '🧑', family: '👪', friends: '🧑‍🤝‍🧑', teacher: '🧑‍🏫',
  happy: '😊', sad: '😢', angry: '😠', scared: '😨', surprised: '😮', sleepy: '😴', calm: '😌', silly: '🤪',
  thinking: '🤔', love: '🥰', tired: '🥱', proud: '😊',
  // weather & sky
  star: '⭐', stars: '✨', sun: '☀️', sunny: '☀️', moon: '🌙', rain: '🌧️', rainy: '🌧️', cloud: '☁️', cloudy: '☁️',
  snow: '❄️', snowman: '⛄', wind: '🌬️', rainbow: '🌈', storm: '⛈️', lightning: '⚡', fire: '🔥', water: '💧',
  drop: '💧', earth: '🌍', night: '🌃', day: '🏙️',
  // daily routine
  toothbrush: '🪥', toothpaste: '🧴', soap: '🧼', towel: '🧻', bath: '🛁', cup: '🥤', plate: '🍽️', spoon: '🥄',
  bowl: '🥣', 'wash-hands': '🧼', sleep: '😴', 'get-dressed': '👕', breakfast: '🥣',
  // plants (garden)
  sunflower: '🌻', tulip: '🌷', daisy: '🌼', cactus: '🌵', fern: '🌿', rose: '🌹', mushroom: '🍄', clover: '🍀',
  tree: '🌳', 'pine-tree': '🌲', palm: '🌴', blossom: '🌸', herb: '🌱', sprout: '🌱', seedling: '🌱', seed: '🌰',
  bamboo: '🎋', hibiscus: '🌺', leaf: '🍃', 'maple-leaf': '🍁', bouquet: '💐', lotus: '🪷', flower: '🌼',
  // arrows & code
  'arrow-up': '⬆️', 'arrow-down': '⬇️', 'arrow-left': '⬅️', 'arrow-right': '➡️', up: '⬆️', down: '⬇️',
  left: '⬅️', right: '➡️', repeat: '🔁', go: '▶️', play: '▶️', stop: '⏹️', 'turn-left': '↩️', 'turn-right': '↪️',
  bug: '🐛', check: '✅', cross: '❌', question: '🤔', idea: '💡', loop: '🔁',
  // places
  house: '🏠', home: '🏠', garden: '🏡', school: '🏫', park: '🏞️', beach: '🏖️', forest: '🌲', farm: '🚜',
  shop: '🏪', city: '🏙️', castle: '🏰', mountain: '⛰️', sea: '🌊', river: '🏞️', playground: '🛝', kitchen: '🍳',
  bedroom: '🛏️', space: '🌌', zoo: '🦁', library: '📚', hospital: '🏥',
  // shapes & colours
  circle: '⚪', square: '⬜', triangle: '🔺', 'red-circle': '🔴', 'blue-circle': '🔵', 'green-circle': '🟢',
  'yellow-circle': '🟡', 'red-square': '🟥', 'blue-square': '🟦', 'green-square': '🟩', 'yellow-square': '🟨',
  'orange-square': '🟧', 'purple-square': '🟪', diamond: '🔷', red: '🟥', blue: '🟦', green: '🟩', yellow: '🟨',
  // story / misc
  dragon: '🐉', wizard: '🧙', fairy: '🧚', pirate: '🏴‍☠️', treasure: '💰', crown: '👑', party: '🎉', tent: '⛺',
  picnic: '🧺', walk: '🚶', run: '🏃', jump: '🤸', dance: '💃', sing: '🎤', read: '📖', draw: '🖍️', build: '🧱',
  cook: '🍳', swim: '🏊', 'brush-teeth': '🪥', talk: '💬', speech: '💬', chat: '💬', speaker: '🔊', sound: '🔊',
  pip: '🤖', data: '📊', chart: '📊', list: '📋', tag: '🏷️', label: '🏷️', sorting: '🧺', pattern: '🔁',
  // Sprint 6 Labs w21 "Real or AI-made?": placeholders. Every ai-* picture is drawn with an "AI-made" badge (below).
  'ai-cat': '🐈', 'ai-cat-paw': '🐾', 'ai-cat-shadow': '🐈‍⬛', 'ai-cat-sofa': '🛋️', 'ai-lamp': '💡', 'ai-sign': '🪧',
  'ai-sky': '🌅', 'ai-street': '🛣️', 'ai-window': '🪟', 'ai-picture': '🖼️',
  jam: '🫙', 'traffic-light': '🚦', sensor: '📡', stairs: '🪜',
  compass: '🧭', equal: '🟰', ruler: '📏', lemonade: '🍋', maze: '🧩', spinner: '🎡', thermometer: '🌡️', puddle: '💦', 'helper-path': '🧭',
};

/** Pictures that stand for AI-made images: always shown with a visible "AI-made" label (never unlabelled). */
export function isAiMade(id: string): boolean {
  return id.startsWith('ai-') && id in PICTURES;
}

export function pictureEmoji(id: string): string {
  return PICTURES[id] ?? PICTURES[id.toLowerCase()] ?? '❓';
}

export function Picture({ id, size = 64, label }: { id: string; size?: number; label?: string }) {
  const ai = isAiMade(id);
  const name = label ?? id.replace(/^ai-/, '').replace(/-/g, ' ');
  return (
    <span
      role="img"
      aria-label={ai && name ? `${name} (AI-made picture)` : name}
      className="relative inline-grid select-none place-items-center leading-none"
      style={{ fontSize: Math.round(size * (ai ? 0.7 : 0.82)), width: size, height: size }}
    >
      {pictureEmoji(id)}
      {ai && (
        <span
          aria-hidden="true"
          className="absolute right-0 bottom-0 rounded-full border-2 border-ink bg-purple px-1 font-body font-extrabold leading-tight text-white"
          style={{ fontSize: Math.max(9, Math.round(size * 0.17)) }}
        >
          AI-made
        </span>
      )}
    </span>
  );
}

export default Picture;
