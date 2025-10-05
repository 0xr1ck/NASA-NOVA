import React, { useEffect, useRef } from 'react';

const Map = ({ onLocationChange, location }) => {
  const mapContainer = useRef(null);

  // Basic map click handler for prototype (not a full mapbox implementation)
  useEffect(() => {
    const handleClick = (e) => {
      const rect = mapContainer.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Simplified conversion (not accurate for real maps, just for demo)
      const lon = (x / rect.width) * 360 - 180;
      const lat = 90 - (y / rect.height) * 180;

      onLocationChange({
        lat: Math.round(lat * 100) / 100,
        lon: Math.round(lon * 100) / 100
      });
    };

    const container = mapContainer.current;
    if (container) {
      container.addEventListener('click', handleClick);
    }

    return () => {
      if (container) {
        container.removeEventListener('click', handleClick);
      }
    };
  }, [onLocationChange]);

  return (
    <div
      ref={mapContainer}
      className="w-full h-64 bg-gray-200 border border-gray-300 rounded-lg cursor-pointer relative"
      style={{ backgroundImage: 'url(https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Equirectangular_projection_SW.jpg/800px-Equirectangular_projection_SW.jpg)', backgroundSize: 'cover' }} // Simple world map background for demo
    >
      <div className="absolute top-2 left-2 bg-white bg-opacity-80 px-2 py-1 rounded text-sm">
        Click to select location
      </div>
       {/* Simple marker showing the selected location */}
      <div
        style={{
          position: 'absolute',
          left: `${((location.lon + 180) / 360) * 100}%`,
          top: `${((90 - location.lat) / 180) * 100}%`,
          transform: 'translate(-50%, -50%)',
          width: '1rem',
          height: '1rem',
          backgroundColor: '#ef4444',
          borderRadius: '50%',
          border: '2px solid white'
        }}
      ></div>
    </div>
  );
};

export default Map;
