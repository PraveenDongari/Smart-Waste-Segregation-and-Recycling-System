import React from 'react';
import { CheckCircle, Recycle, AlertTriangle, Leaf, Sparkles } from 'lucide-react';
import { WastePrediction } from '../types';

interface ClassificationResultProps {
  prediction: WastePrediction;
  disposalTip: string;
  onNewClassification: () => void;
}

const ClassificationResult: React.FC<ClassificationResultProps> = ({
  prediction,
  disposalTip,
  onNewClassification
}) => {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'biodegradable': return <Leaf className="w-8 h-8 text-green-600" />;
      case 'recyclable': return <Recycle className="w-8 h-8 text-blue-600" />;
      case 'hazardous': return <AlertTriangle className="w-8 h-8 text-red-600" />;
      default: return <CheckCircle className="w-8 h-8 text-gray-600" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'biodegradable': return 'from-green-500 to-green-600';
      case 'recyclable': return 'from-blue-500 to-blue-600';
      case 'hazardous': return 'from-red-500 to-red-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getCategoryEmoji = (category: string) => {
    switch (category) {
      case 'biodegradable': return '♻️';
      case 'recyclable': return '🔄';
      case 'hazardous': return '☣️';
      default: return '🗑️';
    }
  };

  return (
    <div className="space-y-6">
      {/* Success Animation */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-400 to-blue-500 rounded-full mb-4 animate-bounce">
          <CheckCircle className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Classification Complete!</h2>
        <div className="flex items-center justify-center space-x-2 text-lg">
          <Sparkles className="w-5 h-5 text-yellow-500" />
          <span className="font-semibold text-green-600">+{prediction.points} Points Earned!</span>
          <Sparkles className="w-5 h-5 text-yellow-500" />
        </div>
      </div>

      {/* Results Card */}
      <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-4">
            {getCategoryIcon(prediction.category)}
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            {prediction.wasteType.toUpperCase()}
          </h3>
          <div className={`inline-flex items-center space-x-2 bg-gradient-to-r ${getCategoryColor(prediction.category)} text-white px-4 py-2 rounded-full`}>
            <span className="text-lg">{getCategoryEmoji(prediction.category)}</span>
            <span className="font-semibold">
              {prediction.category.charAt(0).toUpperCase() + prediction.category.slice(1)}
            </span>
          </div>
        </div>

        {/* Confidence Score */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Confidence</span>
            <span className="text-sm font-semibold text-gray-900">{prediction.confidence.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full bg-gradient-to-r ${getCategoryColor(prediction.category)} transition-all duration-1000`}
              style={{ width: `${prediction.confidence}%` }}
            ></div>
          </div>
        </div>

        {/* Disposal Tips */}
        <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-4 border border-blue-100">
          <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
            <AlertTriangle className="w-5 h-5 text-blue-600 mr-2" />
            Disposal Guidelines
          </h4>
          <p className="text-gray-700 text-sm leading-relaxed">{disposalTip}</p>
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={onNewClassification}
        className="w-full bg-gradient-to-r from-green-500 to-blue-500 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-green-600 hover:to-blue-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
      >
        Classify Another Item
      </button>
    </div>
  );
};

export default ClassificationResult;