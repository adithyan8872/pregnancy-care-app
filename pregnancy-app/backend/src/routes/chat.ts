import { Request, Response, Router } from 'express';
import { store, ChatMessage } from '../models/store';

const router = Router();

router.get('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const entries = store.chat.get(profileId) || [];
    res.json(entries.slice(-50));
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:profileId', async (req: Request, res: Response): Promise<void> => {
  try {
    const profileId = req.params.profileId as string;
    const { message, apiKey } = req.body;
    
    if (!message || !apiKey) {
      res.status(400).json({ error: 'Message and apiKey are required' });
      return;
    }
    
    const entries = store.chat.get(profileId) || [];
    
    const userMessage: ChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      profileId,
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    };
    entries.push(userMessage);
    
    const last20Messages = entries.slice(-20);
    
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-sonnet-20240229', // Fallback to a valid model name if the requested one is not found
        max_tokens: 800,
        system: `You are a caring pregnancy health assistant for Indian mothers. Give safe, evidence-based advice about pregnancy, nutrition, and maternal care. Focus on Indian foods (ragi, dal, spinach, jaggery, drumstick leaves), ASHA workers, and government schemes (PMMVY, JSY, JSSK). Always advise consulting a doctor for medical decisions. Be warm and concise.`,
        messages: last20Messages.map(m => ({ role: m.role, content: m.content })),
      }),
    });
    
    if (!response.ok) {
      const err = await response.json();
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch AI response' });
      return;
    }
    
    const data: any = await response.json();
    const assistantMessage: ChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      profileId,
      role: 'assistant',
      content: data.content[0].text,
      timestamp: new Date().toISOString()
    };
    
    entries.push(assistantMessage);
    store.chat.set(profileId, entries);
    
    res.status(201).json(assistantMessage);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    store.chat.set(profileId, []);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
