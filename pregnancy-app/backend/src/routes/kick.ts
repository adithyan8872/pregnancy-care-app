import { Request, Response, Router } from 'express';
import { store, KickEntry } from '../models/store';

const router = Router();

router.get('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const entries = store.kicks.get(profileId) || [];
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const { sessionId } = req.body;
    
    if (!sessionId) {
      res.status(400).json({ error: 'sessionId is required' });
      return;
    }
    
    const entries = store.kicks.get(profileId) || [];
    const newEntry: KickEntry = {
      id: Math.random().toString(36).substring(2, 9),
      profileId,
      sessionId,
      timestamp: new Date().toISOString()
    };
    
    entries.push(newEntry);
    store.kicks.set(profileId, entries);
    
    res.status(201).json(newEntry);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:profileId/session/:sessionId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string; const sessionId = req.params.sessionId as string;
    const entries = store.kicks.get(profileId) || [];
    const filtered = entries.filter(e => e.sessionId !== sessionId);
    store.kicks.set(profileId, filtered);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
