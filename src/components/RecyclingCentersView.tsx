import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Phone, Clock, Search, Filter } from 'lucide-react';
import { RecyclingCenter } from '../types';

const RecyclingCentersView: React.FC = () => {
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [loading, setLoading] = useState(false);

  // Mock recycling centers data
  const mockCenters: RecyclingCenter[] = [
    {
      id: '1',
      name: 'GreenTech Recycling Center',
      address: '123 Eco Street, Green City, GC 12345',
      lat: 40.7128,
      lng: -74.0060,
      types: ['plastic', 'glass', 'metal', 'paper'],
      hours: '8:00 AM - 6:00 PM',
      phone: '+1 (555) 123-4567'
    },
    {
      id: '2',
      name: 'Electronic Waste Solutions',
      address: '456 Tech Avenue, Digital District, DD 67890',
      lat: 40.7589,
      lng: -73.9851,
      types: ['electronics', 'batteries'],
      hours: '9:00 AM - 5:00 PM',
      phone: '+1 (555) 987-6543'
    },
    {
      id: '3',
      name: 'Community Recycling Hub',
      address: '789 Community Road, Neighborville, NV 11111',
      lat: 40.6892,
      lng: -74.0445,
      types: ['plastic', 'glass', 'metal', 'paper', 'organic'],
      hours: '7:00 AM - 8:00 PM',
      phone: '+1 (555) 456-7890'
    },
    {
      id: '4',
      name: 'Hazardous Waste Facility',
      address: '321 Safety Boulevard, Secure Zone, SZ 22222',
      lat: 40.7505,
      lng: -73.9934,
      types: ['hazardous', 'batteries', 'chemicals'],
      hours: '10:00 AM - 4:00 PM',
      phone: '+1 (555) 321-6540'
    }
  ];

  useEffect(() => {
    setCenters(mockCenters);
  }, []);

  const getUserLocation = () => {
    setLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setLoading(false);
        }
      );
    } else {
      setLoading(false);
      alert('Geolocation is not supported by this browser.');
    }
  };

  const calculateDistance = (center: RecyclingCenter): number => {
    if (!userLocation) return 0;
    
    const R = 6371; // Earth's radius in kilometers
    const dLat = (center.lat - userLocation.lat) * Math.PI / 180;
    const dLng = (center.lng - userLocation.lng) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(userLocation.lat * Math.PI / 180) * Math.cos(center.lat * Math.PI / 180) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    return Math.round(distance * 10) / 10; // Round to 1 decimal place
  };

  const filteredCenters = centers
    .filter(center => 
      center.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      center.address.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter(center => 
      selectedType === 'all' || center.types.includes(selectedType)
    )
    .sort((a, b) => {
      if (userLocation) {
        return calculateDistance(a) - calculateDistance(b);
      }
      return 0;
    });

  const wasteTypes = ['all', 'plastic', 'glass', 'metal', 'paper', 'electronics', 'batteries', 'hazardous', 'organic', 'chemicals'];

  const getTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      plastic: 'bg-blue-100 text-blue-800',
      glass: 'bg-green-100 text-green-800',
      metal: 'bg-gray-100 text-gray-800',
      paper: 'bg-yellow-100 text-yellow-800',
      electronics: 'bg-purple-100 text-purple-800',
      batteries: 'bg-orange-100 text-orange-800',
      hazardous: 'bg-red-100 text-red-800',
      organic: 'bg-emerald-100 text-emerald-800',
      chemicals: 'bg-pink-100 text-pink-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Nearby Recycling Centers</h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Find the nearest recycling centers in your area. Properly dispose of your waste and contribute to a cleaner environment.
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search centers or addresses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
            >
              {wasteTypes.map(type => (
                <option key={type} value={type}>
                  {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Location Button */}
          <button
            onClick={getUserLocation}
            disabled={loading}
            className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-2 rounded-lg font-medium flex items-center space-x-2 hover:from-green-600 hover:to-blue-600 transition-all duration-200 disabled:opacity-50"
          >
            <Navigation className="w-5 h-5" />
            <span>{loading ? 'Getting Location...' : 'Use My Location'}</span>
          </button>
        </div>

        {userLocation && (
          <div className="mt-4 flex items-center space-x-2 text-sm text-green-600">
            <MapPin className="w-4 h-4" />
            <span>Location detected - showing centers sorted by distance</span>
          </div>
        )}
      </div>

      {/* Centers List */}
      <div className="space-y-4">
        {filteredCenters.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
            <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Centers Found</h3>
            <p className="text-gray-600">Try adjusting your search criteria or location.</p>
          </div>
        ) : (
          filteredCenters.map((center) => (
            <div key={center.id} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-200">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-bold text-gray-900">{center.name}</h3>
                    {userLocation && (
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                        {calculateDistance(center)} km away
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <MapPin className="w-5 h-5" />
                      <span>{center.address}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Clock className="w-5 h-5" />
                      <span>{center.hours}</span>
                    </div>
                    
                    {center.phone && (
                      <div className="flex items-center space-x-2 text-gray-600">
                        <Phone className="w-5 h-5" />
                        <a href={`tel:${center.phone}`} className="hover:text-blue-600 transition-colors">
                          {center.phone}
                        </a>
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Accepted Waste Types:</p>
                    <div className="flex flex-wrap gap-2">
                      {center.types.map((type) => (
                        <span
                          key={type}
                          className={`px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(type)}`}
                        >
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-2">
                  <button
                    onClick={() => window.open(`https://maps.google.com/maps?daddr=${center.address}`, '_blank')}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>Directions</span>
                  </button>
                  
                  {center.phone && (
                    <button
                      onClick={() => window.open(`tel:${center.phone}`, '_blank')}
                      className="bg-gradient-to-r from-green-500 to-teal-500 text-white px-4 py-2 rounded-lg font-medium hover:from-green-600 hover:to-teal-600 transition-all duration-200 flex items-center justify-center space-x-2"
                    >
                      <Phone className="w-4 h-4" />
                      <span>Call</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Tips */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">💡 Recycling Tips</h3>
        <ul className="space-y-2 text-gray-700">
          <li className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>Clean containers before recycling to avoid contamination</span>
          </li>
          <li className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            <span>Separate different materials (plastic, glass, metal) properly</span>
          </li>
          <li className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
            <span>Call ahead for hazardous waste to confirm acceptance and procedures</span>
          </li>
          <li className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
            <span>Bring electronics to specialized e-waste centers for proper disposal</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default RecyclingCentersView;