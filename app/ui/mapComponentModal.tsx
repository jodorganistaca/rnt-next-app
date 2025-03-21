// Imports
import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapComponentModalProps } from '@/types/station';
import { MdLocationPin } from "react-icons/md";
import ReactDOMServer from 'react-dom/server';

/**
 * `MapComponentModal` is a React functional component that renders a Leaflet map. It displays a marker 
 * at a specified geographic location, centers the map on that position, and adjusts the zoom level.
 * If a location is provided, a custom GPS pin marker is placed on the map, and the map will zoom in 
 * to the selected site. If no position is provided, the map will display a default view centered 
 * on France with a lower zoom level.
 * 
 * @component
 * @param {MapComponentModalProps} props - The props object for the MapComponentModal.
 * @param {LatLngExpression} props.position - The latitude and longitude for the marker's position.
 *   If `position` is provided, the map will center on that location and place a marker there.
 *   If not provided, the map will be centered on France with a zoom level of 5.
 * 
 * @returns {JSX.Element} The rendered map with the marker, popup, and dynamic zoom and center actions.
 */
const MapComponentModal: React.FC<MapComponentModalProps> = ({ position }: MapComponentModalProps) => {
  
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
            if (position) {

                // Create a new marker at the specified position if not existing
                if (!markerRef.current) {
                    markerRef.current = L.marker(position, { icon: gpsPinIcon }).addTo(map);
                } else {
                    // If the marker already exists, update its position
                    markerRef.current.setLatLng(position);
                }

                // Set the zoom level to 15 when a site is selected
                map.setZoom(15);

                // Update the map's center to the new position
                map.setView(position, map.getZoom());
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
        }, [map, position]);

        return null;
    };

  return (
    <MapContainer
        center={position ? position : [46.227638, 2.213749]}
        style={{ width: '100%', height: '100%' }}
    >
        {/* OpenStreetMap tile layer */}
        <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors <br> <a href='https://www.flaticon.com/free-icons/gps' title='gps icons'>Gps icons created by Freepik - Flaticon</a>"
        />

        {/* Marker */}
        {(position) && (
            <Marker position={position} icon={gpsPinIcon}/>
        )}

        {/* Use the custom map actions */}
        <MapActions/>
    </MapContainer>
  );
};

export default MapComponentModal;
