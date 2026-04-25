import { Request, Response, Router } from 'express';
import { store, ContractionEntry } from '../models/store';

const router = Router();

router.get('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const entries = store.contractions.get(profileId) || [];
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const { startTime, endTime, duration, interval, sessionId } = req.body;
    
    if (!sessionId || !startTime || !endTime || duration === undefined || interval === undefined) {
      res.status(400).json({ error: 'Missing fields' });
      return;
    }
    
    const entries = store.contractions.get(profileId) || [];
    const newEntry: ContractionEntry = {
      id: Math.random().toString(36).substring(2, 9),
      profileId,
      startTime,
      endTime,
      duration,
      interval,
      sessionId
    };
    
    entries.push(newEntry);
    store.contractions.set(profileId, entries);
    
    res.status(201).json(newEntry);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:profileId/session/:sessionId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string; const sessionId = req.params.sessionId as string;
    const entries = store.contractions.get(profileId) || [];
    const filtered = entries.filter(e => e.sessionId !== sessionId);
    store.contractions.set(profileId, filtered);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
