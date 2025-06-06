// Imports
import { LatLngExpression } from "leaflet";

/**
 * Represents a row in an import table containing metadata about a file and its associated data.
 * 
 * @interface ImportTableRow
 * 
 * @property {string} fileName - The name of the file being imported.
 * @property {string} profondeur - The depth level of the data (e.g., measurement depth or hierarchy level).
 * @property {string} startDate - The start date of the data or file processing in ISO 8601 format.
 * @property {string} endDate - The end date of the data or file processing in ISO 8601 format.
 * @property {string} timezone - The timezone in which the data or file was generated or processed.
 * @property {string} parametre - The parameter(s) associated with the data in the file.
 * @property {string} sensorSerialNumber - The serial number of the sensor used to collect the data.
 * @property {string} sensorModel - The model of the sensor used to collect the data.
 * @property {boolean} testDeviation - Indicates whether a deviation test has been provided (`true`) or not (`false`).
 * @property {{ date: string; value: string }} [testDeviationValues] - Optional deviation test data. Contains the test date and the numeric deviation value as strings.
 * @property {string} detectedErrors - Errors detected during the import or processing of the file, represented as a concatenated string.
 * @property {string} fileContent - A string representation of the full content of the file.
 * @property {DateErrorDetail[]} fileErrors - A list of detailed errors related to the file's data, represented by `DateErrorDetail` objects.
 */
export interface ImportTableRow {
  fileName: string;
  profondeur: string;
  startDate: string;
  endDate: string;
  timezone: string;
  parametre: string;
  sensorSerialNumber: string;
  sensorModel: string;
  testDeviation: boolean;
  testDeviationValues?: {
    date: string;
    value: string;
  };
  detectedErrors: string;
  fileContent: string;
  fileErrors: DateErrorDetail[];
}

/**
 * Represents an encoded file that is categorized by parameter.
 * 
 * This object is used when the API returns processed file outputs 
 * organized by parameter type. Each parameter maps to an encoded file
 * with its original filename and Base64-encoded content.
 *
 * @interface EncodedFile
 *
 * @property {string} filename - The original name of the file corresponding to the given parameter.
 * @property {string} content - The Base64-encoded content of the file.
 */
export interface EncodedFile {
  filename: string;
  content: string;
}

/**
 * Represents the response from the API when reading a temperature file.
 *
 * @interface ReadTemperatureFileResponse
 * @property {string[]} input_filename - The original name of the uploaded file.
 * @property {string[]} file_content - The Base64-encoded content of the uploaded file.
 * @property {number[]} depth_m - The depth (in meters) extracted from the file.
 * @property {string[]} start_date - The start date of the recorded data in ISO format (YYYY-MM-DD).
 * @property {string[]} end_date - The end date of the recorded data in ISO format (YYYY-MM-DD).
 * @property {string[]} timezone - The timezone associated with the data.
 * @property {string[]} param - The measured parameter (e.g., Temperature).
 * @property {string[]} SN - The sensor's serial number.
 * @property {string[]} errors - A list of detected errors in the file.
 * @property {string[]} content_formatted - The Base64-encoded content of the formatted file.
 * @property {DateErrorDetail[]} df_date_errors - Detailed information about detected date errors.
 * @property {string[]} [error] - An error message if an error occured during the API computing (optional).
 * @property {string[]} [details] - The details of the API error (optional).
 * @property {Record<string, EncodedFile>} files_by_param - A mapping of parameter names to their associated encoded files.
 */
