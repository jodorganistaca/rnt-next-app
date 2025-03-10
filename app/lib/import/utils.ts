// Imports
import Papa from 'papaparse';
import { ImportTableRow, ReadTemperatureFileResponse } from '@/types/global';

/**
 * Function to validate the file.
 * 
 * @param file - The file to validate.
 * @param setErrorMessage - The setter for the error message state.
 * @param parseCSV - The function that handles CSV parsing.
 */
export const validateAndParseFile = (
  file: File,
  site: string, 
  parseCSV: (file: File) => void,) => {
  return new Promise<void>((resolve, reject) => {
      // Check that the file has a .txt or .csv extension
      if (!file.name.endsWith(".txt") && !file.name.endsWith(".csv")) {
        reject("Seuls les fichiers .txt ou .csv sont autorisés.");
        return;
      }

      if (!file.name.split('_')[0].startsWith(site)) {
        reject(`Seuls les fichiers liés à la station sélectionnée précédemment sont autorisés (commençant par ${site})`);
        return;
      }

      // Ensure the file name matches the required format: "string_number.txt" or "string_number_(anything).txt"
      if (!/^[A-Za-z]+\d+_\d+(_[A-Za-z0-9_]+)?\.(txt|csv)$/.test(file.name)) {
        reject("Le nom du fichier doit être sous la forme 'codelac_profondeur.txt' ou 'codelac_profondeur_(texte).txt'.");
        return;
      }

      // Clear error if valid and parse CSV
      parseCSV(file);
      resolve();
  });
};
/**
 * Parses the provided CSV file, processes the data, and updates the imported items state.
 * This function uploads the file to the server for parsing and then updates the imported items list with the parsed data.
 * 
 * @param {File} file - The CSV file to parse. The file is uploaded to a server for processing.
 * @param {React.Dispatch<React.SetStateAction<ImportTableRow[]>>} setImportedItems - The setter function to update the state of the imported items.
 * @param {ImportTableRow[]} importedItems - The current list of imported items. This is used to ensure that the file is not added multiple times.
 * 
 * @throws {Error} Throws an error if the file upload or parsing process fails.
 */
export const parseCSV = async (
  file: File, setImportedItems: React.Dispatch<React.SetStateAction<ImportTableRow[]>>,
  importedItems: ImportTableRow[],
  site: string,
  siteMaxDepth: number,
  startDate: string,
  endDate: string,
  startHour: string,
  endHour: string,
  paramCodes: string
) => {
  // Ensure the file is not already in the table by checking the file name
  const existingFile = importedItems.find(item => item.fileName === file.name);
  if (existingFile) {
    return;
  }

  try {
    // Create a FormData object to prepare the file for uploading
    const formdata = new FormData();
    formdata.append("file", file);

    // Define the request options to include the POST method and the file body
    const requestOptions = {
      method: "POST",
      body: formdata
    };

    console.log(site,
      siteMaxDepth,
      startDate,
      endDate,
      startHour,
      endHour,
      paramCodes);

    // Send a POST request to the server to process the file and get the parsed data
    const response = await fetch(
      `${process.env.RAPI_HOST}/2/read_temperature_file?` +
      `site_name=${site}&` +
      `site_max_depth=${siteMaxDepth}&` +
      `start_date=${startDate}&` +
      `end_date=${endDate}&` +
      `start_hour=${startHour}&` +
      `end_hour=${endHour}&` +
      `param_codes=${paramCodes}`, requestOptions);
        
        
    console.log("response: ", response);

    // Check if the server response is successful (status 200-299)
    if (!response.ok) {
      throw new Error(`Error: ${response.status} - ${response.statusText}`);
    }

    // Parse the response JSON to get the result of the file processing
    const result: ReadTemperatureFileResponse = await response.json();

    // Prepare the parsed data to be added to the imported items list
    const parsedData: ImportTableRow = {
      fileName: result.input_filename, // Use input_filename from API
      profondeur: parseFloat(result.depth_m.toString()),
      startDate: new Date(result.start_date).toLocaleDateString(),
      endDate: new Date(result.end_date).toLocaleDateString(),
      timezone: "UTC",
      parametre: result.param,
      sensorSerialNumber: result.SN,
      sensorModel: "LGR-Model",
      testDeviation: result.TD,
      detectedErrors: result.df_date_errors.length > 0 ? "Oui" : "Non",
      fileContent: result.content_formated,
      fileErrors: result.df_date_errors || [],
    };

    // Update the imported items state with the new parsed data
    setImportedItems(prevItems => [...prevItems, parsedData]);

  } catch (error) {
    console.error("Upload failed:", error);
  }
};

/**
 * Parses a CSV string into an array of objects with specific columns mapped to properties.
 * The CSV data is expected to have rows where each row is separated by a line break, and columns are delimited by a semicolon (`;`).
 * The function processes the CSV data to extract certain columns and return them in an array of objects with specific keys (`id`, `date`, and `value`).
 * 
 * @param {string} csvString - The CSV string to parse.
 * @returns {Array} - An array of objects where each object represents a row of data with the following properties:
 *                    `id`: The index of the row in the array.
 *                    `date`: The date in the second column (parsed as a JavaScript Date object).
 *                    `value`: The value in the sixth column (parsed as a floating point number).
 */
export const parseFileContent = (csvString: string) => {
  // Split the CSV string into rows based on line breaks.
  const rawRows = csvString.split('\n');

  // Remove the header row and split each remaining row by the ';' delimiter to get columns.
  const rows = rawRows.slice(1).map(row => row.split(';'));

  // Map over each row to create an object with the desired fields (id, date, and value).
  return rows.map((row, index) => ({
    id: index,
    date: new Date(row[1]),
    value: parseFloat(row[5])
  }))
};

/**
 * Decodes a Base64 encoded string into a UTF-8 string.
 * 
 * This function performs the following steps:
 * 1. It decodes the Base64 string into a binary string using `atob`.
 * 2. It then converts the binary string into a byte array using `Uint8Array`.
 * 3. It uses the `TextDecoder` API to convert the byte array into a UTF-8 string.
 * 
 * @param {string} base64 - The Base64 encoded string to decode.
 * @returns {string} - The decoded UTF-8 string.
 * 
 * @example
 * const base64String = "SGVsbG8gd29ybGQh";  // "Hello world!" in Base64
 * const decodedString = decodeBase64ToUTF8(base64String);
 * console.log(decodedString);  // Outputs: "Hello world!"
 */
export const decodeBase64ToUTF8 = (base64: string) => {
  // Decode base64 to binary string
  const binaryString = atob(base64);

  // Convert binary string into byte array
  const byteArray = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    byteArray[i] = binaryString.charCodeAt(i);
  }

  // Decode the byte array to a UTF-8 string
  const decoder = new TextDecoder('utf-8');
  return decoder.decode(byteArray);
};