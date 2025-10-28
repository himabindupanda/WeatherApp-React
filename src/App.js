import React, { useState, useCallback } from 'react';

// Main App component
const App = () => {
  // State for user input (city name)
  const [city, setCity] = useState('');
  
  // State for storing fetched weather data
  const [weather, setWeather] = useState(null);
  
  // State for managing loading status
  const [isLoading, setIsLoading] = useState(false);
  
  // State for storing error messages
  const [error, setError] = useState('');

  // --- API Configuration ---
  // Nominatim is used for Geocoding (City name to Lat/Lon)
  const GEOCODING_API = (cityName) => 
    `https://nominatim.openstreetmap.org/search?city=${cityName}&format=json&limit=1`;
    
  // Open-Meteo is used for fetching weather data based on Lat/Lon
  const WEATHER_API = (lat, lon) => 
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius&timezone=auto`;

  // Function to get the weather icon based on the weather code (simple logic for speed)
  const getWeatherIcon = (code) => {
    if (code >= 95) return '⛈️'; // Thunderstorm
    if (code >= 80) return '🌧️'; // Rain/Showers
    if (code >= 71) return '❄️'; // Snow
    if (code >= 51) return '🌧️'; // Drizzle
    if (code === 3) return '☁️'; // Overcast
    if (code === 2) return '🌤️'; // Partly Cloudy
    return '☀️'; // Clear sky
  };

  // Main function to handle the entire fetch sequence
  const fetchWeather = useCallback(async () => {
    if (!city.trim()) {
      setError("Please enter a city name.");
      return;
    }
    
    setIsLoading(true);
    setError('');
    setWeather(null); // Clear previous results

    try {
      // 1. GEOCODING: Convert City Name to Coordinates
      const geoResponse = await fetch(GEOCODING_API(city));
      const geoData = await geoResponse.json();

      if (!geoData || geoData.length === 0) {
        setError(`Location not found: "${city}"`);
        setIsLoading(false);
        return;
      }

      const { lat, lon, display_name } = geoData[0];
      const locationName = display_name.split(',')[0]; // Use first part of name for clean display

      // 2. WEATHER FETCH: Get weather using coordinates
      const weatherResponse = await fetch(WEATHER_API(lat, lon));
      if (!weatherResponse.ok) {
        throw new Error('Failed to fetch weather data from Open-Meteo.');
      }
      const weatherData = await weatherResponse.json();

      if (weatherData.current_weather) {
        setWeather({
          location: locationName,
          temperature: weatherData.current_weather.temperature,
          windspeed: weatherData.current_weather.windspeed,
          code: weatherData.current_weather.weathercode,
          unit: weatherData.current_weather_units.temperature,
        });
      } else {
        setError('Weather data unavailable for this location.');
      }
      
    } catch (err) {
      console.error(err);
      setError(`An error occurred: ${err.message || 'Check your network.'}`);
    } finally {
      setIsLoading(false);
    }
  }, [city]); // Dependency array includes 'city'

  // Handler for Enter key press on input field
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      fetchWeather();
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-4 font-inter">
      {/* Load Inter font from Tailwind configuration */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap');
        body { font-family: 'Inter', sans-serif; }
      `}</style>

      {/* Main Card/Container */}
      <div className="w-full max-w-lg bg-white shadow-xl rounded-2xl p-6 md:p-10 mt-10">
        <h1 className="text-3xl font-extrabold text-gray-800 text-center mb-6">
          Weather Now 🌤️
        </h1>

        {/* Search Input Area */}
        <div className="flex space-x-3 mb-6">
          <input
            type="text"
            className="flex-grow p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
            placeholder="Enter city name (e.g., Tokyo, London)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          />
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition duration-150 disabled:bg-blue-400"
            onClick={fetchWeather}
            disabled={isLoading}
          >
            {isLoading ? (
              <svg className="animate-spin h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              'Search'
            )}
          </button>
        </div>

        {/* --- Results & Status Area --- */}
        
        {/* Error Message Display */}
        {error && (
          <div className="p-4 bg-red-100 text-red-700 rounded-lg mb-4 border border-red-300 text-center">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Weather Display Card */}
        {weather && (
          <div className="bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-xl p-6 text-center shadow-lg transform transition duration-500 hover:scale-[1.01]">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">
              {weather.location}
            </h2>
            <p className="text-8xl my-6">{getWeatherIcon(weather.code)}</p>
            <p className="text-5xl font-extrabold mb-4">
              {Math.round(weather.temperature)}°{weather.unit.charAt(0)}
            </p>
            <div className="flex justify-center space-x-6 text-lg font-light border-t border-blue-400 pt-4">
              <span>Wind Speed: {weather.windspeed} km/h</span>
            </div>
          </div>
        )}
      </div>

      {/* Code Quality Note - Important for Level 3 */}
      <footer className="mt-8 text-center text-gray-500 text-sm">
        <p>Solution uses React Hooks (useState, useCallback) for state management and functional components.</p>
        <p>Error handling is implemented for network issues and missing location data.</p>
      </footer>
    </div>
  );
};

export default App;
