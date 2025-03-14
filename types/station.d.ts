// Imports
import { LatLngExpression } from 'leaflet';

/**
 * Represents a site with relevant lake data.
 *
 * @interface Site
 * @property {string} code_lac - A unique code that identifies the lake.
 * @property {string} nom_lac - The name of the lake.
 * @property {number} lat_pla - The latitude of the lake's location.
 * @property {number} long_pla - The longitude of the lake's location.
 */
export interface Site {
    code_lac: string;
    nom_lac: string;
    lat_pla: number;
    long_pla: number;
}

/**
 * Represents a station with its name and unique identifier.
 *
 * @interface Station
 * @property {string} nom_station - The name of the station.
 * @property {string} cd_station - The unique code identifying the station.
 */
export interface Station {
    nom_station: string;
    cd_station: string;
}

/**
 * Represents the last recorded date for a specific station.
 *
 * @interface LastStationDate
 * @property {string} cd_station - The unique code identifying the station.
 * @property {string} max - The maximum or most recent date when data was recorded at the station.
 */
export interface LastStationDate {
    cd_station: string;
    max: string;
}

/**
 * Represents the properties expected by the MapComponent, which renders a Leaflet map.
 *
 * @interface MapComponentProps
 * @property {string} selectedSite - The ID or name of the selected site to display on the map.
 * @property {LatLngExpression} position - The latitude and longitude coordinates for the map's center and marker.
 * @property {string} popupContent - The HTML content to display inside the popup on the marker.
 * @property {Site[]} sites - An array of all available sites to display on the map. Each site includes a unique code, name, and location (latitude and longitude).
 */
export interface MapComponentProps {
    selectedSite: { value: string, label: string };
    position: LatLngExpression;
    popupContent: string;
    sites: Site[];
}

/**
 * Represents the properties expected by the MapComponentModal, which renders a Leaflet map.
 *
 * @interface MapComponentModalProps
 * @property {LatLngExpression} position - The latitude and longitude coordinates for the map's center and marker.
 */
export interface MapComponentModalProps {
    position: LatLngExpression | null;
}