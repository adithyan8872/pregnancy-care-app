import { Request, Response, Router } from 'express';
import { store, FhrEntry } from '../models/store';

const router = Router();

router.get('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const entries = store.fhr.get(profileId) || [];
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const { bpm } = req.body;
    
    if (!bpm) {
      res.status(400).json({ error: 'BPM is required' });
      return;
    }
    
    let status: 'normal' | 'bradycardia' | 'tachycardia' = 'normal';
    if (bpm < 110) status = 'bradycardia';
    else if (bpm > 160) status = 'tachycardia';
    
    const entries = store.fhr.get(profileId) || [];
    const newEntry: FhrEntry = {
      id: Math.random().toString(36).substring(2, 9),
      profileId,
      bpm,
      status,
      date: new Date().toISOString()
    };
    
    entries.push(newEntry);
    store.fhr.set(profileId, entries);
    
    res.status(201).json(newEntry);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
