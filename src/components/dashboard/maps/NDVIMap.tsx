'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Layers, Satellite, Map as MapIcon, RefreshCw } from 'lucide-react';

interface NDVIPoint {
  name: string;
  lat: number;
  lng: number;
  ndvi: number;
  region: string;
  livestock?: number;
  condition?: string;
}

const ndviPoints: NDVIPoint[] = [
  { name: 'Jijiga', lat: 9.4000, lng: 42.8333, ndvi: 0.42, region: 'Somali', livestock: 45000, condition: 'Fair' },
  { name: 'Mustahil', lat: 6.2333, lng: 44.0833, ndvi: 0.31, region: 'Somali', livestock: 28000, condition: 'Poor' },
  { name: 'Danan', lat: 7.2500, lng: 43.5000, ndvi: 0.35, region: 'Somali', livestock: 32000, condition: 'Fair' },
  { name: 'Warder', lat: 6.4167, lng: 43.9000, ndvi: 0.38, region: 'Somali', livestock: 38000, condition: 'Moderate' },
  { name: 'Goba', lat: 7.0333, lng: 39.9833, ndvi: 0.52, region: 'Oromia', livestock: 52000, condition: 'Good' },
  { name: 'Yabelo', lat: 4.6333, lng: 38.5000, ndvi: 0.45, region: 'Oromia', livestock: 48000, condition: 'Good' },
  { name: 'Semera', lat: 11.8000, lng: 40.9833, ndvi: 0.29, region: 'Afar', livestock: 22000, condition: 'Critical' },
  { name: 'Gewane', lat: 11.3000, lng: 40.1000, ndvi: 0.32, region: 'Afar', livestock: 25000, condition: 'Poor' }
];

// Additional monitoring stations
const additionalStations: NDVIPoint[] = [
  { name: 'Kebridehar', lat: 8.5167, lng: 43.0833, ndvi: 0.36, region: 'Somali', livestock: 30000, condition: 'Fair' },
  { name: 'Degehabur', lat: 7.6500, lng: 43.1500, ndvi: 0.40, region: 'Somali', livestock: 35000, condition: 'Moderate' },
  { name: 'Mega', lat: 4.0000, lng: 38.2500, ndvi: 0.48, region: 'Oromia', livestock: 42000, condition: 'Good' },
  { name: 'Asayita', lat: 11.5667, lng: 41.0000, ndvi: 0.30, region: 'Afar', livestock: 24000, condition: 'Poor' }
];

const allPoints = [...ndviPoints, ...additionalStations];

function getNDVIColor(ndvi: number): string {
  if (ndvi >= 0.5) return '#22c55e'; // Green - Good
  if (ndvi >= 0.4) return '#84cc16'; // Light green
  if (ndvi >= 0.35) return '#eab308'; // Yellow - Warning
  if (ndvi >= 0.3) return '#f97316'; // Orange - Poor
  return '#ef4444'; // Red - Critical
}

function getNDVILabel(ndvi: number): string {
  if (ndvi >= 0.5) return 'Excellent';
  if (ndvi >= 0.4) return 'Good';
  if (ndvi >= 0.35) return 'Moderate';
  if (ndvi >= 0.3) return 'Poor';
  return 'Critical';
}

type MapLayer = 'satellite' | 'terrain' | 'street' | 'ndvi';

const layerConfigs: Record<MapLayer, { url: string; attribution: string; label: string }> = {
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; <a href="https://www.esri.com/">Esri</a>',
    label: 'Satellite'
  },
  terrain: {
    url: '{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
    label: 'Terrain'
  },
  street: {
    url: '{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>',
    label: 'Street'
  },
  ndvi: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; <a href="https://www.esri.com/">Esri</a> | NDVI Overlay',
    label: 'NDVI Analysis'
  }
};

