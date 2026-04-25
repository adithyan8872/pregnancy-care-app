import { Router, Request, Response } from 'express';
import { store } from '../models/store';

const router = Router();

// In-memory streak store: profileId -> { dates: string[], streak: number }
const streakStore = new Map<string, { dates: string[]; streak: number }>();

function computeStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const sorted = [...new Set(dates)].sort().reverse();
  const today = new Date().toISOString().split('T')[0];
  let streak = 0;
  let current = new Date(today);
  for (const d of sorted) {
    const check = current.toISOString().split('T')[0];
    if (d === check) {
      streak++;
      current.setDate(current.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// GET streak
router.get('/:profileId', (req: Request, res: Response): void => {
  const { profileId } = req.params;
  const data = streakStore.get(profileId) || { dates: [], streak: 0 };
  res.json({ streak: computeStreak(data.dates), dates: data.dates });
});

// POST log activity (diet/exercise/nutrition)
router.post('/:profileId/log', (req: Request, res: Response): void => {
  const { profileId } = req.params;
  const today = new Date().toISOString().split('T')[0];
  const data = streakStore.get(profileId) || { dates: [], streak: 0 };
  if (!data.dates.includes(today)) {
    data.dates.push(today);
  }
  data.streak = computeStreak(data.dates);
  streakStore.set(profileId, data);
  res.json({ streak: data.streak, dates: data.dates });
});

export default router;
