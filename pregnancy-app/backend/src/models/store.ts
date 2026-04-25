export interface Profile {
  id: string; profileId: string; name: string; age: number;
  bloodGroup: string; lmpDate: string; dueDate: string;
  gravida: number; para: number; language: string;
  ashaName: string; ashaPhone: string;
  createdAt: string; updatedAt: string;
}
export interface KickEntry { id: string; profileId: string; timestamp: string; sessionId: string; }
export interface ContractionEntry { id: string; profileId: string; startTime: string; endTime: string; duration: number; interval: number; sessionId: string; }
export interface BmiEntry { id: string; profileId: string; weight: number; height: number; bmi: number; date: string; }
export interface FhrEntry { id: string; profileId: string; bpm: number; date: string; status: 'normal' | 'bradycardia' | 'tachycardia'; }
export interface EmergencyContact { id: string; profileId: string; name: string; phone: string; role: 'relative' | 'ambulance' | 'asha'; relationship?: string; }
export interface ChatMessage { id: string; profileId: string; role: 'user' | 'assistant'; content: string; timestamp: string; }
export interface DietLog { id: string; profileId: string; date: string; meal: string; foods: string[]; ironMg: number; calciumMg: number; folateMcg: number; }
export interface ScheduleItem { id: string; profileId: string; week: number; title: string; description: string; completed: boolean; appointmentDate?: string; }

export interface AmbulanceDriver {
  id: string;
  name: string;
  phone: string;
  vehicleNumber: string;
  latitude: number;
  longitude: number;
  isAvailable: boolean;
  registeredAt: string;
}

export interface AmbulanceAlert {
  id: string;
  driverId: string;
  profileId: string;
  latitude: number;
  longitude: number;
  status: 'pending' | 'accepted' | 'on_the_way' | 'reached';
  createdAt: string;
  acknowledgedAt?: string;
}

export const store = {
  profiles: new Map<string, Profile>(),
  kicks: new Map<string, KickEntry[]>(),
  contractions: new Map<string, ContractionEntry[]>(),
  bmi: new Map<string, BmiEntry[]>(),
  fhr: new Map<string, FhrEntry[]>(),
  emergency: new Map<string, EmergencyContact[]>(),
  chat: new Map<string, ChatMessage[]>(),
  diet: new Map<string, DietLog[]>(),
  schedule: new Map<string, ScheduleItem[]>(),
  ambulanceDrivers: new Map<string, AmbulanceDriver>(),
  ambulanceAlerts: new Map<string, AmbulanceAlert>(),
};

export function generateProfileId(): string {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `MCH-${year}-${rand}`;
}

// Seed demo ambulance drivers near Chennai
function seedDemoDrivers() {
  const drivers: AmbulanceDriver[] = [
    { id: 'drv1', name: 'Rajan Kumar', phone: '+919876543210', vehicleNumber: 'TN01AB1234', latitude: 13.0850, longitude: 80.2720, isAvailable: true, registeredAt: new Date().toISOString() },
    { id: 'drv2', name: 'Suresh Babu', phone: '+919876543211', vehicleNumber: 'TN01CD5678', latitude: 13.0800, longitude: 80.2680, isAvailable: true, registeredAt: new Date().toISOString() },
    { id: 'drv3', name: 'Murugan S', phone: '+919876543212', vehicleNumber: 'TN02EF9012', latitude: 13.0900, longitude: 80.2750, isAvailable: false, registeredAt: new Date().toISOString() },
  ];
  drivers.forEach(d => store.ambulanceDrivers.set(d.id, d));
}

seedDemoDrivers();
