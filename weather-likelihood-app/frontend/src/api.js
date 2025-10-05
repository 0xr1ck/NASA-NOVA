import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export const queryWeatherData = async (location, date, variables, thresholds, useNASA = true) => {
  const response = await axios.post(`${API_BASE}/query`, {
    lat: location.lat,
    lon: location.lon,
    date: date,
    variables: variables,
    thresholds: thresholds,
    use_nasa: useNASA // Pass the flag
  });
  return response.data;
};

// Add health check
export const checkHealth = async () => {
  const response = await axios.get(`${API_BASE}/health`);
  return response.data;
};
