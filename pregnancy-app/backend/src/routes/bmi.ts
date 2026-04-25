import { Request, Response, Router } from 'express';
import { store, BmiEntry } from '../models/store';

const router = Router();

router.get('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const entries = store.bmi.get(profileId) || [];
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const { weight, height } = req.body;
    
    if (!weight || !height) {
      res.status(400).json({ error: 'Weight and height are required' });
      return;
    }
    
    const bmiValue = weight / Math.pow(height / 100, 2);
    
    const entries = store.bmi.get(profileId) || [];
    const newEntry: BmiEntry = {
      id: Math.random().toString(36).substring(2, 9),
      profileId,
      weight,
      height,
      bmi: parseFloat(bmiValue.toFixed(1)),
      date: new Date().toISOString()
    };
    
    entries.push(newEntry);
    store.bmi.set(profileId, entries);
    
    res.status(201).json(newEntry);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
