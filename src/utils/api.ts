import axios from 'axios';
import { APIResponse } from '../types';

const API_BASE_URL = 'https://our-api-wfha.onrender.com';

export const classifyWaste = async (imageFile: File): Promise<APIResponse> => {
  const formData = new FormData();
  formData.append('file', imageFile);

  try {
    const response = await axios.post(`${API_BASE_URL}/predict`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000, // 30 second timeout
    });
    
    return response.data;
  } catch (error) {
    console.error('Error classifying waste:', error);
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('Request timeout. Please check your internet connection and try again.');
      } else if (error.response) {
        throw new Error(`Server error: ${error.response.status}. Please try again later.`);
      } else if (error.request) {
        throw new Error('Network error. Please check your internet connection.');
      }
    }
    throw new Error('Failed to classify waste. Please try again.');
  }
};

export const getWasteCategory = (label: string): 'biodegradable' | 'recyclable' | 'hazardous' => {
  const biodegradable = ['organic', 'food', 'biodegradable', 'compost'];
  const hazardous = ['battery', 'electronics', 'chemical', 'hazardous', 'toxic'];
  
  const lowercaseLabel = label.toLowerCase();
  
  if (biodegradable.some(keyword => lowercaseLabel.includes(keyword))) {
    return 'biodegradable';
  } else if (hazardous.some(keyword => lowercaseLabel.includes(keyword))) {
    return 'hazardous';
  } else {
    return 'recyclable';
  }
};

export const getCategoryPoints = (category: 'biodegradable' | 'recyclable' | 'hazardous'): number => {
  switch (category) {
    case 'biodegradable': return 2;
    case 'recyclable': return 5;
    case 'hazardous': return 10;
    default: return 1;
  }
};

export const getDisposalTips = (category: 'biodegradable' | 'recyclable' | 'hazardous'): string => {
  switch (category) {
    case 'biodegradable':
      return 'Compost this item or dispose in organic waste bins. It will naturally decompose and enrich the soil.';
    case 'recyclable':
      return 'Clean and sort this item before placing in recycling bins. Help reduce landfill waste!';
    case 'hazardous':
      return 'Take to specialized hazardous waste collection center. Never dispose in regular trash or recycling.';
    default:
      return 'Please dispose responsibly according to local guidelines.';
  }
};