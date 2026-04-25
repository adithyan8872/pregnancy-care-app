import { Request, Response, Router } from 'express';
import { store, DietLog } from '../models/store';

const router = Router();

// ⚠️ Specific routes MUST come before wildcard /:profileId
router.get('/:profileId/today/summary', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const entries = store.diet.get(profileId) || [];
    const todayStr = new Date().toISOString().split('T')[0];
    const todayEntries = entries.filter(e => e.date.startsWith(todayStr));
    let totalIron = 0, totalCalcium = 0, totalFolate = 0;
    todayEntries.forEach(e => { totalIron += e.ironMg; totalCalcium += e.calciumMg; totalFolate += e.folateMcg; });
    res.json({
      totals: { ironMg: totalIron, calciumMg: totalCalcium, folateMcg: totalFolate },
      goals: { ironMg: 27, calciumMg: 1000, folateMcg: 600 }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const entries = store.diet.get(profileId) || [];
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const { meal, foods, ironMg, calciumMg, folateMcg } = req.body;
    if (!meal || !foods) { res.status(400).json({ error: 'Meal and foods are required' }); return; }
    const entries = store.diet.get(profileId) || [];
    const newEntry: DietLog = {
      id: Math.random().toString(36).substring(2, 9),
      profileId,
      date: new Date().toISOString(),
      meal, foods,
      ironMg: ironMg || 0,
      calciumMg: calciumMg || 0,
      folateMcg: folateMcg || 0
    };
    entries.push(newEntry);
    store.diet.set(profileId, entries);
    res.status(201).json(newEntry);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