export interface ReadTemperatureFileResponse {
  input_filename: string[];
  file_content: string[];
  depth_m: number[];
  start_date: string[];
  end_date: string[];
  timezone: string[];
  param: string[];
  SN: string[];
  errors: string[];
  content_formatted: string[];
  df_date_errors: DateErrorDetail[];
  error?: string[];
  details?: string[];
  files_by_param: Record<string, EncodedFile>;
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
 * @property {string} dataType - The type of data represented.
 * @property {string} timeZone - The time zone of the file.
 */
export interface ViewFileContentModalProps {
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  fileContent: string;
  fileName: string;
  dataType: string;
  timeZone: string;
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
 * @property {Function} setSensorModelOptions - A function to update the list of sensor model options in ImportPage.
 * @property {Function} setSelectedSensorModel - A function to update the selected sensor model in ImportPage.
 * @property {Function} updateEditedRow - A function to update the sensor model value in the edited row of the import table.
 * @property {SelectOption[]} sensorModelOptions - The current list of sensor model options in ImportPage.
 * @property {Unit[]} units - An array of all available units to display on the dropdown. 
 * @property {Method[]} methods - An array of all available methods to display on the dropdown.
 * @property {boolean} isLoading - A boolean indicating the loading state of the database request. 
 * @property {Function} [onCancel] - Optional function triggered when the modal is manually closed without submitting.
 */
export interface AddSensorModalProps {
  setIsModalSensorOpen: (value: boolean) => void;
  setSensorModelOptions: (value: React.SetStateAction<SelectOption[]>) => void;
  setSelectedSensorModel: (value: React.SetStateAction<SelectOption | null>) => void;
  updateEditedRow: (newSensorModel: string) => void;
  units: Unit[];
  methods: Method[];
  isLoading: boolean;
  onCancel?: () => void;
}

/**
 * Props for the AddSiteModal.
 * 
 * @interface AddSiteModalProps
 * @property {Function} setIsModalSiteOpen - A function that sets the visibility of the modal. 
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 */
export interface AddSiteModalProps {
  setIsModalSiteOpen: (value: boolean) => void;
}

/**
 * Props for the AddStationModal.
 * 
 * @interface AddStationModalProps
 * @property {LatLngExpression} sitePosition - The latitude and longitude values of the selected site.
 * @property {Function} setIsModalStationOpen - A function that sets the visibility of the modal. 
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 */
export interface AddStationModalProps {
  sitePosition: LatLngExpression;
  setIsModalStationOpen: (value: boolean) => void;
}

/**
 * Represents a mapping of error messages categorized by different types.
 * 
 * @interface ErrorTypeMap
 * @property {string[]} type - A list of error messages related to the type errors.
 * @property {string[]} site - A list of error messages related to site-specific issues.
 * @property {string[]} format - A list of error messages related to the format of the file.
 * @property {string[]} exist - A list of error messages related to the existence of the file.
 * @property {string[]} api - A list of error messages related to the R api script.
 */
export interface ErrorTypeMap {
  type: string[];
  site: string[];
  format: string[];
  exist: string[];
  api: string[]
};

/**
 * Props for the AddDeviationTestModal.
 * 
 * @interface AddDeviationTestModalProps
 * 
 * @property {function} setIsModalDeviationTestOpen - Function to toggle the visibility of the modal.
 * @property {Partial<ImportTableRow>} editedRow - The currently selected row being edited.
 * @property {React.Dispatch<React.SetStateAction<Partial<ImportTableRow>>>} setEditedRow - Setter to update the selected row's state.
 * @property {React.Dispatch<React.SetStateAction<ImportTableRow[]>>} setImportedItems - Setter to update the global list of imported items, allowing persistence of the deviation test data.
 */
export interface AddDeviationTestModalProps {
  setIsModalDeviationTestOpen: (value: boolean) => void;
  editedRow: Partial<ImportTableRow>;
  setEditedRow: React.Dispatch<React.SetStateAction<Partial<ImportTableRow>>>;
  setImportedItems: React.Dispatch<React.SetStateAction<ImportTableRow[]>>;
}

/**
 * Represents a sensor with its name.
 *
 * @interface Sensor
 * @property {string} name - The name identifying the sensor.
 */
export interface Sensor {
  name: string;
}

/**
 * Represents a unit with its code, name and description.
 *
 * @interface Unit
 * @property {string} cd_urf - The code identifying the unit.
 * @property {string} lb_urf - The description of the unit.
 * @property {string} sym_urf - The name of the unit.
 */
export interface Unit {
  cd_urf: string;
  lb_urf: string;
  sym_urf: string
}

/**
 * Represents a method with its code and description.
 *
 * @interface Method
 * @property {string} cd_met - The code identifying the method.
 * @property {string} nom_met - The description of the method.
 */
export interface Method {
  cd_met: string;
  nom_met: string
}