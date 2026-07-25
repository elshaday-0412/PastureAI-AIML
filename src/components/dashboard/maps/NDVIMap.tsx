'use client';

import { useState } from 'react';
import { MapPin, Layers, Satellite, Map as MapIcon, RefreshCw, ZoomIn, ZoomOut, Navigation } from 'lucide-react';

interface NDVIPoint {
  name: string;
  lat: number;
  lng: number;
  ndvi: number;
  region: string;
  livestock?: number;
  condition?: string;
  x: number; // Position percentage for SVG map
  y: number;
}

const monitoringStations: NDVIPoint[] = [
  // Somali Region
  { name: 'Jijiga', lat: 9.4000, lng: 42.8333, ndvi: 0.42, region: 'Somali', livestock: 45000, condition: 'Fair', x: 72, y: 25 },
  { name: 'Mustahil', lat: 6.2333, lng: 44.0833, ndvi: 0.31, region: 'Somali', livestock: 28000, condition: 'Poor', x: 82, y: 55 },
  { name: 'Danan', lat: 7.2500, lng: 43.5000, ndvi: 0.35, region: 'Somali', livestock: 32000, condition: 'Fair', x: 75, y: 45 },
  { name: 'Warder', lat: 6.4167, lng: 43.9000, ndvi: 0.38, region: 'Somali', livestock: 38000, condition: 'Moderate', x: 78, y: 52 },
  { name: 'Kebridehar', lat: 8.5167, lng: 43.0833, ndvi: 0.36, region: 'Somali', livestock: 30000, condition: 'Fair', x: 70, y: 35 },
  { name: 'Degehabur', lat: 7.6500, lng: 43.1500, ndvi: 0.40, region: 'Somali', livestock: 35000, condition: 'Moderate', x: 68, y: 42 },
  
  // Oromia Region
  { name: 'Goba', lat: 7.0333, lng: 39.9833, ndvi: 0.52, region: 'Oromia', livestock: 52000, condition: 'Good', x: 42, y: 45 },
  { name: 'Yabelo', lat: 4.6333, lng: 38.5000, ndvi: 0.45, region: 'Oromia', livestock: 48000, condition: 'Good', x: 35, y: 70 },
  { name: 'Mega', lat: 4.0000, lng: 38.2500, ndvi: 0.48, region: 'Oromia', livestock: 42000, condition: 'Good', x: 32, y: 75 },
  
  // Afar Region
  { name: 'Semera', lat: 11.8000, lng: 40.9833, ndvi: 0.29, region: 'Afar', livestock: 22000, condition: 'Critical', x: 55, y: 12 },
  { name: 'Gewane', lat: 11.3000, lng: 40.1000, ndvi: 0.32, region: 'Afar', livestock: 25000, condition: 'Poor', x: 48, y: 15 },
  { name: 'Asayita', lat: 11.5667, lng: 41.0000, ndvi: 0.30, region: 'Afar', livestock: 24000, condition: 'Poor', x: 53, y: 13 }
];

function getNDVIColor(ndvi: number): string {
  if (ndvi >= 0.5) return '#22c55e';
  if (ndvi >= 0.4) return '#84cc16';
  if (ndvi >= 0.35) return '#eab308';
  if (ndvi >= 0.3) return '#f97316';
  return '#ef4444';
}

function getNDVILabel(ndvi: number): string {
  if (ndvi >= 0.5) return 'Excellent';
  if (ndvi >= 0.4) return 'Good';
  if (ndvi >= 0.35) return 'Moderate';
  if (ndvi >= 0.3) return 'Poor';
  return 'Critical';
}

type ViewMode = 'satellite' | 'terrain' | 'heatmap' | 'stations';

