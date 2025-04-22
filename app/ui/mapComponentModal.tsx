// Imports
import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapComponentModalProps } from '@/types/station';
import { MdLocationPin } from "react-icons/md";
import ReactDOMServer from 'react-dom/server';

/**
 * `MapComponentModal` is a React component that renders a Leaflet map centered on a given geographic location.
 * If `mapLatitude` and `mapLongitude` are provided, it displays a custom marker at that location and zooms in.
 * Otherwise, it defaults to showing a zoomed-out view centered on France.
 *
 * @component
 * @param {MapComponentModalProps} props - Component props.
 * @param {number | null} props.mapLatitude - The latitude to center the map and place the marker. If null, no marker is shown.
 * @param {number | null} props.mapLongitude - The longitude to center the map and place the marker. If null, no marker is shown.
 * @returns {JSX.Element} A Leaflet map with optional marker and automatic zoom and centering behavior.
 */
const MapComponentModal: React.FC<MapComponentModalProps> = ({ mapLatitude, mapLongitude }: MapComponentModalProps) => {

  // Reference to the marker, which will be manipulated directly
  const markerRef = useRef<L.Marker | null>(null);

  // Custom GPS pin icon for the marker
  const svgIcon = ReactDOMServer.renderToStaticMarkup(<MdLocationPin size={32} color="red" />);
  const gpsPinIcon = new L.Icon({
    iconUrl: 'data:image/svg+xml;base64,' + btoa(svgIcon),
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });

  // Custom map actions to update the map based on changes in the position
  const MapActions = () => {

    // Get the map instance using the useMap hook
    const map = useMap();

    useEffect(() => {
      if (map) {

        // If a position is settled
        if (mapLatitude && mapLongitude) {

          // Create a new marker at the specified position if not existing
          if (!markerRef.current) {
            markerRef.current = L.marker([mapLatitude,mapLongitude], { icon: gpsPinIcon }).addTo(map);
          } else {
            // If the marker already exists, update its position
            markerRef.current.setLatLng([mapLatitude,mapLongitude]);
          }

          // Set the zoom level to 15 when a site is selected
          map.setZoom(15);

          // Update the map's center to the new position
          map.setView([mapLatitude,mapLongitude], map.getZoom());
        } else {
          // Remove the marker if it exists
          if (markerRef.current) {
            map.removeLayer(markerRef.current);
            markerRef.current = null;
          }

          // If no site is selected, set the zoom level to 5 (wide view)
          map.setZoom(5);

          // Update the map's center to the center of France
          map.setView([46.227638, 2.213749], map.getZoom());
        }
      }
    }, [map]);

    return null;
  };

  return (
    <MapContainer
      center={(mapLatitude && mapLongitude) ? [mapLatitude,mapLongitude] : [46.227638, 2.213749]}
      style={{ width: '100%', height: '100%' }}
    >
      {/* OpenStreetMap tile layer */}
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors <br> <a href='https://www.flaticon.com/free-icons/gps' title='gps icons'>Gps icons created by Freepik - Flaticon</a>"
      />

      {/* Marker */}
      {(mapLatitude && mapLongitude) && (
        <Marker position={[mapLatitude,mapLongitude]} icon={gpsPinIcon} />
      )}

      {/* Use the custom map actions */}
      <MapActions />
    </MapContainer>
  );
};

export default MapComponentModal;
