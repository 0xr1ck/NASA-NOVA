import React, { useState, useEffect } from 'react';
import Map from './components/Map';
import DateSelector from './components/DateSelector';
import VariableSelector from './components/VariableSelector';
import ResultsDisplay from './components/ResultsDisplay';
import ExportButton from './components/ExportButton';
import { queryWeatherData, checkHealth } from './api';

function App() {
  const [location, setLocation] = useState({ lat: 51.5, lon: -0.1 });
  const [date, setDate] = useState('2025-07-15');
  const [variables, setVariables] = useState(['temperature', 'precipitation']);
  const [thresholds, setThresholds] = useState({
    temperature: 30,
    precipitation: 10,
    wind_speed: 15,
    humidity: 80
  });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [useNASA, setUseNASA] = useState(true); // State for NASA toggle
  const [apiStatus, setApiStatus] = useState('checking'); // State for API health

  // Check backend health on mount
  useEffect(() => {
    const check = async () => {
      try {
        await checkHealth();
        setApiStatus('connected');
      } catch (err) {
        console.error("Backend health check failed:", err);
        setApiStatus('error');
      }
    };
    check();
  }, []);

  const handleQuery = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await queryWeatherData(location, date, variables, thresholds, useNASA); // Pass useNASA flag
      setResults(data);
    } catch (error) {
      console.error('Query failed:', error);
      setError(error.response?.data?.error || 'Failed to fetch weather data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-900 text-white p-6 shadow-lg">
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold">Will It Rain On My Parade?</h1>
          <p className="text-blue-200 mt-2">NASA Space Apps Challenge 2025</p>
          <div className="mt-3 flex items-center gap-4">
            <div className={`px-3 py-1 rounded-full text-sm ${
              apiStatus === 'connected' ? 'bg-green-500' : apiStatus === 'error' ? 'bg-red-500' : 'bg-yellow-500'
            }`}>
              {apiStatus === 'connected' ? '✓ API Connected' : apiStatus === 'error' ? '✗ API Error' : 'Connecting...'}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-2">Location</h2>
              <Map onLocationChange={setLocation} location={location} />
              <div className="mt-2 text-sm text-gray-600">
                Selected: {location.lat.toFixed(3)}°, {location.lon.toFixed(3)}°
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <DateSelector date={date} onChange={setDate} />
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <VariableSelector
                variables={variables}
                thresholds={thresholds}
                onVariablesChange={setVariables}
                onThresholdsChange={setThresholds}
              />
            </div>

             <div className="bg-white rounded-lg shadow p-6">
                <label className="flex items-center space-x-2 mb-4">
                    <input
                        type="checkbox"
                        checked={useNASA}
                        onChange={(e) => setUseNASA(e.target.checked)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                    <span className="font-medium">Use Real NASA Data (Live API)</span>
                </label>

                <button
                  onClick={handleQuery}
                  disabled={loading || variables.length === 0}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      {useNASA ? 'Fetching NASA Data...' : 'Calculating...'}
                    </span>
                  ) : 'Get Weather Likelihood'}
                </button>

                {error && (
                  <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {error}
                  </div>
                )}
             </div>

          </div>

          {/* Right Panel - Results */}
          <div>
            {results ? (
              <div>
                <ResultsDisplay results={results} />
                <ExportButton results={results} location={location} date={date} />
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-6 h-full flex items-center justify-center text-gray-500">
                <p>Run an analysis to see results here.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
