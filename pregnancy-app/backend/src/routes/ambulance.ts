import { Request, Response, Router } from 'express';
import { store, AmbulanceDriver, AmbulanceAlert } from '../models/store';

const router = Router();

function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// POST /ambulance/register
router.post('/register', (req: Request, res: Response): void => {
  try {
    const { name, phone, vehicleNumber, latitude, longitude } = req.body;
    if (!name || !phone || !vehicleNumber || latitude === undefined || longitude === undefined) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }
    const driver: AmbulanceDriver = {
      id: Math.random().toString(36).substring(2, 9),
      name, phone, vehicleNumber,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      isAvailable: true,
      registeredAt: new Date().toISOString(),
    };
    store.ambulanceDrivers.set(driver.id, driver);
    res.status(201).json(driver);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /ambulance/nearby?lat=&lon=&radiusKm=
router.get('/nearby', (req: Request, res: Response): void => {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lon = parseFloat(req.query.lon as string);
    const radiusKm = parseFloat((req.query.radiusKm as string) || '2');

    if (isNaN(lat) || isNaN(lon)) {
      res.status(400).json({ error: 'lat and lon are required' });
      return;
    }

    const nearby = Array.from(store.ambulanceDrivers.values())
      .map(d => ({ ...d, distanceKm: parseFloat(getDistanceKm(lat, lon, d.latitude, d.longitude).toFixed(2)) }))
      .filter(d => d.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    res.json(nearby);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /ambulance/alert
router.post('/alert', (req: Request, res: Response): void => {
  try {
    const { profileId, latitude, longitude } = req.body;
    if (!profileId || latitude === undefined || longitude === undefined) {
      res.status(400).json({ error: 'profileId, latitude, longitude required' });
      return;
    }

    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);

    // Find nearest available driver within 2km
    const nearbyDrivers = Array.from(store.ambulanceDrivers.values())
      .filter(d => d.isAvailable)
      .map(d => ({ ...d, distanceKm: getDistanceKm(lat, lon, d.latitude, d.longitude) }))
      .filter(d => d.distanceKm <= 2)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    const alerts: AmbulanceAlert[] = nearbyDrivers.map(d => ({
      id: Math.random().toString(36).substring(2, 9),
      driverId: d.id,
      profileId,
      latitude: lat,
      longitude: lon,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }));

    alerts.forEach(a => store.ambulanceAlerts.set(a.id, a));

    res.status(201).json({ alerts, driversNotified: alerts.length });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /ambulance/acknowledge
router.post('/acknowledge', (req: Request, res: Response): void => {
  try {
    const { alertId, driverId, status } = req.body;
    if (!alertId || !driverId || !status) {
      res.status(400).json({ error: 'alertId, driverId, status required' });
      return;
    }

    const alert = store.ambulanceAlerts.get(alertId);
    if (!alert) {
      res.status(404).json({ error: 'Alert not found' });
      return;
    }

    const updated: AmbulanceAlert = {
      ...alert,
      status,
      acknowledgedAt: new Date().toISOString(),
    };
    store.ambulanceAlerts.set(alertId, updated);

    // Mark driver as unavailable if accepted
    if (status === 'accepted') {
      const driver = store.ambulanceDrivers.get(driverId);
      if (driver) store.ambulanceDrivers.set(driverId, { ...driver, isAvailable: false });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /ambulance/alerts/:profileId
router.get('/alerts/:profileId', (req: Request, res: Response): void => {
  try {
    const profileId = req.params.profileId as string;
    const alerts = Array.from(store.ambulanceAlerts.values())
      .filter(a => a.profileId === profileId)
      .map(a => {
        const driver = store.ambulanceDrivers.get(a.driverId);
        return { ...a, driver };
      });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
