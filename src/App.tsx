import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import HomeView from './components/HomeView';
import RewardsView from './components/RewardsView';
import AnalyticsView from './components/AnalyticsView';
import RecyclingCentersView from './components/RecyclingCentersView';
import { UserProfile } from './types';
import { subscribeToUserProfile, getCurrentUserId, initializeUserProfile } from './utils/firebase';

function App() {
  const [currentView, setCurrentView] = useState('home');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const userId = getCurrentUserId();
        
        // Initialize user profile first
        const profile = await initializeUserProfile(userId);
        setUserProfile(profile);
        setLoading(false);
        
        // Then set up real-time subscription
        const unsubscribe = subscribeToUserProfile(userId, (updatedProfile) => {
          if (updatedProfile) {
            setUserProfile(updatedProfile);
          }
        });
        
        return unsubscribe;
      } catch (error) {
        console.error('Error initializing app:', error);
        // Set default profile and stop loading
        const userId = getCurrentUserId();
        setUserProfile({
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
        setLoading(false);
      }
    };

    let unsubscribe: (() => void) | undefined;
    
    initializeApp().then((unsub) => {
      unsubscribe = unsub;
    });
    
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const handlePointsUpdate = () => {
    // This will trigger the Firebase subscription to update the profile
    // The effect above will handle the actual update
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'home':
        return <HomeView onPointsUpdate={handlePointsUpdate} />;
      case 'rewards':
        return <RewardsView userProfile={userProfile} />;
      case 'analytics':
        return <AnalyticsView userProfile={userProfile} />;
      case 'centers':
        return <RecyclingCentersView />;
      default:
        return <HomeView onPointsUpdate={handlePointsUpdate} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <Header
        currentView={currentView}
        onViewChange={setCurrentView}
        totalPoints={userProfile?.totalPoints || 0}
      />
      <main>
        {renderCurrentView()}
      </main>
    </div>
  );
}

export default App;