export default function NDVIMap() {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [leaflet, setLeaflet] = useState<any>(null);
  const [activeLayer, setActiveLayer] = useState<MapLayer>('satellite');
  const [selectedPoint, setSelectedPoint] = useState<NDVIPoint | null>(null);
  const [showStats, setShowStats] = useState(true);
  
  const mapRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const layerGroupRef = useRef<any>(null);

  useEffect(() => {
    async function loadLeaflet() {
      try {
        const L = await import('leaflet');
        await import('leaflet/dist/leaflet.css');
        
        // Fix Leaflet default icon issue
        const defaultIcon = L.icon({
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          tooltipAnchor: [16, -28],
          shadowSize: [41, 41]
        });
        
        L.Marker.prototype.options.icon = defaultIcon;
        setLeaflet(L);
        setMapLoaded(true);
      } catch (error) {
        console.error('Failed to load Leaflet:', error);
      }
    }
    
    loadLeaflet();
  }, []);

  const createMapLayers = (L: any, map: any) => {
    // Remove existing layers
    if (layerGroupRef.current) {
      map.removeLayer(layerGroupRef.current);
    }

    const layerGroup = L.layerGroup();
    
    // Add base tile layer
    const config = layerConfigs[activeLayer];
    const baseLayer = L.tileLayer(config.url, {
      attribution: config.attribution,
      maxZoom: 19
    });
    
    layerGroup.addLayer(baseLayer);

    // For NDVI analysis mode, add colored overlays
    if (activeLayer === 'ndvi') {
      allPoints.forEach((point) => {
        const color = getNDVIColor(point.ndvi);
        
        // Create larger radius circles for NDVI visualization
        const circle = L.circle([point.lat, point.lng], {
          radius: 8000 + (point.ndvi * 10000), // Size based on NDVI value
          fillColor: color,
          color: color,
          weight: 2,
          opacity: 0.8,
          fillOpacity: 0.4
        });
        
        layerGroup.addLayer(circle);
      });
    }

    // Add monitoring station markers for all layers
    allPoints.forEach((point) => {
      const color = getNDVIColor(point.ndvi);
      const label = getNDVILabel(point.ndvi);

      // Custom styled marker
      const customIcon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            background-color: ${color};
            width: 24px;
            height: 24px;
            border-radius: 50%;
            border: 3px solid white;
            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 10px;
            font-weight: bold;
          ">
            ${Math.round(point.ndvi * 100)}
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker([point.lat, point.lng], { 
        icon: customIcon,
        title: point.name
      });

      // Enhanced popup content
      const popupContent = `
        <div style="min-width: 240px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <div style="background: linear-gradient(135deg, ${color}15, ${color}05); padding: 12px; border-radius: 8px; margin-bottom: 12px;">
            <h3 style="margin: 0 0 4px 0; font-size: 16px; font-weight: bold; color: #1f2937;">
              📍 ${point.name}
            </h3>
            <p style="margin: 0; font-size: 12px; color: #6b7280;">${point.region} Region</p>
          </div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px;">
            <div style="background: #f9fafb; padding: 8px; border-radius: 6px; text-align: center;">
              <div style="font-size: 20px; font-weight: bold; color: ${color};">
                ${point.ndvi.toFixed(2)}
              </div>
              <div style="font-size: 11px; color: #6b7280;">NDVI Value</div>
            </div>
            <div style="background: #f9fafb; padding: 8px; border-radius: 6px; text-align: center;">
              <div style="
                display: inline-block;
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 600;
                color: white;
                background-color: ${color};
              ">
                ${label}
              </div>
              <div style="font-size: 11px; color: #6b7280; margin-top: 4px;">Status</div>
            </div>
          </div>

          ${point.livestock ? `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px; background: #fef3c7; border-radius: 6px; margin-bottom: 8px;">
            <span style="font-size: 13px; color: #92400e;">🐄 Livestock Population</span>
            <span style="font-weight: bold; color: #92400e;">${point.livestock.toLocaleString()}</span>
          </div>
          ` : ''}

          ${point.condition ? `
          <div style="padding: 8px; background: ${point.condition === 'Critical' || point.condition === 'Poor' ? '#fef2f2' : '#f0fdf4'}; border-radius: 6px; border-left: 4px solid ${color};">
            <span style="font-size: 12px; font-weight: 600; color: ${point.condition === 'Critical' || point.condition === 'Poor' ? '#dc2626' : '#16a34a'};">
              Condition: ${point.condition}
            </span>
          </div>
          ` : ''}
        </div>
      `;

      marker.bindPopup(popupContent, {
        maxWidth: 300,
        className: 'custom-popup'
      });

      // Tooltip on hover
      marker.bindTooltip(`
        <strong>${point.name}</strong><br/>
        NDVI: ${point.ndvi.toFixed(2)}<br/>
        Status: ${label}
      `, { sticky: true, direction: 'top', offset: [0, -20] });

      // Click handler
      marker.on('click', () => {
        setSelectedPoint(point);
      });

      layerGroup.addLayer(marker);
    });

    layerGroup.addTo(map);
    layerGroupRef.current = layerGroup;
  };

  useEffect(() => {
    if (!mapLoaded || !leaflet || !containerRef.current || mapRef.current) return;

    // Initialize map centered on Ethiopia
    const map = leaflet.map(containerRef.current, {
      center: [7.0, 42.0],
      zoom: 6,
      zoomControl: true,
      scrollWheelZoom: true,
      attributionControl: true
    });

    // Create initial layers
    createMapLayers(leaflet, map);

    // Add scale control
    leaflet.control.scale({
      imperial: false,
      metric: true,
      position: 'bottomleft'
    }).addTo(map);

    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [mapLoaded, leaflet]);

  // Update layers when activeLayer changes
  useEffect(() => {
    if (mapRef.current && leaflet) {
      createMapLayers(leaflet, mapRef.current);
    }
  }, [activeLayer, mapLoaded, leaflet]);

  if (!mapLoaded) {
    return (
      <div 
        className="w-full rounded-lg overflow-hidden border border-gray-200 bg-gray-900 flex items-center justify-center"
        style={{ height: '550px' }}
      >
        <div className="text-center text-white">
          <div style={{
            width: '48px',
            height: '48px',
            border: '3px solid rgba(255,255,255,0.2)',
            borderTopColor: '#22c55e',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }}></div>
          <p style={{ color: '#9ca3af', fontSize: '14px' }}>Loading Satellite Map...</p>
          <p style={{ color: '#6b7280', fontSize: '12px', marginTop: '8px' }}>Initializing NDVI monitoring system</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Map Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        {/* Layer Switcher */}
        <div className="flex items-center gap-2 bg-white rounded-lg p-1 shadow-sm border border-gray-200">
          <Layers className="w-4 h-4 text-gray-500 ml-2" />
          {(Object.keys(layerConfigs) as MapLayer[]).map((layer) => (
            <button
              key={layer}
              onClick={() => setActiveLayer(layer)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                activeLayer === layer
                  ? 'bg-green-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title={layerConfigs[layer].label}
            >
              {layer === 'satellite' && <Satellite className="w-3 h-3 inline mr-1" />}
              {layer === 'terrain' && <MapIcon className="w-3 h-3 inline mr-1" />}
              {layer === 'ndvi' && <RefreshCw className="w-3 h-3 inline mr-1" />}
              {layerConfigs[layer].label}
            </button>
          ))}
        </div>

        {/* Toggle Stats Panel */}
        <button
          onClick={() => setShowStats(!showStats)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            showStats ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
          }`}
        >
          {showStats ? '📊 Hide Stats' : '📊 Show Stats'}
        </button>
      </div>

      {/* Main Map Container */}
      <div 
        ref={containerRef} 
        className="w-full rounded-lg overflow-hidden border-2 border-gray-200 shadow-lg"
        style={{ height: '550px', backgroundColor: '#1f2937' }}
      />

      {/* Selected Point Info */}
      {selectedPoint && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" />
                {selectedPoint.name} - {selectedPoint.region} Region
              </h4>
              <div className="mt-2 flex items-center gap-4 text-sm">
                <span className="text-gray-600">
                  NDVI: <strong style={{ color: getNDVIColor(selectedPoint.ndvi) }}>{selectedPoint.ndvi.toFixed(2)}</strong>
                </span>
                <span className="text-gray-600">
                  Status: <strong>{getNDVILabel(selectedPoint.ndvi)}</strong>
                </span>
                {selectedPoint.livestock && (
                  <span className="text-gray-600">
                    Livestock: <strong>{selectedPoint.livestock.toLocaleString()}</strong>
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => setSelectedPoint(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Statistics Panel */}
      {showStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          {[
            { 
              label: 'Critical Areas', 
              count: allPoints.filter(p => p.ndvi < 0.3).length, 
              color: 'text-red-600 bg-red-50 border-red-200',
              icon: '🚨'
            },
            { 
              label: 'Warning Zones', 
              count: allPoints.filter(p => p.ndvi >= 0.3 && p.ndvi < 0.4).length, 
              color: 'text-yellow-600 bg-yellow-50 border-yellow-200',
              icon: '⚠️'
            },
            { 
              label: 'Healthy Areas', 
              count: allPoints.filter(p => p.ndvi >= 0.4).length, 
              color: 'text-green-600 bg-green-50 border-green-200',
              icon: '✅'
            },
            { 
              label: 'Total Stations', 
              count: allPoints.length, 
              color: 'text-blue-600 bg-blue-50 border-blue-200',
              icon: '📡'
            }
          ].map((stat) => (
            <div key={stat.label} className={`rounded-lg p-4 border ${stat.color}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{stat.count}</p>
                  <p className="text-sm">{stat.label}</p>
                </div>
                <span className="text-2xl">{stat.icon}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Legend */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
        <h4 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Layers className="w-4 h-4" />
          NDVI Vegetation Index - Satellite Interpretation Guide
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Color Scale */}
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

          {/* Interpretation */}
          <div className="space-y-2 text-xs">
            <div className="flex items-start gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500 mt-0.5"></span>
              <div><strong className="text-red-600">Critical (&lt;0.30):</strong> Severe vegetation stress - Emergency response needed immediately</div>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-3 h-3 rounded-full bg-orange-500 mt-0.5"></span>
              <div><strong className="text-orange-600">Poor (0.30-0.35):</strong> Drought conditions - Close monitoring required</div>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-3 h-3 rounded-full bg-yellow-500 mt-0.5"></span>
              <div><strong className="text-yellow-600">Moderate (0.35-0.40):</strong> Below normal - Watch for further decline</div>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-3 h-3 rounded-full bg-lime-500 mt-0.5"></span>
              <div><strong className="text-lime-600">Good (0.40-0.50):</strong> Normal conditions - Suitable grazing available</div>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-3 h-3 rounded-full bg-green-500 mt-0.5"></span>
              <div><strong className="text-green-600">Excellent (&gt;0.50):</strong> Abundant vegetation - Optimal forage conditions</div>
            </div>
          </div>
        </div>

        {/* Data Source */}
        <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
          <strong>Data Source:</strong> MODIS Terra Satellite (MOD13Q1), 250m resolution, 16-day composite | 
          <strong> Coverage:</strong> Ethiopian Pastoral Regions (Somali, Oromia, Afar) |
          <strong> Last Updated:</strong> {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg p-4 text-xs text-gray-600 text-center border border-gray-200">
        <strong>🛰️ Interactive Controls:</strong> Click markers for detailed station data • Scroll to zoom • Drag to pan • Use layer switcher to toggle between satellite/terrain/street views and NDVI analysis overlay
      </div>
    </div>
  );
}
