export function computeWeeksPregnant(lmpDate: string): number {
  if (!lmpDate) return 0;
  const lmp = new Date(lmpDate);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - lmp.getTime());
  return Math.floor(diffTime / (1000 * 60 * 60 * 24 * 7));
}

export function computeDaysPregnant(lmpDate: string): number {
  if (!lmpDate) return 0;
  const lmp = new Date(lmpDate);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - lmp.getTime());
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

export function computeDueDate(lmpDate: string): string {
  if (!lmpDate) return '';
  const lmp = new Date(lmpDate);
  lmp.setDate(lmp.getDate() + 280);
  return lmp.toISOString().split('T')[0];
}

export function daysUntilDue(dueDate: string): number {
  if (!dueDate) return 0;
  const due = new Date(dueDate);
  const now = new Date();
  const diffTime = due.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
}

export function getTrimester(weeks: number): 1 | 2 | 3 {
  if (weeks < 13) return 1;
  if (weeks < 27) return 2;
  return 3;
}

const babySizeMap: Record<number, { emoji: string; name: string }> = {
  4: { emoji: '🫐', name: 'Poppy seed' },
  6: { emoji: '🫒', name: 'Sweet pea' },
  8: { emoji: '🍇', name: 'Raspberry' },
  10: { emoji: '🍓', name: 'Strawberry' },
  12: { emoji: '🍋', name: 'Lime' },
  14: { emoji: '🥝', name: 'Kiwi' },
  16: { emoji: '🥑', name: 'Avocado' },
  18: { emoji: '🍠', name: 'Sweet potato' },
  20: { emoji: '🥭', name: 'Mango' },
  22: { emoji: '🌽', name: 'Corn' },
  24: { emoji: '🥦', name: 'Cauliflower' },
  26: { emoji: '🥬', name: 'Lettuce' },
  28: { emoji: '🍆', name: 'Eggplant' },
  30: { emoji: '🥥', name: 'Coconut' },
  32: { emoji: '🎃', name: 'Squash' },
  34: { emoji: '🍍', name: 'Pineapple' },
  36: { emoji: '🫑', name: 'Papaya' },
  38: { emoji: '🍉', name: 'Watermelon' },
  40: { emoji: '🎯', name: 'Full term baby' },
};

export function getBabySize(weeks: number): { emoji: string; name: string } {
  let closestWeek = 4;
  for (const w in babySizeMap) {
    if (weeks >= parseInt(w)) {
      closestWeek = parseInt(w);
    }
  }
  return babySizeMap[closestWeek] || babySizeMap[4];
}

export function getProgressPercent(weeks: number): number {
  return Math.min(100, Math.max(0, (weeks / 40) * 100));
}
