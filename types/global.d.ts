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
  selectedSite: string;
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
  fileContent: string;
  fileErrors: DateErrorDetail[];
}

/**
 * Represents the response from the API when reading a temperature file.
 *
 * @interface ReadTemperatureFileResponse
 * @property {string} name - The name of the uploaded file.
 * @property {string} param - The parameter recorded (e.g., Temperature).
 * @property {number} depth_m - The depth (in meters) extracted from the file.
 * @property {string} start_date - The start date of the data in ISO format (YYYY-MM-DD).
 * @property {string} end_date - The end date of the data in ISO format (YYYY-MM-DD).
 * @property {string} SN - The sensor's serial number.
 * @property {string} TD - The test deviation result.
 * @property {string} errors - Any detected errors in the file.
 * @property {string} file_name - The name of the processed file.
 * @property {string} file_content - The Base64-encoded content of the processed file.
 */
export interface ReadTemperatureFileResponse {
  name: string;
  depth_m: number;
  start_date: string;
  end_date: string;
  param: string;
  SN: string;
  TD: string;
  errors: string;
  file_name: string;
  file_content: string;
}

/**
 * Represents the response from the API when an error occurs while reading a temperature file.
 *
 * @interface ReadTemperatureFileErrorResponse
 * @property {string[]} error - List of error messages encountered during file processing.
 * @property {DateErrorDetail[]} details - Detailed information about the errors, including affected rows.
 */
interface ReadTemperatureFileErrorResponse {
  error: string[];
  details: DateErrorDetail[];
}

/**
 * Represents the details of a date-related error in a CSV file.
 *
 * @interface DateErrorDetail
 * @property {string} date - The date that caused the error.
 * @property {number} diff_hour - The difference in hours causing the issue.
 * @property {number} row_index - The row index in the file where the error occurred.
 * @property {string} date_error - The specific date error description (e.g., "missing").
 */
interface DateErrorDetail {
  date: string;
  diff_hour: number;
  row_index: number;
  date_error: string;
}

/**
 * Props for the modal component that displays the file content.
 *
 * @interface ViewFileContentModalProps
 * @property {React.Dispatch<React.SetStateAction<boolean>>} setIsModalOpen - Function to set the modal's open/closed state.
 * @property {string} fileContent - The Base64-encoded file content to be displayed.
 * @property {string} fileName - The name of the file.
 */
export interface ViewFileContentModalProps {
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  fileContent: string;
  fileName: string;
  fileErrors: DateErrorDetail[];
}