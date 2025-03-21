// Imports
import { LatLngExpression } from 'leaflet';

/**
 * Represents a site with relevant lake data.
 *
 * @interface Site
 * @property {string} code_lac - A unique code that identifies the lake.
 * @property {string} nom_lac - The name of the lake.
 * @property {number | null} lat_pla - The latitude of the lake's location.
 * @property {number | null} long_pla - The longitude of the lake's location.
 * @property {number | null} prof_max_pla - The maximum depth of the lake.
 */
export interface Site {
  code_lac: string;
  nom_lac: string;
  lat_pla: number | null;
  long_pla: number | null;
  prof_max_pla: number | null
}

/**
 * Represents a site with relevant lake data from the thermie database.
 *
 * @interface SiteThermie
 * @property {string} cd_entite_hydro - A unique code that identifies the lake.
 * @property {string} nom_entite_hydro - The name of the lake.
 */
export interface SiteThermie {
  cd_entite_hydro: string;
  nom_entite_hydro: string;
}

/**
 * Represents a station with its name and unique identifier.
 *
 * @interface Station
 * @property {string} cd_station - The unique code identifying the station.
 * @property {number} lat_station - The latitude of the station.
 * @property {number} long_station - The longitude of the station.
 */
export interface Station {
  cd_station: string;
  lat_station: number; 
  long_station: number;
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
 * @property {any} selectedStation - The value and label of the selected site to display on the map.
 * @property {number | null} latitude - The latitude of the selected station/site to display on the map.
 * @property {number | null} longitude - The longitude of the selected station/site to display on the map.
 * @property {LatLngExpression} position - The latitude and longitude coordinates for the map's center and marker.
 * @property {string} popupContent - The HTML content to display inside the popup on the marker.
 * @property {Site[]} sites - An array of all available sites to display on the map. Each site includes a unique code, name, and location (latitude and longitude).
 */
export interface MapComponentProps {
    selectedStation: { value: string, label: string };
    latitude: number | null;
    longitude: number | null;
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