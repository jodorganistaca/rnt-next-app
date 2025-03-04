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
 * Represents a producer of data with its name and code.
 *
 * @interface Producer
 * @property {string} name_and_code - The name and code identifying the producer.
 */
export interface Producer {
    nom_int: string;
    cd_int: string;
}

/**
 * Represents the properties expected by the MapComponent, which renders a Leaflet map.
 *
 * @interface MapComponentProps
 * @property {string} selectedSite - The ID or name of the selected site to display on the map.
 * @property {LatLngExpression} position - The latitude and longitude coordinates for the map's center and marker.
 * @property {string} popupContent - The HTML content to display inside the popup on the marker.
 */
export interface MapComponentProps {
  selectedSite: {value: string, label: string};
  position: LatLngExpression;
  popupContent: string;
}

/**
 * Represents a row in the import table.
 *
 * @interface ImportTableRow
 * @property {string} fileName - The name of the imported file.
 * @property {number} profondeur - The depth extracted from the file name (in meters).
 * @property {string} startDate - The start date of the data in the file.
 * @property {string} endDate - The end date of the data in the file.
 * @property {string} timezone - The timezone of the recorded data.
 * @property {string} parametre - The parameter being recorded (e.g., Temperature).
 * @property {string} sensorSerialNumber - The serial number of the sensor.
 * @property {string} sensorModel - The model of the sensor.
 * @property {string} testDeviation - The test deviation result.
 * @property {string} detectedErrors - Any detected errors in the file.
 */
export interface ImportTableRow {
    fileName: string;
    profondeur: number;
    startDate: string;
    endDate: string;
    timezone: string;
    parametre: string;
    sensorSerialNumber: string;
    sensorModel: string;
    testDeviation: string;
    detectedErrors: string;
}

/**
 * Props for the AddSiteComponent.
 * 
 * @interface AddSiteComponentProps
 * @property {Function} setIsModalSiteOpen - A function that sets the visibility of the modal. 
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 */
export interface AddSiteComponentProps {
    setIsModalSiteOpen: (value: boolean) => void;
}

/**
 * Props for the AddStationComponent.
 * 
 * @interface AddStationComponentProps
 * @property {Function} setIsModalStationOpen - A function that sets the visibility of the modal. 
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 */
export interface AddStationComponentProps {
    setIsModalStationOpen: (value: boolean) => void;
}