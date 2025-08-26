import React, { useState } from 'react';
import { Recycle, Sparkles, Target, TrendingUp } from 'lucide-react';
import ImageUpload from './ImageUpload';
import ClassificationResult from './ClassificationResult';
import { classifyWaste, getWasteCategory, getCategoryPoints, getDisposalTips } from '../utils/api';
import { savePrediction, getCurrentUserId } from '../utils/firebase';
import { WastePrediction } from '../types';

interface HomeViewProps {
  onPointsUpdate: () => void;
}

const HomeView: React.FC<HomeViewProps> = ({ onPointsUpdate }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{
    prediction: WastePrediction;
    disposalTip: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      // Call the API
      const apiResponse = await classifyWaste(file);
      
      if (apiResponse.success) {
        const category = getWasteCategory(apiResponse.label);
        const points = getCategoryPoints(category);
        const disposalTip = getDisposalTips(category);
        
        const prediction: WastePrediction = {
          timestamp: Date.now(),
          wasteType: apiResponse.label,
          confidence: apiResponse.confidence,
          userId: getCurrentUserId(),
          category,
          points
        };

        // Save to Firebase
        try {
          await savePrediction(prediction);
        } catch (firebaseError) {
          console.error('Firebase save error:', firebaseError);
          // Continue with UI update even if Firebase fails
        }
        
        // Update UI
        setResult({ prediction, disposalTip });
        onPointsUpdate();
      } else {
        setError('Failed to classify the image. Please try again.');
      }
    } catch (err) {
      console.error('Classification error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while processing the image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleNewClassification = () => {
    setResult(null);
    setError(null);
  };

  if (result) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <ClassificationResult
          prediction={result.prediction}
          disposalTip={result.disposalTip}
          onNewClassification={handleNewClassification}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-400 to-blue-500 rounded-full mb-6">
          <Recycle className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Smart Waste Segregation System
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Upload an image of your waste item and let our AI help you classify it properly. 
          Earn points and contribute to a cleaner environment!
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 text-center hover:shadow-xl transition-all duration-200">
          <div className="bg-gradient-to-br from-green-400 to-green-600 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">AI-Powered Classification</h3>
          <p className="text-gray-600 text-sm">Advanced machine learning technology accurately identifies waste types with high confidence.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 text-center hover:shadow-xl transition-all duration-200">
          <div className="bg-gradient-to-br from-blue-400 to-blue-600 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Target className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Earn Rewards</h3>
          <p className="text-gray-600 text-sm">Get points for every item classified and unlock badges as you progress in your eco-journey.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 text-center hover:shadow-xl transition-all duration-200">
          <div className="bg-gradient-to-br from-purple-400 to-purple-600 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Track Impact</h3>
          <p className="text-gray-600 text-sm">Monitor your environmental impact with detailed analytics and see how you're making a difference.</p>
        </div>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
          Classify Your Waste Item
        </h2>
        
        <ImageUpload
          onImageSelect={handleImageSelect}
          isProcessing={isProcessing}
        />
        
        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-red-800">
              <span className="font-medium">Error:</span>
              <span>{error}</span>
            </div>
          </div>
        )}
      </div>

      {/* How it Works */}
      <div className="mt-16 bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-8 border border-green-200">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-2xl font-bold text-green-600">1</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Upload Image</h3>
            <p className="text-gray-600 text-sm">Take or upload a photo of your waste item</p>
          </div>

          <div className="text-center">
            <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-2xl font-bold text-blue-600">2</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">AI Analysis</h3>
            <p className="text-gray-600 text-sm">Our AI analyzes and classifies the waste type</p>
          </div>

          <div className="text-center">
            <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-2xl font-bold text-purple-600">3</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Get Results</h3>
            <p className="text-gray-600 text-sm">Receive category and disposal guidelines</p>
          </div>

          <div className="text-center">
            <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-2xl font-bold text-orange-600">4</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Earn Rewards</h3>
            <p className="text-gray-600 text-sm">Collect points and unlock achievements</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeView;