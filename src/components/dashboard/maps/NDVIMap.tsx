'use client';

import { useState } from 'react';
import { MapPin, Layers, Satellite, Map as MapIcon, RefreshCw } from 'lucide-react';

// Simplified monitoring stations data
const stations = [
  { name: 'Jijiga', x: 72, y: 25, ndvi: 0.42, region: 'Somali', livestock: 45000 },
  { name: 'Mustahil', x: 82, y: 55, ndvi: 0.31, region: 'Somali', livestock: 28000 },
  { name: 'Danan', x: 75, y: 45, ndvi: 0.35, region: 'Somali', livestock: 32000 },
  { name: 'Warder', x: 78, y: 52, ndvi: 0.38, region: 'Somali', livestock: 38000 },
  { name: 'Goba', x: 42, y: 45, ndvi: 0.52, region: 'Oromia', livestock: 52000 },
  { name: 'Yabelo', x: 35, y: 70, ndvi: 0.45, region: 'Oromia', livestock: 48000 },
  { name: 'Semera', x: 55, y: 12, ndvi: 0.29, region: 'Afar', livestock: 22000 },
  { name: 'Gewane', x: 48, y: 15, ndvi: 0.32, region: 'Afar', livestock: 25000 }
];

function getColor(ndvi: number) {
  if (ndvi >= 0.5) return '#22c55e';
  if (ndvi >= 0.4) return '#84cc16';
  if (ndvi >= 0.35) return '#eab308';
  if (ndvi >= 0.3) return '#f97316';
  return '#ef4444';
}

export default function NDVIMap() {
  const [selectedStation, setSelectedStation] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      {/* Map Controls */}
      <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
        <Layers className="w-4 h-4 text-gray-600" />
        <span className="text-sm font-medium text-gray-700">Map Type:</span>
        <button className="px-3 py-1 bg-green-600 text-white rounded text-sm">🛰️ Satellite</button>
        <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300">🗺️ Terrain</button>
        <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300">🌡️ Heatmap</button>
      </div>

      {/* THE MAP - Simple and direct */}
      <div 
        className="relative w-full rounded-lg border-2 border-gray-300 overflow-hidden"
        style={{ 
          height: '500px',
          background: 'linear-gradient(135deg, #1a472a 0%, #2d5a27 30%, #8b9d77 70%, #d4c5a9 100%)'
        }}
      >
        {/* Ethiopia SVG Outline */}
        <svg viewBox="0 0 100 90" className="absolute inset-0 w-full h-full">
          <path
            d="M 25 10 L 35 8 L 50 12 L 65 10 L 78 15 L 85 25 L 88 40 L 85 55 L 80 68 L 70 78 L 55 85 L 40 82 L 28 75 L 18 62 L 12 48 L 15 32 L 20 20 Z"
            fill="none"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1"
          />
          
          {/* Region Labels */}
          <text x="68" y="38" fill="rgba(255,255,255,0.7)" fontSize="3" fontWeight="bold">SOMALI</text>
          <text x="36" y="55" fill="rgba(255,255,255,0.7)" fontSize="3" fontWeight="bold">OROMIA</text>
          <text x="50" y="18" fill="rgba(255,255,255,0.7)" fontSize="3" fontWeight="bold">AFAR</text>
        </svg>

        {/* Station Markers */}
        {stations.map((station) => {
          const color = getColor(station.ndvi);
          const isSelected = selectedStation === station.name;
          
          return (
            <div
              key={station.name}
              onClick={() => setSelectedStation(isSelected ? null : station.name)}
              className="absolute cursor-pointer transition-transform hover:scale-110"
              style={{
                left: `${station.x}%`,
                top: `${station.y}%`,
                transform: `translate(-50%, -50%)`
              }}
            >
              {/* Marker Circle */}
              <div
                className="rounded-full border-2 shadow-lg flex items-center justify-center text-white text-xs font-bold"
                style={{
                  backgroundColor: color,
                  width: isSelected ? '32px' : '26px',
                  height: isSelected ? '32px' : '26px',
                  borderColor: 'white'
                }}
              >
                {Math.round(station.ndvi * 100)}
              </div>
              
              {/* Label on hover/select */}
              {(isSelected) && (
                <div 
                  className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 whitespace-nowrap bg-black bg-opacity-80 text-white text-xs px-2 py-1 rounded z-10"
                >
                  <strong>{station.name}</strong>
                  <br/>
                  NDVI: {station.ndvi.toFixed(2)}
                </div>
              )}
            </div>
          );
        })}

        {/* Scale Bar */}
        <div className="absolute bottom-3 left-3 bg-white bg-opacity-90 px-2 py-1 rounded text-xs shadow">
          <div className="flex items-center gap-1">
            <div className="w-12 h-0.5 bg-gray-800"></div>
            <span>100 km</span>
          </div>
        </div>

        {/* Compass */}
        <div className="absolute top-3 right-3 bg-white rounded-full w-8 h-8 flex items-center justify-center shadow text-red-600">
          🧭
        </div>

        {/* Title Overlay */}
        <div className="absolute top-3 left-3 bg-black bg-opacity-60 text-white px-3 py-1 rounded text-xs">
          🛰️ Ethiopia Pastoral Regions - NDVI Monitoring Stations
        </div>
      </div>

      {/* Selected Station Info */}
      {selectedStation && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          {(() => {
            const station = stations.find(s => s.name === selectedStation);
            if (!station) return null;
            return (
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-gray-800 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    {station.name} Station
                  </h4>
                  <p className="text-sm text-gray-600">{station.region} Region</p>
                  <div className="mt-2 grid grid-cols-3 gap-3 text-sm">
                    <div>
                      <span className="font-bold" style={{color: getColor(station.ndvi)}}>{station.ndvi.toFixed(2)}</span>
                      <span className="text-gray-500 ml-1">NDVI</span>
                    </div>
                    <div>
                      <span className="font-bold text-amber-600">{station.livestock.toLocaleString()}</span>
                      <span className="text-gray-500 ml-1">Livestock</span>
                    </div>
                    <div>
                      <span className={`font-bold ${station.ndvi < 0.35 ? 'text-red-600' : 'text-green-600'}`}>
                        {station.ndvi < 0.35 ? 'Critical' : station.ndvi < 0.4 ? 'Warning' : 'Good'}
                      </span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedStation(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            );
          })()}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
          <div className="text-xl font-bold text-red-600">2</div>
          <div className="text-xs text-red-700">🚨 Critical</div>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
          <div className="text-xl font-bold text-yellow-600">3</div>
          <div className="text-xs text-yellow-700">⚠️ Warning</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
          <div className="text-xl font-bold text-green-600">3</div>
          <div className="text-xs text-green-700">✅ Healthy</div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
          <div className="text-xl font-bold text-blue-600">8</div>
          <div className="text-xs text-blue-700">📡 Total</div>
        </div>
      </div>

      {/* Legend */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h5 className="font-semibold text-sm mb-2">NDVI Legend</h5>
        <div className="h-3 rounded mb-2" style={{background: 'linear-gradient(to-right, #ef4444, #f97316, #eab308, #84cc16, #22c55e)'}}></div>
        <div className="flex justify-between text-xs text-gray-500">
          <span>Critical (&lt;0.3)</span>
          <span>Poor (0.3-0.35)</span>
          <span>Moderate (0.35-0.4)</span>
          <span>Good (0.4-0.5)</span>
          <span>Excellent (&gt;0.5)</span>
        </div>
      </div>
    </div>
  );
}
