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
 * @property {string} nom_int - The name identifying the producer.
 * @property {string} cd_int - The code identifying the producer.
 */
export interface Producer {
  nom_int: string;
  cd_int: string;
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
  selectedSite: { value: string, label: string };
  position: LatLngExpression;
  popupContent: string;
}

/**
 * Represents a row in an import table containing metadata about a file and its associated data.
 * 
 * @interface ImportTableRow
 * 
 * @property {string} fileName - The name of the file being imported.
 * @property {number} profondeur - The depth level of the data (e.g., measurement depth or hierarchy level).
 * @property {string} startDate - The start date of the data or file processing in ISO 8601 format.
 * @property {string} endDate - The end date of the data or file processing in ISO 8601 format.
 * @property {string} timezone - The timezone in which the data or file was generated or processed.
 * @property {string} parametre - The parameter associated with the data in the file.
 * @property {string} sensorSerialNumber - The serial number of the sensor used to collect the data.
 * @property {string} sensorModel - The model of the sensor used to collect the data.
 * @property {string} testDeviation - Any deviation found during the testing phase of the data.
 * @property {string} detectedErrors - Errors detected during the import or processing of the file.
 * @property {string} fileContent - A string representation of the content of the file.
 * @property {DateErrorDetail[]} fileErrors - A list of detailed errors related to the file's data, represented by DateErrorDetail objects.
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
 * @property {string} input_filename - The original name of the uploaded file.
 * @property {string} file_content - The Base64-encoded content of the uploaded file.
 * @property {number} depth_m - The depth (in meters) extracted from the file.
 * @property {string} start_date - The start date of the recorded data in ISO format (YYYY-MM-DD).
 * @property {string} end_date - The end date of the recorded data in ISO format (YYYY-MM-DD).
 * @property {string} param - The measured parameter (e.g., Temperature).
 * @property {string} SN - The sensor's serial number.
 * @property {string} TD - The test deviation result (e.g., "Oui" or "Non").
 * @property {string} errors - A list of detected errors in the file.
 * @property {string} output_filename - The name of the processed file.
 * @property {string} content_formated - The Base64-encoded content of the formatted file.
 * @property {DateErrorDetail[]} df_date_errors - Detailed information about detected date errors.
 */
export interface ReadTemperatureFileResponse {
  input_filename: string;
  file_content: string;
  depth_m: number;
  start_date: string;
  end_date: string;
  param: string;
  SN: string;
  TD: string;
  errors: string;
  output_filename: string;
  content_formated: string;
  df_date_errors: DateErrorDetail[];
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
}

/**
 * Props for the modal component that displays the errors of the file.
 *
 * @interface ViewFileErrorModalProps
 * @property {React.Dispatch<React.SetStateAction<boolean>>} setIsModalOpen - Function to set the modal's open/closed state.
 * @property {string} fileErrors - The errors detected in the file.
 */
export interface ViewFileErrorModalProps {
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  fileErrors: DateErrorDetail[];
}

/**
 * Props for the AddSensorModal.
 * 
 * @interface AddSensorModalProps
 * @property {Function} setIsModalSensorOpen - A function that sets the visibility of the modal. 
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 */
export interface AddSensorModalProps {
  setIsModalSensorOpen: (value: boolean) => void;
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

/**
 * Props for the `UserModal` component.
 * 
 * @interface UserModalProps
 * @property {Function} setIsModalUserOpen - A function that sets the visibility of the modal. 
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 * @property {Function} setIsUserInfoCompleted - A function that sets the completion state of the user information.
 * It takes a boolean value indicating whether the user's information is completed (true) or not (false).
 * @property {boolean} exitHidden - A boolean that determines whether the exit action (close modal) is disabled or not.
 */
export interface UserModalProps {
  setIsModalUserOpen?: (value: boolean) => void;
  setIsUserInfoCompleted?: (value: boolean) => void;
  exitHidden: boolean;
}