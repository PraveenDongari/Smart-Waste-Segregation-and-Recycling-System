import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { TrendingUp, Leaf, Recycle, Globe, Calendar } from 'lucide-react';
import { UserProfile, WastePrediction } from '../types';
import { getUserPredictions, getCurrentUserId } from '../utils/firebase';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface AnalyticsViewProps {
  userProfile: UserProfile | null;
}

const AnalyticsView: React.FC<AnalyticsViewProps> = ({ userProfile }) => {
  const [predictions, setPredictions] = useState<WastePrediction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPredictions = async () => {
      try {
        const userId = getCurrentUserId();
        const userPredictions = await getUserPredictions(userId);
        setPredictions(userPredictions);
      } catch (error) {
        console.error('Error loading predictions:', error);
      } finally {
        setLoading(false);
      }
    };

    loadPredictions();
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="text-center py-12">
          <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Analytics Yet</h2>
          <p className="text-gray-600">Start classifying waste items to see your impact!</p>
        </div>
      </div>
    );
  }

  // Calculate environmental impact (simplified estimations)
  const totalItems = userProfile.totalClassifications;
  const co2Saved = Math.round(totalItems * 0.5); // 0.5 kg CO2 per item
  const landfillReduced = Math.round(totalItems * 0.3); // 0.3 kg per item
  const treesSaved = Math.round(totalItems * 0.1); // 0.1 trees per item

  // Prepare chart data
  const wasteBreakdown = userProfile.wasteBreakdown;
  const pieData = {
    labels: ['Biodegradable', 'Recyclable', 'Hazardous'],
    datasets: [
      {
        data: [
          wasteBreakdown.biodegradable,
          wasteBreakdown.recyclable,
          wasteBreakdown.hazardous,
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderColor: [
          'rgb(34, 197, 94)',
          'rgb(59, 130, 246)',
          'rgb(239, 68, 68)',
        ],
        borderWidth: 2,
      },
    ],
  };

  // Monthly activity data (simplified)
  const monthlyData = predictions.reduce((acc: any, prediction) => {
    const month = new Date(prediction.timestamp).toLocaleDateString('en', { month: 'short' });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});

  const barData = {
    labels: Object.keys(monthlyData),
    datasets: [
      {
        label: 'Items Classified',
        data: Object.values(monthlyData),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Environmental Impact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-400 to-green-600 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 font-medium">CO₂ Saved</p>
              <p className="text-3xl font-bold">{co2Saved} kg</p>
            </div>
            <Globe className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 font-medium">Landfill Reduced</p>
              <p className="text-3xl font-bold">{landfillReduced} kg</p>
            </div>
            <Recycle className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 font-medium">Trees Equivalent</p>
              <p className="text-3xl font-bold">{treesSaved}</p>
            </div>
            <Leaf className="w-12 h-12 text-emerald-200" />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Waste Distribution Pie Chart */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <TrendingUp className="w-6 h-6 text-blue-500 mr-2" />
            Waste Distribution
          </h3>
          <div className="h-80">
            <Pie data={pieData} options={chartOptions} />
          </div>
        </div>

        {/* Monthly Activity Bar Chart */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Calendar className="w-6 h-6 text-green-500 mr-2" />
            Monthly Activity
          </h3>
          <div className="h-80">
            <Bar data={barData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Detailed Breakdown */}
      <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Detailed Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-green-50 rounded-xl">
            <div className="text-3xl mb-2">♻️</div>
            <h4 className="font-semibold text-gray-900">Biodegradable</h4>
            <p className="text-2xl font-bold text-green-600">{wasteBreakdown.biodegradable}</p>
            <p className="text-sm text-gray-600">2 points each</p>
          </div>

          <div className="text-center p-4 bg-blue-50 rounded-xl">
            <div className="text-3xl mb-2">🔄</div>
            <h4 className="font-semibold text-gray-900">Recyclable</h4>
            <p className="text-2xl font-bold text-blue-600">{wasteBreakdown.recyclable}</p>
            <p className="text-sm text-gray-600">5 points each</p>
          </div>

          <div className="text-center p-4 bg-red-50 rounded-xl">
            <div className="text-3xl mb-2">☣️</div>
            <h4 className="font-semibold text-gray-900">Hazardous</h4>
            <p className="text-2xl font-bold text-red-600">{wasteBreakdown.hazardous}</p>
            <p className="text-sm text-gray-600">10 points each</p>
          </div>
        </div>
      </div>

      {/* Environmental Message */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-2xl p-6">
        <div className="text-center">
          <div className="text-6xl mb-4">🌍</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Great Impact!</h3>
          <p className="text-gray-700 text-lg">
            By properly classifying {totalItems} waste items, you've contributed to a cleaner environment and 
            sustainable future. Every small action makes a big difference!
          </p>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsView;