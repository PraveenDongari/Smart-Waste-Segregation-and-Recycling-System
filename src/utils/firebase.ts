import { ref, push, set, get, onValue, off } from 'firebase/database';
import { database } from '../firebase/config';
import { WastePrediction, UserProfile, Badge } from '../types';

// Generate a simple user ID (in production, use Firebase Auth)
export const getCurrentUserId = (): string => {
  let userId = localStorage.getItem('wasteAppUserId');
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('wasteAppUserId', userId);
  }
  return userId;
};

export const initializeUserProfile = async (userId: string): Promise<UserProfile> => {
  const userRef = ref(database, `users/${userId}`);
  
  try {
    const snapshot = await get(userRef);
    if (!snapshot.exists()) {
      // Create initial profile
      const initialProfile: UserProfile = {
        id: userId,
        totalPoints: 0,
        badges: [],
        totalClassifications: 0,
        wasteBreakdown: {
          biodegradable: 0,
          recyclable: 0,
          hazardous: 0
        }
      };
      await set(userRef, initialProfile);
      return initialProfile;
    }
    return snapshot.val();
  } catch (error) {
    console.error('Error initializing user profile:', error);
    // Return default profile if Firebase fails
    return {
      id: userId,
      totalPoints: 0,
      badges: [],
      totalClassifications: 0,
      wasteBreakdown: {
        biodegradable: 0,
        recyclable: 0,
        hazardous: 0
      }
    };
  }
};

export const savePrediction = async (prediction: Omit<WastePrediction, 'id'>): Promise<string> => {
  try {
    const predictionsRef = ref(database, 'predictions');
    const newPredictionRef = push(predictionsRef);
    
    await set(newPredictionRef, {
      ...prediction,
      timestamp: Date.now()
    });
    
    // Update user profile
    await updateUserProfile(prediction.userId, prediction.points, prediction.category);
    
    return newPredictionRef.key!;
  } catch (error) {
    console.error('Error saving prediction:', error);
    throw error;
  }
};

export const updateUserProfile = async (userId: string, pointsToAdd: number, category: 'biodegradable' | 'recyclable' | 'hazardous') => {
  const userRef = ref(database, `users/${userId}`);
  
  try {
    const snapshot = await get(userRef);
    const currentProfile: UserProfile = snapshot.val() || {
      id: userId,
      totalPoints: 0,
      badges: [],
      totalClassifications: 0,
      wasteBreakdown: {
        biodegradable: 0,
        recyclable: 0,
        hazardous: 0
      }
    };

    const updatedProfile: UserProfile = {
      ...currentProfile,
      totalPoints: currentProfile.totalPoints + pointsToAdd,
      totalClassifications: currentProfile.totalClassifications + 1,
      wasteBreakdown: {
        ...currentProfile.wasteBreakdown,
        [category]: currentProfile.wasteBreakdown[category] + 1
      }
    };

    // Check for new badges
    updatedProfile.badges = checkForNewBadges(updatedProfile.totalPoints, currentProfile.badges);

    await set(userRef, updatedProfile);
  } catch (error) {
    console.error('Error updating user profile:', error);
  }
};

export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const userRef = ref(database, `users/${userId}`);
  const snapshot = await get(userRef);
  return snapshot.val();
};

export const subscribeToUserProfile = (userId: string, callback: (profile: UserProfile | null) => void) => {
  const userRef = ref(database, `users/${userId}`);
  
  const unsubscribe = onValue(userRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val());
    } else {
      // Initialize profile if it doesn't exist
      initializeUserProfile(userId).then(profile => {
        callback(profile);
      });
    }
  }, (error) => {
    console.error('Firebase subscription error:', error);
    // Provide fallback data
    callback({
      id: userId,
      totalPoints: 0,
      badges: [],
      totalClassifications: 0,
      wasteBreakdown: {
        biodegradable: 0,
        recyclable: 0,
        hazardous: 0
      }
    });
  });
  
  return () => off(userRef);
};

export const getUserPredictions = async (userId: string): Promise<WastePrediction[]> => {
  const predictionsRef = ref(database, 'predictions');
  const snapshot = await get(predictionsRef);
  const allPredictions = snapshot.val() || {};
  
  return Object.entries(allPredictions)
    .filter(([_, prediction]: [string, any]) => prediction.userId === userId)
    .map(([id, prediction]: [string, any]) => ({ id, ...prediction }));
};

const checkForNewBadges = (totalPoints: number, currentBadges: Badge[]): Badge[] => {
  const availableBadges: Badge[] = [
    { id: 'bronze', name: 'Bronze Recycler', emoji: '🥉', pointsRequired: 50, earned: false },
    { id: 'silver', name: 'Silver Recycler', emoji: '🥈', pointsRequired: 100, earned: false },
    { id: 'gold', name: 'Gold Recycler', emoji: '🥇', pointsRequired: 200, earned: false },
    { id: 'platinum', name: 'Platinum Recycler', emoji: '💎', pointsRequired: 500, earned: false },
    { id: 'eco_warrior', name: 'Eco Warrior', emoji: '🌱', pointsRequired: 1000, earned: false }
  ];

  const earnedBadgeIds = currentBadges.map(b => b.id);
  const newBadges = [...currentBadges];

  availableBadges.forEach(badge => {
    if (totalPoints >= badge.pointsRequired && !earnedBadgeIds.includes(badge.id)) {
      newBadges.push({
        ...badge,
        earned: true,
        earnedAt: Date.now()
      });
    }
  });

  return newBadges;
};