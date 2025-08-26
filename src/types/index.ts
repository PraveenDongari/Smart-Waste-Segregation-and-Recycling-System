export interface WastePrediction {
  id?: string;
  timestamp: number;
  wasteType: string;
  confidence: number;
  userId: string;
  category: 'biodegradable' | 'recyclable' | 'hazardous';
  points: number;
}

export interface UserProfile {
  id: string;
  totalPoints: number;
  badges: Badge[];
  totalClassifications: number;
  wasteBreakdown: {
    biodegradable: number;
    recyclable: number;
    hazardous: number;
  };
}

export interface Badge {
  id: string;
  name: string;
  emoji: string;
  pointsRequired: number;
  earned: boolean;
  earnedAt?: number;
}

export interface RecyclingCenter {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  types: string[];
  hours: string;
  phone?: string;
}

export interface APIResponse {
  success: boolean;
  label: string;
  confidence: number;
}