import { Request, Response, Router } from 'express';
import { store, ScheduleItem } from '../models/store';

const router = Router();

const DEFAULT_SCHEDULE = [
  { week: 8, title: "1st Antenatal Visit", description: "Blood tests, BP, weight, start supplements" },
  { week: 12, title: "First Trimester Scan", description: "Nuchal translucency" },
  { week: 16, title: "2nd Antenatal Visit", description: "FHR, fundal height" },
  { week: 20, title: "Anatomy Scan", description: "Anomaly scan" },
  { week: 24, title: "Glucose Screening", description: "GDM screening" },
  { week: 28, title: "3rd Antenatal Visit", description: "Start kick counting" },
  { week: 32, title: "4th Antenatal Visit", description: "Growth assessment" },
  { week: 36, title: "5th Visit + GBS Test", description: "Birth plan discussion" },
  { week: 38, title: "6th Antenatal Visit", description: "Weekly checks begin" },
  { week: 40, title: "Due Date Check", description: "NST if needed" },
];

router.get('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    let entries = store.schedule.get(profileId);
    
    if (!entries || entries.length === 0) {
      entries = DEFAULT_SCHEDULE.map(item => ({
        id: Math.random().toString(36).substring(2, 9),
        profileId,
        week: item.week,
        title: item.title,
        description: item.description,
        completed: false
      }));
      store.schedule.set(profileId, entries);
    }
    
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.patch('/:profileId/:id', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string; const id = req.params.id as string;
    const entries = store.schedule.get(profileId) || [];
    
    const index = entries.findIndex(e => e.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Schedule item not found' });
      return;
    }
    
    entries[index] = { ...entries[index], ...req.body };
    store.schedule.set(profileId, entries);
    
    res.json(entries[index]);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
