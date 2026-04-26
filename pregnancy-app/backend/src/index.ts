import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import profileRoutes from './routes/profile';
import kickRoutes from './routes/kick';
import contractionRoutes from './routes/contraction';
import bmiRoutes from './routes/bmi';
import fhrRoutes from './routes/fhr';
import emergencyRoutes from './routes/emergency';
import scheduleRoutes from './routes/schedule';
import dietRoutes from './routes/diet';
import chatRoutes from './routes/chat';
import ambulanceRoutes from './routes/ambulance';
import streakRoutes from './routes/streak';
import smsAlertRoutes from './routes/smsAlert';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req: Request, res: Response): void => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/profile', profileRoutes);
app.use('/api/kick', kickRoutes);
app.use('/api/contraction', contractionRoutes);
app.use('/api/bmi', bmiRoutes);
app.use('/api/fhr', fhrRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/diet', dietRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/ambulance', ambulanceRoutes);
app.use('/api/streak', streakRoutes);
app.use('/api/sms-alert', smsAlertRoutes);

// 404 handler
app.use((req: Request, res: Response, next: NextFunction): void => {
  res.status(404).json({ error: 'Not Found' });
});

// Error handler
app.use((err: any, req: Request, res: Response, next: NextFunction): void => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
