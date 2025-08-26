import React from 'react';
import { Trophy, Award, Star, Target, Calendar, TrendingUp } from 'lucide-react';
import { UserProfile, Badge } from '../types';

interface RewardsViewProps {
  userProfile: UserProfile | null;
}

const RewardsView: React.FC<RewardsViewProps> = ({ userProfile }) => {
  if (!userProfile) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-12">
          <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Data Yet</h2>
          <p className="text-gray-600">Start classifying waste items to earn rewards!</p>
        </div>
      </div>
    );
  }

  const availableBadges: Badge[] = [
    { id: 'bronze', name: 'Bronze Recycler', emoji: '🥉', pointsRequired: 50, earned: false },
    { id: 'silver', name: 'Silver Recycler', emoji: '🥈', pointsRequired: 100, earned: false },
    { id: 'gold', name: 'Gold Recycler', emoji: '🥇', pointsRequired: 200, earned: false },
    { id: 'platinum', name: 'Platinum Recycler', emoji: '💎', pointsRequired: 500, earned: false },
    { id: 'eco_warrior', name: 'Eco Warrior', emoji: '🌱', pointsRequired: 1000, earned: false }
  ];

  const earnedBadgeIds = userProfile.badges?.map(b => b.id) || [];

  const getProgressToNext = () => {
    const nextBadge = availableBadges.find(badge => 
      userProfile.totalPoints < badge.pointsRequired && !earnedBadgeIds.includes(badge.id)
    );
    
    if (!nextBadge) return null;
    
    const progress = (userProfile.totalPoints / nextBadge.pointsRequired) * 100;
    const remaining = nextBadge.pointsRequired - userProfile.totalPoints;
    
    return { badge: nextBadge, progress, remaining };
  };

  const nextBadgeProgress = getProgressToNext();

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-yellow-400 to-orange-500 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 font-medium">Total Points</p>
              <p className="text-3xl font-bold">{userProfile.totalPoints}</p>
            </div>
            <Trophy className="w-12 h-12 text-yellow-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-purple-600 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 font-medium">Items Classified</p>
              <p className="text-3xl font-bold">{userProfile.totalClassifications}</p>
            </div>
            <Target className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-teal-600 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 font-medium">Badges Earned</p>
              <p className="text-3xl font-bold">{userProfile.badges?.length || 0}</p>
            </div>
            <Award className="w-12 h-12 text-green-200" />
          </div>
        </div>
      </div>

      {/* Next Badge Progress */}
      {nextBadgeProgress && (
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="w-6 h-6 text-blue-500 mr-2" />
            Next Achievement
          </h3>
          <div className="flex items-center space-x-4">
            <div className="text-4xl">{nextBadgeProgress.badge.emoji}</div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900">{nextBadgeProgress.badge.name}</h4>
              <p className="text-gray-600 text-sm mb-2">
                {nextBadgeProgress.remaining} more points needed
              </p>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="h-3 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-1000"
                  style={{ width: `${nextBadgeProgress.progress}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {nextBadgeProgress.progress.toFixed(1)}% complete
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Earned Badges */}
      {userProfile.badges && userProfile.badges.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Star className="w-6 h-6 text-yellow-500 mr-2" />
            Earned Badges
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {userProfile.badges.map((badge) => (
              <div
                key={badge.id}
                className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4 text-center transform hover:scale-105 transition-all duration-200"
              >
                <div className="text-4xl mb-2">{badge.emoji}</div>
                <h4 className="font-semibold text-gray-900">{badge.name}</h4>
                <p className="text-sm text-gray-600">
                  {badge.pointsRequired} points required
                </p>
                {badge.earnedAt && (
                  <p className="text-xs text-gray-500 mt-2 flex items-center justify-center">
                    <Calendar className="w-3 h-3 mr-1" />
                    {new Date(badge.earnedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Badges */}
      <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
        <h3 className="text-xl font-bold text-gray-900 mb-6">All Achievements</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {availableBadges.map((badge) => {
            const isEarned = earnedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`border rounded-xl p-4 text-center transition-all duration-200 ${
                  isEarned
                    ? 'bg-gradient-to-br from-green-50 to-blue-50 border-green-200'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className={`text-4xl mb-2 ${!isEarned && 'grayscale opacity-50'}`}>
                  {badge.emoji}
                </div>
                <h4 className="font-semibold text-gray-900">{badge.name}</h4>
                <p className="text-sm text-gray-600">
                  {badge.pointsRequired} points required
                </p>
                {isEarned && (
                  <div className="mt-2 inline-flex items-center space-x-1 bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                    <Award className="w-3 h-3" />
                    <span>Earned</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RewardsView;