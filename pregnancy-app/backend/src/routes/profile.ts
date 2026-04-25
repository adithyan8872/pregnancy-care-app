import { Request, Response, Router } from 'express';
import { store, Profile, generateProfileId } from '../models/store';

const router = Router();

router.get('/:profileId', (req: Request, res: Response): void => {
  try {
    const profile = store.profiles.get((req.params.profileId as string));
    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', (req: Request, res: Response): void => {
  try {
    const data = req.body;
    const profileId = generateProfileId();
    
    // Calculate dueDate = LMP + 280 days
    let dueDate = '';
    if (data.lmpDate) {
      const lmp = new Date(data.lmpDate);
      lmp.setDate(lmp.getDate() + 280);
      dueDate = lmp.toISOString().split('T')[0];
    }
    
    const newProfile: Profile = {
      id: Math.random().toString(36).substring(2, 9),
      profileId,
      name: data.name || '',
      age: data.age || 0,
      bloodGroup: data.bloodGroup || '',
      lmpDate: data.lmpDate || '',
      dueDate: dueDate || data.dueDate || '',
      gravida: data.gravida || 1,
      para: data.para || 0,
      language: data.language || 'en',
      ashaName: data.ashaName || '',
      ashaPhone: data.ashaPhone || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    store.profiles.set(profileId, newProfile);
    res.status(201).json(newProfile);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const existing = store.profiles.get(profileId);
    if (!existing) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    
    const updated: Profile = {
      ...existing,
      ...req.body,
      profileId, // Don't allow changing profileId
      updatedAt: new Date().toISOString()
    };
    
    store.profiles.set(profileId, updated);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
