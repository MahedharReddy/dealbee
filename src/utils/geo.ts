import { CityData } from '../types';

export const INDIAN_CITIES: CityData[] = [
  {
    name: 'Mumbai',
    state: 'Maharashtra',
    lat: 19.0760,
    lng: 72.8777,
    popularAreas: ['Bandra West', 'Lower Parel', 'Kurla', 'Malad', 'Andheri West', 'Juhu', 'Colaba']
  },
  {
    name: 'Bengaluru',
    state: 'Karnataka',
    lat: 12.9716,
    lng: 77.5946,
    popularAreas: ['Koramangala', 'Indiranagar', 'Whitefield', 'MG Road', 'HSR Layout', 'Jayanagar', 'Malleshwaram']
  },
  {
    name: 'Delhi NCR',
    state: 'Delhi',
    lat: 28.6139,
    lng: 77.2090,
    popularAreas: ['Connaught Place', 'Saket', 'CyberHub Gurgaon', 'Noida Sector 18', 'Vasant Kunj', 'Khan Market']
  },
  {
    name: 'Hyderabad',
    state: 'Telangana',
    lat: 17.3850,
    lng: 78.4867,
    popularAreas: ['Banjara Hills', 'Jubilee Hills', 'Hitec City', 'Gachibowli', 'Madhapur', 'Kukatpally']
  },
  {
    name: 'Chennai',
    state: 'Tamil Nadu',
    lat: 13.0827,
    lng: 80.2707,
    popularAreas: ['T. Nagar', 'Anna Nagar', 'Velachery', 'Nungambakkam', 'Adyar', 'Alwarpet']
  },
  {
    name: 'Pune',
    state: 'Maharashtra',
    lat: 18.5204,
    lng: 73.8567,
    popularAreas: ['Viman Nagar', 'Koregaon Park', 'Aundh', 'FC Road', 'Baner', 'Kalyani Nagar']
  },
  {
    name: 'Kolkata',
    state: 'West Bengal',
    lat: 22.5726,
    lng: 88.3639,
    popularAreas: ['Park Street', 'Salt Lake', 'South City Mall', 'New Market', 'Ballygunge']
  },
  {
    name: 'Ahmedabad',
    state: 'Gujarat',
    lat: 23.0225,
    lng: 72.5714,
    popularAreas: ['SG Highway', 'Vastrapur', 'C.G. Road', 'Navrangpura', 'Prahlad Nagar']
  },
  {
    name: 'Jaipur',
    state: 'Rajasthan',
    lat: 26.9124,
    lng: 75.7873,
    popularAreas: ['Malviya Nagar', 'C-Scheme', 'MI Road', 'Vaishali Nagar', 'Raja Park']
  }
];

// Calculate Haversine distance in kilometers
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10; // 1 decimal place
}

// Format distance nicely
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    const meters = Math.round(distanceKm * 1000);
    return `${meters} m away`;
  }
  return `${distanceKm.toFixed(1)} km away`;
}

// Estimate travel time in minutes based on distance
// Uses an urban average: combination of walking (<1km) and city transit/vehicle (>=1km)
export function estimateTravelTime(distanceKm: number): {
  timeMinutes: number;
  label: string;
  mode: 'walk' | 'drive';
} {
  if (distanceKm <= 1.0) {
    // Walking average speed: 4.5 km/h -> ~13.3 mins per km
    const mins = Math.max(2, Math.round(distanceKm * 13.3));
    return {
      timeMinutes: mins,
      label: `${mins} min walk`,
      mode: 'walk'
    };
  } else {
    // City drive/auto speed average with traffic: ~20 km/h -> ~3 mins per km + 3 mins buffer
    const mins = Math.round(distanceKm * 3.2 + 3);
    return {
      timeMinutes: mins,
      label: `${mins} min drive`,
      mode: 'drive'
    };
  }
}

// Find closest city from coordinates
export function getClosestCity(lat: number, lng: number): CityData {
  let closest = INDIAN_CITIES[0];
  let minDistance = Infinity;

  for (const city of INDIAN_CITIES) {
    const dist = calculateDistanceKm(lat, lng, city.lat, city.lng);
    if (dist < minDistance) {
      minDistance = dist;
      closest = city;
    }
  }

  return closest;
}

// Open Google Maps directions directly
export function openGoogleMapsDirections(lat: number, lng: number, storeName: string) {
  const query = encodeURIComponent(`${storeName}, ${lat},${lng}`);
  const url = `https://www.google.com/maps/dir/?api=1&destination=${query}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}
