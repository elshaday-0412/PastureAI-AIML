'use client';

import { useEffect, useRef, useState } from 'react';

interface NDVIPoint {
  name: string;
  lat: number;
  lng: number;
  ndvi: number;
  region: string;
}

const ndviPoints: NDVIPoint[] = [
  { name: 'Jijiga', lat: 9.4000, lng: 42.8333, ndvi: 0.42, region: 'Somali' },
  { name: 'Mustahil', lat: 6.2333, lng: 44.0833, ndvi: 0.31, region: 'Somali' },
  { name: 'Danan', lat: 7.2500, lng: 43.5000, ndvi: 0.35, region: 'Somali' },
  { name: 'Warder', lat: 6.4167, lng: 43.9000, ndvi: 0.38, region: 'Somali' },
  { name: 'Goba', lat: 7.0333, lng: 39.9833, ndvi: 0.52, region: 'Oromia' },
  { name: 'Yabelo', lat: 4.6333, lng: 38.5000, ndvi: 0.45, region: 'Oromia' },
  { name: 'Semera', lat: 11.8000, lng: 40.9833, ndvi: 0.29, region: 'Afar' },
  { name: 'Gewane', lat: 11.3000, lng: 40.1000, ndvi: 0.32, region: 'Afar' }
];

function getNDVIColor(ndvi: number): string {
  if (ndvi >= 0.5) return '#22c55e'; // Green - Good
  if (ndvi >= 0.4) return '#84cc16'; // Light green
  if (ndvi >= 0.35) return '#eab308'; // Yellow - Warning
  if (ndvi >= 0.3) return '#f97316'; // Orange - Poor
  return '#ef4444'; // Red - Critical
}

function getNDVILabel(ndvi: number): string {
  if (ndvi >= 0.5) return 'Good';
  if (ndvi >= 0.4) return 'Moderate';
  if (ndvi >= 0.35) return 'Below Normal';
  if (ndvi >= 0.3) return 'Poor';
  return 'Critical';
}

export default function NDVIMap() {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [leaflet, setLeaflet] = useState<any>(null);
  const mapRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Dynamic import of Leaflet to avoid SSR issues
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

  useEffect(() => {
    if (!mapLoaded || !leaflet || !containerRef.current || mapRef.current) return;

    // Initialize map centered on Ethiopia
    const map = leaflet.map(containerRef.current, {
      center: [8.0, 42.0],
      zoom: 6,
      zoomControl: true,
      scrollWheelZoom: true
    });

    // Add OpenStreetMap base layer
    leaflet.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Add NDVI markers with colored circles
    ndviPoints.forEach((point) => {
      const color = getNDVIColor(point.ndvi);
      const label = getNDVILabel(point.ndvi);

      // Custom circle marker for NDVI value
      const circleMarker = leaflet.circleMarker([point.lat, point.lng], {
        radius: 15 + (point.ndvi * 10),
        fillColor: color,
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.7
      }).addTo(map);

      // Popup content
      circleMarker.bindPopup(`
        <div style="min-width: 180px;">
          <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">${point.name}</h3>
          <p style="margin: 4px 0; color: #666;">Region: ${point.region}</p>
          <div style="display: flex; align-items: center; gap: 8px; margin-top: 8px;">
            <span style="
              display: inline-block;
              width: 16px;
              height: 16px;
              border-radius: 50%;
              background-color: ${color};
            "></span>
            <strong>NDVI: ${point.ndvi.toFixed(2)}</strong> (${label})
          </div>
        </div>
      `);

      // Label on hover
      circleMarker.bindTooltip(
        `<b>${point.name}</b><br/>NDVI: ${point.ndvi.toFixed(2)}`,
        { sticky: true, direction: 'top' }
      );
    });

    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [mapLoaded, leaflet]);

  if (!mapLoaded) {
    return (
      <div 
        className="w-full rounded-lg overflow-hidden border border-gray-200 bg-gray-100 flex items-center justify-center"
        style={{ height: '450px' }}
      >
        <div className="text-center">
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid #e5e7eb',
            borderTopColor: '#16a34a',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }}></div>
          <p style={{ color: '#6b7280' }}>Loading Map...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Map Container */}
      <div 
        ref={containerRef} 
        className="w-full rounded-lg overflow-hidden border border-gray-200"
        style={{ height: '450px' }}
      />

      {/* Legend */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">NDVI Value Legend</h4>
        <div className="flex items-center gap-2 flex-wrap">
          {[
            { color: '#22c55e', label: 'Good (≥0.5)', range: '0.5+' },
            { color: '#84cc16', label: 'Moderate (0.4-0.5)', range: '0.4-0.5' },
            { color: '#eab308', label: 'Below Normal (0.35-0.4)', range: '0.35-0.4' },
            { color: '#f97316', label: 'Poor (0.3-0.35)', range: '0.3-0.35' },
            { color: '#ef4444', label: 'Critical (<0.3)', range: '<0.3' }
          ].map((item) => (
            <div key={item.range} className="flex items-center gap-1.5">
              <span 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs text-gray-600">{item.label}</span>
            </div>
          ))}
        </div>
        
        {/* Gradient Bar */}
        <div className="mt-3 h-3 rounded-full" style={{
          background: 'linear-gradient(to right, #ef4444, #f97316, #eab308, #84cc16, #22c55e)'
        }}></div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Critical (&lt;0.3)</span>
          <span>Moderate (0.45)</span>
          <span>Excellent (&gt;0.6)</span>
        </div>
      </div>

      {/* Instructions */}
      <p className="text-xs text-gray-500 text-center">
        Click markers for details • Scroll to zoom • Drag to pan
      </p>
    </div>
  );
}
