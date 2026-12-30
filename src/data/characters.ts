export interface CharacterOption {
  id: string;
  slot: number;
  src: string;
  accent: string;
}

export const CHARACTER_OPTIONS: CharacterOption[] = [
  { id: 'char-01', slot: 1, src: '/assets/characters/char_01.png', accent: '#e05a5a' },
  { id: 'char-02', slot: 2, src: '/assets/characters/char_02.png', accent: '#5fa8f5' },
  { id: 'char-03', slot: 3, src: '/assets/characters/char_03.png', accent: '#9d7ff2' },
  { id: 'char-04', slot: 4, src: '/assets/characters/char_04.png', accent: '#ef604c' },
  { id: 'char-05', slot: 5, src: '/assets/characters/char_05.png', accent: '#bdddfc' },
  { id: 'char-06', slot: 6, src: '/assets/characters/char_06.png', accent: '#e25c6e' },
  { id: 'char-07', slot: 7, src: '/assets/characters/char_07.png', accent: '#88bdf2' },
  { id: 'char-08', slot: 8, src: '/assets/characters/char_08.png', accent: '#a87cf5' },
  { id: 'char-09', slot: 9, src: '/assets/characters/char_09.png', accent: '#f482b5' },
  { id: 'char-10', slot: 10, src: '/assets/characters/char_10.png', accent: '#f5c75d' },
  { id: 'char-11', slot: 11, src: '/assets/characters/char_11.png', accent: '#48c6ef' },
  { id: 'char-12', slot: 12, src: '/assets/characters/char_12.png', accent: '#7cd0ff' },
  { id: 'char-13', slot: 13, src: '/assets/characters/char_13.png', accent: '#e85d5d' },
  { id: 'char-14', slot: 14, src: '/assets/characters/char_14.png', accent: '#56c289' },
  { id: 'char-15', slot: 15, src: '/assets/characters/char_15.png', accent: '#b07df9' },
  { id: 'char-16', slot: 16, src: '/assets/characters/char_16.png', accent: '#9fb8d4' },
  { id: 'char-17', slot: 17, src: '/assets/characters/char_17.png', accent: '#5ca9f5' },
  { id: 'char-18', slot: 18, src: '/assets/characters/char_18.png', accent: '#f0ca7d' },
  { id: 'char-19', slot: 19, src: '/assets/characters/char_19.png', accent: '#f26d6d' },
  { id: 'char-20', slot: 20, src: '/assets/characters/char_20.png', accent: '#f472b6' },
];

export const DEFAULT_CHARACTER_ID = 'char-01';

const SEEDED_AVATARS: Record<string, string> = {
  'maya patel': 'char-07',
  'liam chen': 'char-11',
  'sofia morales': 'char-09',
  'noah williams': 'char-02',
  'amara okafor': 'char-17',
  'ethan park': 'char-16',
  'hanna lindholm': 'char-18',
  'david reyes': 'char-14',
};

export function getCharacterById(id?: string): CharacterOption {
  return CHARACTER_OPTIONS.find((c) => c.id === id) ?? CHARACTER_OPTIONS[0];
}

export function getCharacterIdForStudent(
  studentName: string,
  studentAvatars?: Record<string, string>
): string {
  const key = studentName.trim().toLowerCase();
  const saved = studentAvatars?.[key];
  if (saved && CHARACTER_OPTIONS.some((c) => c.id === saved)) {
    return saved;
  }
  const seeded = SEEDED_AVATARS[key];
  if (seeded) return seeded;

  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) % CHARACTER_OPTIONS.length;
  }
  return CHARACTER_OPTIONS[Math.abs(hash)].id;
}

export function getCharacterForStudent(
  studentName: string,
  studentAvatars?: Record<string, string>
): CharacterOption {
  return getCharacterById(getCharacterIdForStudent(studentName, studentAvatars));
}