export default function NDVIMap() {
  const [selectedStation, setSelectedStation] = useState<NDVIPoint | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('satellite');
  const [hoveredStation, setHoveredStation] = useState<NDVIPoint | null>(null);
  const [showAllLabels, setShowAllLabels] = useState(false);

  const getBackgroundStyle = (): React.CSSProperties => {
    switch (viewMode) {
      case 'satellite':
        return {
          background: `linear-gradient(135deg, 
            #1a472a 0%, #2d5a27 20%, #4a6741 40%, 
            #8b9d77 60%, #c4b59d 80%, #d4c5a9 100%)`,
          backgroundSize: 'cover'
        };
      case 'terrain':
        return {
          background: `linear-gradient(180deg,
            #f4e4bc 0%, #e8d4a8 15%, #d4b896 30%,
            #c4a882 50%, #a8926f 70%, #8b7355 85%, #6b5637 100%)`
        };
      case 'heatmap':
        return {
          background: `radial-gradient(ellipse at 30% 20%, rgba(239, 68, 68, 0.4) 0%, transparent 50%),
                       radial-gradient(ellipse at 70% 60%, rgba(249, 115, 22, 0.3) 0%, transparent 40%),
                       radial-gradient(ellipse at 40% 70%, rgba(234, 179, 8, 0.3) 0%, transparent 45%),
                       radial-gradient(ellipse at 65% 30%, rgba(132, 204, 22, 0.4) 0%, transparent 50%),
                       radial-gradient(ellipse at 35% 45%, rgba(34, 197, 94, 0.3) 0%, transparent 40%),
                       linear-gradient(180deg, #fef3c7 0%, #fde68a 100%)`
        };
      case 'stations':
        return {
          background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`
        };
      default:
        return {};
    }
  };

  return (
    <div className="space-y-4">
      {/* Map Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 bg-white rounded-lg p-1 shadow-sm border border-gray-200">
          <Layers className="w-4 h-4 text-gray-500 ml-2" />
          {[
            { mode: 'satellite' as ViewMode, label: 'Satellite', icon: Satellite },
            { mode: 'terrain' as ViewMode, label: 'Terrain', icon: MapIcon },
            { mode: 'heatmap' as ViewMode, label: 'Heatmap', icon: RefreshCw },
            { mode: 'stations' as ViewMode, label: 'Stations', icon: MapPin }
          ].map(({ mode, label, icon: Icon }) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1 ${
                viewMode === mode
                  ? 'bg-green-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-3 h-3" />
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowAllLabels(!showAllLabels)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            showAllLabels ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
          }`}
        >
          {showAllLabels ? '🏷️ Hide Labels' : '🏷️ Show All Labels'}
        </button>
      </div>

      {/* Interactive Map Container */}
      <div 
        className="relative w-full rounded-lg overflow-hidden border-2 border-gray-300 shadow-xl"
        style={{ height: '550px', ...getBackgroundStyle() }}
      >
        {/* Ethiopia Outline SVG */}
        <svg 
          viewBox="0 0 100 90" 
          className="absolute inset-0 w-full h-full"
          style={{ filter: viewMode === 'heatmap' ? 'blur(0px)' : 'none' }}
        >
          {/* Simplified Ethiopia border */}
          <path
            d="M 25 10 L 35 8 L 50 12 L 65 10 L 78 15 L 85 25 L 88 40 L 85 55 L 80 68 L 70 78 L 55 85 L 40 82 L 28 75 L 18 62 L 12 48 L 15 32 L 20 20 Z"
            fill="none"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="0.8"
            strokeDasharray="2,2"
          />
          
          {/* Region boundaries (simplified) */}
          <path
            d="M 50 12 L 55 25 L 58 40 L 55 55 L 50 70 L 45 55 L 42 40 L 45 25 Z"
            fill="rgba(255,255,255,0.05)"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="0.3"
          />
          
          {/* Region labels */}
          <text x="68" y="38" fill="rgba(255,255,255,0.6)" fontSize="3" fontWeight="bold">SOMALI</text>
          <text x="36" y="55" fill="rgba(255,255,255,0.6)" fontSize="3" fontWeight="bold">OROMIA</text>
          <text x="50" y="18" fill="rgba(255,255,255,0.6)" fontSize="3" fontWeight="bold">AFAR</text>
        </svg>

        {/* Monitoring Stations */}
        {monitoringStations.map((station, index) => {
          const color = getNDVIColor(station.ndvi);
          const isSelected = selectedStation?.name === station.name;
          const isHovered = hoveredStation?.name === station.name;
          
          return (
            <div
              key={station.name}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 ${
                isSelected ? 'z-30' : 'z-20'
              }`}
              style={{
                left: `${station.x}%`,
                top: `${station.y}%`,
                transform: `translate(-50%, -50%) scale(${isSelected || isHovered ? 1.3 : 1})`
              }}
              onMouseEnter={() => setHoveredStation(station)}
              onMouseLeave={() => setHoveredStation(null)}
              onClick={() => setSelectedStation(station === selectedStation ? null : station)}
            >
              {/* Pulse effect for critical stations */}
              {(station.ndvi < 0.35) && (
                <div 
                  className="absolute inset-0 rounded-full animate-ping opacity-75"
                  style={{ 
                    backgroundColor: color,
                    width: '32px',
                    height: '32px',
                    marginLeft: '-4px',
                    marginTop: '-4px'
                  }}
                />
              )}
              
              {/* Main marker */}
              <div
                className={`relative flex items-center justify-center rounded-full border-2 border-white shadow-lg transition-all ${
                  isSelected ? 'ring-4 ring-blue-300 ring-opacity-50' : ''
                }`}
                style={{
                  backgroundColor: color,
                  width: isSelected || isHovered ? '28px' : '24px',
                  height: isSelected || isHovered ? '28px' : '24px',
                }}
              >
                <span className="text-white text-xs font-bold">
                  {Math.round(station.ndvi * 100)}
                </span>
              </div>

              {/* Station label */}
              {(showAllLabels || isSelected || isHovered) && (
                <div 
                  className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 whitespace-nowrap bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded shadow-lg"
                  style={{ zIndex: 40 }}
                >
                  <span className="font-semibold">{station.name}</span>
                  <span className="ml-1 opacity-75">({station.ndvi.toFixed(2)})</span>
                </div>
              )}

              {/* Tooltip on hover */}
              {isHovered && !isSelected && (
                <div 
                  className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-gray-900 text-white text-xs p-2 rounded shadow-xl min-w-[160px]"
                  style={{ zIndex: 50 }}
                >
                  <div className="font-bold mb-1">{station.name}</div>
                  <div className="text-gray-300">Region: {station.region}</div>
                  <div style={{ color }}>NDVI: {station.ndvi.toFixed(2)} ({getNDVILabel(station.ndvi)})</div>
                  {station.livestock && (
                    <div className="text-gray-300">Livestock: {station.livestock.toLocaleString()}</div>
                  )}
                  <div 
                    className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-gray-900"
                  />
                </div>
              )}
            </div>
          );
        })}

        {/* Scale bar */}
        <div className="absolute bottom-4 left-4 bg-white bg-opacity-90 px-3 py-2 rounded shadow text-xs">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-16 h-1 bg-gray-800"></div>
            <span>100 km</span>
          </div>
          <div className="text-gray-500 text-[10px]">Approximate scale</div>
        </div>

        {/* Compass */}
        <div className="absolute top-4 right-4 bg-white bg-opacity-90 rounded-full w-12 h-12 shadow flex items-center justify-center">
          <Navigation className="w-6 h-6 text-red-600" />
        </div>

        {/* Coordinates display */}
        {hoveredStation && (
          <div className="absolute top-4 left-4 bg-black bg-opacity-80 text-white px-3 py-2 rounded text-xs font-mono">
            <div>{hoveredStation.lat.toFixed(4)}°N, {Math.abs(hoveredStation.lng).toFixed(4)}°E</div>
            <div className="text-gray-400">{hoveredStation.name} Station</div>
          </div>
        )}
      </div>

      {/* Selected Station Details */}
      {selectedStation && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-200 shadow-lg">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className="font-bold text-lg text-gray-800 flex items-center gap-2 mb-3">
                <MapPin className="w-5 h-5 text-blue-600" />
                {selectedStation.name} Monitoring Station
                <span className="text-sm font-normal text-gray-500">({selectedStation.region} Region)</span>
              </h4>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                  <div 
                    className="text-2xl font-bold"
                    style={{ color: getNDVIColor(selectedStation.ndvi) }}
                  >
                    {selectedStation.ndvi.toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">NDVI Value</div>
                </div>
                
                <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                  <div 
                    className="inline-block px-3 py-1 rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: getNDVIColor(selectedStation.ndvi) }}
                  >
                    {getNDVILabel(selectedStation.ndvi)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Status</div>
                </div>
                
                {selectedStation.livestock && (
                  <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                    <div className="text-2xl font-bold text-amber-600">
                      {selectedStation.livestock.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Livestock Count</div>
                  </div>
                )}
                
                <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                  <div className="text-sm font-mono text-gray-700">
                    {selectedStation.lat.toFixed(2)}°N<br/>
                    {Math.abs(selectedStation.lng).toFixed(2)}°E
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Coordinates</div>
                </div>
              </div>

              {selectedStation.condition && (
                <div className="mt-3 p-3 rounded-lg border-l-4" style={{
                  backgroundColor: selectedStation.ndvi < 0.35 ? '#fef2f2' : '#f0fdf4',
                  borderColor: getNDVIColor(selectedStation.ndvi)
                }}>
                  <span className="font-semibold" style={{ color: getNDVIColor(selectedStation.ndvi) }}>
                    Condition Assessment: {selectedStation.condition}
                  </span>
                  {selectedStation.ndvi < 0.35 && (
                    <p className="text-sm text-red-600 mt-1">
                      ⚠️ This area requires immediate attention and monitoring
                    </p>
                  )}
                </div>
              )}
            </div>
            
            <button
              onClick={() => setSelectedStation(null)}
              className="ml-4 text-gray-400 hover:text-gray-600 text-xl"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Statistics Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { 
            label: 'Critical Areas', 
            count: monitoringStations.filter(s => s.ndvi < 0.3).length, 
            color: 'bg-red-50 border-red-200 text-red-700',
            icon: '🚨',
            stations: monitoringStations.filter(s => s.ndvi < 0.3).map(s => s.name)
          },
          { 
            label: 'Warning Zones', 
            count: monitoringStations.filter(s => s.ndvi >= 0.3 && s.ndvi < 0.4).length, 
            color: 'bg-yellow-50 border-yellow-200 text-yellow-700',
            icon: '⚠️',
            stations: monitoringStations.filter(s => s.ndvi >= 0.3 && s.ndvi < 0.4).map(s => s.name)
          },
          { 
            label: 'Healthy Areas', 
            count: monitoringStations.filter(s => s.ndvi >= 0.4).length, 
            color: 'bg-green-50 border-green-200 text-green-700',
            icon: '✅',
            stations: monitoringStations.filter(s => s.ndvi >= 0.4).map(s => s.name)
          },
          { 
            label: 'Total Stations', 
            count: monitoringStations.length, 
            color: 'bg-blue-50 border-blue-200 text-blue-700',
            icon: '📡',
            stations: []
          }
        ].map((stat) => (
          <div key={stat.label} className={`rounded-lg p-4 border ${stat.color}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl font-bold">{stat.count}</span>
              <span className="text-xl">{stat.icon}</span>
            </div>
            <p className="text-sm font-medium">{stat.label}</p>
            {stat.stations.length > 0 && (
              <p className="text-xs mt-1 opacity-75">
                {stat.stations.join(', ')}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
        <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Layers className="w-4 h-4" />
          NDVI Vegetation Index Legend
        </h4>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="h-6 rounded-lg mb-2" style={{
              background: 'linear-gradient(to right, #ef4444, #f97316, #eab308, #84cc16, #22c55e)'
            }}></div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Critical (&lt;0.30)</span>
              <span>Poor (0.30-0.35)</span>
              <span>Moderate (0.35-0.40)</span>
              <span>Good (0.40-0.50)</span>
              <span>Excellent (&gt;0.50)</span>
            </div>
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
              <strong className="text-red-600">Critical:</strong> Emergency response needed
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-orange-500"></span>
              <strong className="text-orange-600">Poor:</strong> Drought conditions
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
              <strong className="text-yellow-600">Moderate:</strong> Below normal
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-lime-500"></span>
              <strong className="text-lime-600">Good:</strong> Normal conditions
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-500"></span>
              <strong className="text-green-600">Excellent:</strong> Optimal forage
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
          <strong>Data Source:</strong> MODIS Terra Satellite | <strong>Resolution:</strong> 250m | 
          <strong>Last Updated:</strong> {new Date().toLocaleDateString()} | 
          <strong>Total Stations:</strong> {monitoringStations.length}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4 text-sm text-gray-600 text-center border border-green-200">
        <strong>🗺️ Interactive Map Controls:</strong> Click any station marker to see detailed information • 
        Hover over markers for quick preview • Use view buttons to switch between satellite/terrain/heatmap/stations views • 
        Toggle labels to see all station names
      </div>
    </div>
  );
}
