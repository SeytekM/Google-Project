import React, { useEffect, useRef, useState } from 'react';
import { Coordinates } from '../types';

interface MapControllerProps {
  onPolygonCreated: (coords: Coordinates[]) => void;
  onClear: () => void;
}

// We treat L as any because we are loading it from CDN and TS doesn't know about it globally without type defs installed
declare const L: any;

const MapController: React.FC<MapControllerProps> = ({ onPolygonCreated, onClear }) => {
  const mapRef = useRef<any>(null);
  const drawnItemsRef = useRef<any>(null);
  const [mapInitialized, setMapInitialized] = useState(false);

  useEffect(() => {
    if (mapInitialized) return;

    // Initialize Map centered on Bishkek
    // Disable default zoomControl so we can add it to topright
    const map = L.map('map-container', { zoomControl: false }).setView([42.8746, 74.5698], 13);
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Add Zoom Control to top-right
    L.control.zoom({
      position: 'topright'
    }).addTo(map);

    // Initialize FeatureGroup to store editable layers
    const drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);
    drawnItemsRef.current = drawnItems;

    // Initialize Draw Control
    const drawControl = new L.Control.Draw({
      position: 'topright', // Moved to top-right
      draw: {
        polyline: false,
        circle: false,
        rectangle: true,
        marker: false,
        circlemarker: false,
        polygon: {
          allowIntersection: false,
          showArea: true
        }
      },
      edit: {
        featureGroup: drawnItems,
        remove: true
      }
    });
    map.addControl(drawControl);

    // Event Handlers
    map.on(L.Draw.Event.CREATED, (e: any) => {
      // Clear previous shapes - allow only one for simplicity
      drawnItems.clearLayers();
      
      const layer = e.layer;
      drawnItems.addLayer(layer);

      // Extract coordinates
      const latLngs = layer.getLatLngs()[0]; // Polygon returns array of arrays
      const coords: Coordinates[] = latLngs.map((ll: any) => ({ lat: ll.lat, lng: ll.lng }));
      
      onPolygonCreated(coords);
    });

    map.on(L.Draw.Event.DELETED, () => {
        onClear();
    });

    mapRef.current = map;
    setMapInitialized(true);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        setMapInitialized(false);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div id="map-container" className="w-full h-full z-0" />;
};

export default MapController;