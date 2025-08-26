import React from 'react';
import { Recycle, Award, BarChart3, MapPin, Home } from 'lucide-react';

interface HeaderProps {
  currentView: string;
  onViewChange: (view: string) => void;
  totalPoints: number;
}

const Header: React.FC<HeaderProps> = ({ currentView, onViewChange, totalPoints }) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'rewards', label: 'Rewards', icon: Award },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'centers', label: 'Centers', icon: MapPin }
  ];

  return (
    <header className="bg-gradient-to-r from-green-600 to-blue-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <Recycle className="w-8 h-8 text-green-200" />
            <h1 className="text-xl font-bold">Smart Waste Segregation</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 flex items-center space-x-2">
              <Award className="w-5 h-5 text-yellow-300" />
              <span className="font-semibold">{totalPoints} Points</span>
            </div>
          </div>
        </div>
        
        <nav className="flex space-x-1 pb-4 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 whitespace-nowrap ${
                  currentView === item.id
                    ? 'bg-white/20 backdrop-blur-sm text-white'
                    : 'text-green-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default Header;