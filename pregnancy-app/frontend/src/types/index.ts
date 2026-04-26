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
  id: string; name: string; phone: string; vehicleNumber: string;
  latitude: number; longitude: number; isAvailable: boolean;
  distanceKm?: number;
}

export interface AmbulanceAlert {
  id: string; driverId: string; profileId: string;
  latitude: number; longitude: number;
  status: 'pending' | 'accepted' | 'on_the_way' | 'reached';
  createdAt: string; acknowledgedAt?: string;
  driver?: AmbulanceDriver;
}

export type TabId = 'home' | 'tracker' | 'health' | 'reports' | 'profile';

export type AlertType = 'emergency' | 'reminder' | 'risk';

export interface SmsAlertResult {
  phone: string;
  success: boolean;
  rateLimited?: boolean;
  error?: string;
}

export interface SmsAlertResponse {
  success: boolean;
  devMode: boolean;
  alertId: string;
  recipientsNotified: number;
  totalRecipients: number;
  results: SmsAlertResult[];
}

export interface AlertLog {
  id: string;
  profileId: string;
  alertType: AlertType;
  recipients: string[];
  sentAt: string;
  results: { phone: string; success: boolean; error?: string }[];
}
