// Imports
import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapComponentProps } from '@/types/station';
import { MdLocationPin } from "react-icons/md";
import { IoPin } from "react-icons/io5";
import ReactDOMServer from 'react-dom/server';

/**
 * MapComponent renders a Leaflet map with a marker and its popup.
 * It centers the map on the provided position, places a marker if a site is selected,
 * and displays the corresponding popup with dynamic content.
 * The map's zoom level is adjusted based on whether a site is selected.
 *
 * @param {MapComponentProps} props - The props for the MapComponent.
 * @returns JSX.Element - A Leaflet map containing the marker, popup, and map actions.
 */
const MapComponent: React.FC<MapComponentProps> = ({ selectedStation, latitude, longitude, position, popupContent, sites }: MapComponentProps) => {

    // Reference to the marker, which will be manipulated directly.
    const markerRef = useRef<L.Marker | null>(null);

    // Custom GPS pin icon for the marker of the sites.
    const svgIconSite = ReactDOMServer.renderToStaticMarkup(<MdLocationPin size={32} color="red" />);
    const gpsPinIconSite = new L.Icon({
        iconUrl: 'data:image/svg+xml;base64,' + btoa(svgIconSite),
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
    });

    // Custom GPS pin icon for the marker of the stations.
    const svgIconStation = ReactDOMServer.renderToStaticMarkup(<IoPin size={32} color="red" />);
    const gpsPinIconStation = new L.Icon({
        iconUrl: 'data:image/svg+xml;base64,' + btoa(svgIconStation),
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
    });

    // Custom map actions to update the map based on changes in the selected site, position, or popup content.
    const MapActions = () => {

        // Get the map instance using the useMap hook.
        const map = useMap();

        useEffect(() => {
            if (map) {

                // If the latitude and longitude values are not null
                if (latitude && longitude) {

                    if (selectedStation) {
                        // Create a new marker at the specified position if not existing.
                        if (!markerRef.current) {
                            markerRef.current = L.marker(position, { icon: gpsPinIconStation }).addTo(map);
                        } else {
                            // If the marker already exists, update its position.
                            markerRef.current.setLatLng(position);
                        }

                        // Bind the popup content to the marker and open it.
                        if (markerRef.current) {
                            markerRef.current.bindPopup(popupContent);
                            markerRef.current.openPopup();
                        }
                    } else {
                        // Remove the marker if it exists
                        if (markerRef.current) {
                            map.removeLayer(markerRef.current);
                            markerRef.current = null;
                        }
                    }

                    // Set the zoom level to 10 when a site is selected.
                    map.setZoom(15);
                } else {
                    // Remove the marker if it exists
                    if (markerRef.current) {
                        map.removeLayer(markerRef.current);
                        markerRef.current = null;
                    }

                    // If no site is selected, set the zoom level to 5 (wide view).
                    map.setZoom(5);
                }

                // Update the map's center to the new position.
                map.setView(position, map.getZoom());
            }
        }, [map, position, popupContent]);

        return null;
    };

    return (
        <MapContainer
            center={position}
            style={{ width: '100%', height: '100%' }}
        >
            {/* OpenStreetMap tile layer */}
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors <br> <a href='https://www.flaticon.com/free-icons/gps' title='gps icons'>Gps icons created by Freepik - Flaticon</a>"
            />

            {/* Only render markers if 'sites' is defined, has items, and lat_pla and long_pla are not null */}
            {sites && sites.length > 0 && sites.map((site) => (
                // Check that lat_pla and long_pla are valid (not null or undefined)
                site.lat_pla != null && site.long_pla != null && (
                    <Marker key={site.code_lac} position={[site.lat_pla, site.long_pla]} icon={gpsPinIconSite}>
                        <Popup closeButton={false}>
                            <div>
                                <strong>{site.nom_lac}</strong>
                                <br />
                                <span>Code Lac: {site.code_lac}</span>
                            </div>
                        </Popup>
                    </Marker>
                )
            ))}

            {/* Marker with popup */}
            {(selectedStation && latitude && longitude) && (
                <Marker position={position} icon={gpsPinIconStation}>
                    <Popup>
                        <div dangerouslySetInnerHTML={{ __html: popupContent }} />
                    </Popup>
                </Marker>
            )}

            {/* Use the custom map actions */}
            <MapActions />
        </MapContainer>
    );
};

export default MapComponent;
