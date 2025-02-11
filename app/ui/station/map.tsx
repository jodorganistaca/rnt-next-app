'use client'

// Imports
import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L, { LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import ReactDOMServer from 'react-dom/server';

// Import the gps pin icon
const gpsPinIcon = new L.Icon({
    iconUrl: 'gps.png',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
});

interface MapProps {
    latitude: number;
    longitude: number;
    selectedSite: string;
    selectedStation: string;
}

export function MapComponent({ latitude, longitude, selectedSite, selectedStation }: MapProps) {

    // Set the position of the map
    const [position, setPosition] = useState<LatLngExpression>([latitude, longitude]);

    // Ref to keep track of the marker and popup without resetting on map re-render
    const markerRef = useRef<L.Marker | null>(null);

    // State to track popup open/close
    const [popupContent, setPopupContent] = useState<string>("")

    // Function to generate the table for popup content
    const generatePopupContent = () => {
    return (
        <table className="table-auto w-full border-collapse">
        <tbody>
            <tr>
            <td className="border px-4 py-2 font-bold">Nom du site</td>
            <td className="border px-4 py-2 text-gray-600">{selectedSite || 'Non sélectionné'}</td>
            </tr>
            <tr>
            <td className="border px-4 py-2 font-bold">Code de la station</td>
            <td className="border px-4 py-2 text-gray-600">{selectedStation || 'Non sélectionné'}</td>
            </tr>
            <tr>
            <td className="border px-4 py-2 font-bold">Date de la dernière donnée bancarisée</td>
            <td className="border px-4 py-2 text-gray-600"></td>
            </tr>
        </tbody>
        </table>
    );
    };

    // Update the popup content whenever any value changes
    useEffect(() => {
    // Convert JSX to HTML string
    const htmlContent = ReactDOMServer.renderToString(generatePopupContent());
    setPopupContent(htmlContent);
    }, [selectedSite, selectedStation]);
    
    // Update the position coordinates
    useEffect(() => {
        setPosition([latitude, longitude]);
      }, [latitude, longitude]);

    // Custom hook to interact with the map instance
    const MapActions = () => {
        const map = useMap()  // Use map hook to access the map instance
        useEffect(() => {
            if (map) {
            // Check if the marker already exists, if not, create it
            if (!markerRef.current) {
                markerRef.current = L.marker(position, { icon: gpsPinIcon }).addTo(map);
            }
    
            // Update the popup content
            if (markerRef.current) {
                markerRef.current.bindPopup(popupContent);
            }
    
            // Automatically open the popup when the map is loaded
            if (markerRef.current) {
                markerRef.current.openPopup();
            }
            }
        }, [map, popupContent])
    
        return null
    }

    return (
        <MapContainer
            center={position}
            zoom={10}
            style={{ width: '100%', height: '100%' }}
        >
            {/* OpenStreetMap tile layer */}
            <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors <br> <a href='https://www.flaticon.com/free-icons/gps' title='gps icons'>Gps icons created by Freepik - Flaticon</a>"
            />

            {/* Marker with popup */}
            <Marker position={position} icon={gpsPinIcon}>
            <Popup>
                <div dangerouslySetInnerHTML={{ __html: popupContent }}/>
            </Popup>
            </Marker>

            {/* Use the custom map actions */}
            <MapActions/>
        </MapContainer>
    )

}


