const STORAGE_KEY = 'learn-chinese-progress';

export function getLearnedChars(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

export function setCharLearned(char: string, learned: boolean): void {
  const set = getLearnedChars();
  if (learned) {
    set.add(char);
  } else {
    set.delete(char);
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // localStorage full or unavailable
  }
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
