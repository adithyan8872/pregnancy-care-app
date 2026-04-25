import { Request, Response, Router } from 'express';
import { store, EmergencyContact } from '../models/store';

const router = Router();

router.get('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const entries = store.emergency.get(profileId) || [];
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const { name, phone, role, relationship } = req.body;
    
    if (!name || !phone || !role) {
      res.status(400).json({ error: 'Name, phone, and role are required' });
      return;
    }
    
    const entries = store.emergency.get(profileId) || [];
    const newEntry: EmergencyContact = {
      id: Math.random().toString(36).substring(2, 9),
      profileId,
      name,
      phone,
      role,
      relationship
    };
    
    entries.push(newEntry);
    store.emergency.set(profileId, entries);
    
    res.status(201).json(newEntry);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:profileId/:id', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string; const id = req.params.id as string;
    const entries = store.emergency.get(profileId) || [];
    const filtered = entries.filter(e => e.id !== id);
    store.emergency.set(profileId, filtered);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
