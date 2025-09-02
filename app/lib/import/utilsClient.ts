
// Imports
import { ParamCode } from '@/types/globals';
import { ImportTableRow, ReadTemperatureFileResponse, ErrorTypeMap } from '@/types/import';
import { Bounce, toast } from 'react-toastify';

// Base URL for API calls, from env or defaults to empty string.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/**
 * Validates a file based on specific criteria.
 * 
 * @param name - The name of the file to be validated.
 * @param site - The site name that the file should start with.
 * @param size - The size of the file in bytes.
 * @param importedItems - The list of already imported items to check for duplicates.
 * 
 * @returns A Promise that resolves if the file is valid and rejects with an error type if invalid.
 *          Possible error types are: "type" (wrong file extension), "site" (incorrect site name in the file),
 *          "format" (file name does not match the required format), "exist" (file already exists in the table)
 *          and "size" (file is too large for upload).
 */
export const validateFile = (
  name: string,
  site: string,
  size: number,
  importedItems: ImportTableRow[]
) => {
  return new Promise<void>((resolve, reject) => {
    // Check for valid file extensions (.txt or .csv), case-insensitive
    if (!/\.(txt|csv)$/i.test(name)) {
      reject("type");
      return;
    }

    // Ensure the file name starts with the site name
    if (!name.split('_')[0].startsWith(site)) {
      reject("site");
      return;
    }

    // string_number[optional f|v|u][_anything].txt/csv (case-insensitive)
    const pattern = /^[A-Za-z0-9]+_\d+(f|v|u)?(_[A-Za-z0-9_.]+)?\.(txt|csv)$/i;
    if (!pattern.test(name)) {
      reject("format");
      return;
    }

    // Ensure the file is not already in the table by checking the file name
    const existingFile = importedItems.some(item => item.fileName === name);
    if (existingFile) {
      reject("exist")
      return;
    }
    // Check file size (max 200MB = 200 * 1024 * 1024 bytes)
    const maxSizeInBytes = 200 * 1024 * 1024;
    if (size > maxSizeInBytes) {
      reject("size");
      return;
    }

    // Resolve if the file name is clean
    resolve();
  });
};


/**
 * Parses a CSV string into an array of objects with specific columns mapped to properties.
 * The CSV data is expected to have rows where each row is separated by a line break, and columns are delimited by a semicolon (`;`).
 * The function processes the CSV data to extract certain columns and return them in an array of objects with specific keys 
 * (`id`, `dateRaw`, `date`, and `value`).
 * 
 * @param {string} csvString - The CSV string to parse.
 * @returns {Array} - An array of objects where each object represents a row of data with the following properties:
 *                    `id`: The index of the row in the array.
 *                    `dateRaw`: The original date in the first column (parsed as a JavaScript Date object).
 *                    `date`: The date in the second column (parsed as a JavaScript Date object).
 *                    `value`: The value in the sixth column (parsed as a floating point number).
 */
export const parseFileContent = (csvString: string) => {
  // Split the CSV string into rows based on line breaks.
  const rawRows = csvString.split('\n');

  // Remove the header row and split each remaining row by the ';' delimiter to get columns.
  const rows = rawRows.slice(1).map(row => row.split(';'));

  // Map over each row to create an object with the desired fields (id, dateRaw, date, and value).
  return rows.map((row, index) => ({
    id: index,
    dateRaw: new Date(row[0]),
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

/**
 * Displays an error message based on the provided error type and files.
 * 
 * This function generates an error message tailored to the type of error encountered (e.g., file type, site mismatch, existing file or format issues) 
 * and updates the error message state with the generated message.
 * 
 * @param {string[]} errorFiles - An array of file names that caused errors.
 * @param {string} errorName - The type of error encountered. Possible values: "type", "site", "format", or others.
 * @param {Function} setErrorMessage - A setter function to update the error message state.
 * @param {string} [siteSelected] - The site name that the file should be associated with (used when the error is related to the site).
 * Optional, defaults to `undefined`.
 * 
 * @returns {void} This function does not return anything. It updates the error message state.
 */
export const displayErrorMessages = (
  errorFiles: string[],
  errorName: string,
  setErrorMessage: (message: string) => void,
  siteSelected?: string,
) => {
  // Set the error message only if errors are detected
  if (errorFiles.length > 0) {
    const message = `Une erreur est survenue dans le${errorFiles.length > 1 ? "s fichiers suivants" : " fichier suivant"} : ${errorFiles.join(", ")}. \n` +
      (
        errorName === "type" ? `Seuls les fichiers .txt ou .csv sont autorisés` :
        errorName === "site" ? `Seuls les fichiers liés à la station sélectionnée précédemment sont autorisés (commençant par ${siteSelected})` :
        errorName === "format" ? `Le nom du fichier doit être sous la forme 'codelac_profondeur.txt/csv' ou 'codelac_profondeur_(texte).txt/csv'` :
        errorName === "api" ? `L'exécution du script de l'API a échoué. Veuillez vous adresser aux développeurs.` :
        errorName === "size" ? `Certains fichiers dépassent la taille maximale autorisée de 200 Mo.` :
        `Seuls les fichiers ayant un nom différent de ceux déjà importés sont acceptés.`
      );
    setErrorMessage(message);
  }
};

/**
 * Displays a toast notification with a message based on the provided type (error or success).
 * 
 * This function triggers a toast notification in the top-right corner of the screen with the specified message and type.
 * The toast message will be cleared once the notification is closed.
 * 
 * @param {string | null} message - The message to be displayed in the toast. If null, no message is shown.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setMessage - The setter function to update the message state.
 * @param {'error' | 'success'} type - The type of toast notification to display. It can be either 'error' or 'success'.
 * 
 * @returns {void} This function does not return anything. It triggers a toast notification.
 */
export const showToast = (
  message: string | null,
  setMessage: React.Dispatch<React.SetStateAction<string | null>>,
  type: 'error' | 'success'
) => {
  toast[type](message, {
    containerId: "import_error",
    position: "top-right",
    autoClose: false,
    hideProgressBar: true,
    closeOnClick: true,
    pauseOnHover: false,
    draggable: true,
    progress: undefined,
    theme: "colored",
    transition: Bounce,
    onClose: () => {
      setMessage(null);
    },
  });
};

/**
 * Fetches the sensor model associated with a given serial number by sending a POST request to the `/api/import` endpoint.
 * 
 * This function is used to retrieve the model name of a sensor based on its serial number. It sends the serial number
 * to the backend API and expects a JSON response containing the corresponding sensor model.
 * 
 * If the request is successful and a model is found, the model string is returned. If no model is found or an error occurs,
 * an empty string is returned.
 * 
 * @param {string} serialNumber - The serial number of the sensor whose model needs to be fetched.
 * 
 * @returns {Promise<string>} A promise that resolves to the sensor model as a string, or an empty string if not found or an error occurs.
 */
const fetchSensorModelFromSerial = async (serialNumber: string): Promise<string> => {
  try {
    // Send a POST request to the backend API with the sensor serial number
    const response = await fetch(`${basePath}/api/import`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ serialNumber }),
    });

    // Parse the JSON response from the server
    const data = await response.json();

    // Return the sensor model if found, otherwise return an empty string
    return data.sensorModel || "";
  } catch (error) {
    console.error('Erreur lors de la récupération du modèle du capteur:', error);
    return "";
  }
};

/**
 * Parses the provided CSV file, processes the data, and updates the imported items state.
 * This function uploads the file to the server for parsing and then updates the imported items list with the parsed data.
 * 
 * @param {File} file - The CSV file to parse. The file is uploaded to a server for processing.
 * @param {React.Dispatch<React.SetStateAction<ImportTableRow[]>>} setImportedItems - The setter function to update the state of the imported items.
 * @param {string} site - The name of the site to be included in the request for file parsing.
 * @param {number} siteMaxDepth - The maximum depth of the site to be included in the request for file parsing.
 * @param {string} startDate - The start date for the data to be parsed.
 * @param {string} endDate - The end date for the data to be parsed.
 * @param {string} startHour - The start hour for the data to be parsed.
 * @param {string} endHour - The end hour for the data to be parsed.
 * @param {ParamCode[]} paramCodes - An array of parameter codes to be included in the request for file parsing.
 * 
 * @returns {Promise<void>} A Promise that resolves if the file is valid and rejects with an error type if invalid.
 *          Possible error types are: "type" (wrong file extension), "site" (incorrect site name in the file),
 *          "format" (file name does not match the required format), and "exist" (file already exists in the table).
 */
export const importAPI = async (
  file: File,
  setImportedItems: React.Dispatch<React.SetStateAction<ImportTableRow[]>>,
  site: string,
  siteMaxDepth: number | null,
  startDate: string,
  endDate: string,
  startHour: string,
  endHour: string,
  paramCodes: ParamCode[]
) => {

  return new Promise<void>(async (resolve, reject) => {
    // Create a FormData object to prepare the file for uploading
    const formdata = new FormData();
    formdata.append("file", file);

    // Define the request options to include the POST method and the file body
    const requestOptions = {
      method: "POST",
      body: formdata
    };

    // Edit the parameters code
    const editedParamCodes = paramCodes.map(param => `&param_codes=${param.value}`).join('');

    // Send a POST request to the server to process the file and get the parsed data
    const response = await fetch(
      `${process.env.RAPI_HOST}/read_temperature_file/?` +
      `site_name=${site}&` +
      `${siteMaxDepth ? `site_max_depth=${siteMaxDepth}&` : ""}` +
      `start_date=${startDate}&` +
      `end_date=${endDate}&` +
      `start_hour=${startHour}&` +
      `end_hour=${endHour}` +
      `${editedParamCodes}`, requestOptions);

    // Check if the server response is successful (status 200-299)
    if (!response.ok) {
      reject("api");
      return;
    }

    // Parse the response JSON to get the result of the file processing
    const result: ReadTemperatureFileResponse = await response.json();

    // If an error occured within the API
    if (result.error) {
      reject("api");
      return;
    }

    // Prepare the parsed data to be added to the imported items list
    const parsedData: ImportTableRow[] = [];

    // Fetch the sensor model if available
    const sensorSerialNumber = result.SN[0];
    const sensorModel = sensorSerialNumber ? await fetchSensorModelFromSerial(sensorSerialNumber) : "";

    // Iterate over each parameter
    result.param.forEach((p) => {
      const paramFile = result.files_by_param[`param_${p}`];
      parsedData.push(
        {
          fileName: result.input_filename[0],
          profondeur: result.depth_m ? result.depth_m[0].toString() : "",
          startDate: new Date(result.start_date[0]).toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
          endDate: new Date(result.end_date[0]).toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
          timezone: result.timezone[0],
          parametre: p,
          sensorSerialNumber,
          testDeviation: false,
          sensorModel,
          detectedErrors: result.df_date_errors.length > 0 ? "Oui" : "Non",
          fileContent: paramFile?.content[0] || result.content_formatted[0],
          fileErrors: result.df_date_errors || [],
        }
      )
    });

    // Update the imported items state with the new parsed data
    setImportedItems(prevItems => [...prevItems, ...parsedData]);

    // Resolve the promise
    resolve();

  });
};

/**
 * Handles the import process of multiple files, validates each file, and updates the imported items state. 
 * This function processes each file by validating it, parsing it, and updating the progress. It also manages error handling 
 * and displays error messages for files with issues (e.g., invalid file type, incorrect site, format mismatch, or duplicates).
 * 
 * @param {File[]} files - The list of files to be imported and processed.
 * @param {string | null} site - The selected site for file processing, used to validate file names.
 * @param {ImportTableRow[]} importedItems - The list of already imported items, used to check for duplicates.
 * @param {string | null} siteMaxDepth - The maximum depth for the site, used during file parsing.
 * @param {string | null} startDate - The start date for the data to be processed from the file.
 * @param {string | null} endDate - The end date for the data to be processed from the file.
 * @param {string | null} startHour - The start hour for the data to be processed from the file.
 * @param {string | null} endHour - The end hour for the data to be processed from the file.
 * @param {string | null} paramCodes - The parameter codes to be applied when processing the file data.
 * @param {React.Dispatch<React.SetStateAction<number>>} setProgress - The setter function to update the progress bar as files are processed.
 * @param {React.Dispatch<React.SetStateAction<ImportTableRow[]>>} setImportedItems - The setter function to update the state of the imported items.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorTypeMessage - The setter function to update the error message state for file type errors.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorSiteMessage - The setter function to update the error message state for site-related errors.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorFormatMessage - The setter function to update the error message state for format errors.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorExistMessage - The setter function to update the error message state for duplicate file errors.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setValidMessage - The setter function to update the success message state for successfully processed files.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setLoading - The setter function to manage the loading state during the file import process.
 * 
 * @returns {Promise<void>} This function does not return a value. It updates states and manages the import process asynchronously.
 * 
 * @throws {Error} Throws an error if an unexpected issue occurs during the file processing.
 */
export const computeFiles = async (
  files: File[],
  site: string | null,
  importedItems: ImportTableRow[],
  siteMaxDepth: string | null,
  startDate: string | null,
  endDate: string | null,
  startHour: string | null,
  endHour: string | null,
  paramCodes: string | null,
  setProgress: React.Dispatch<React.SetStateAction<number>>,
  setImportedItems: React.Dispatch<React.SetStateAction<ImportTableRow[]>>,
  setErrorTypeMessage: React.Dispatch<React.SetStateAction<string | null>>,
  setErrorSiteMessage: React.Dispatch<React.SetStateAction<string | null>>,
  setErrorFormatMessage: React.Dispatch<React.SetStateAction<string | null>>,
  setErrorExistMessage: React.Dispatch<React.SetStateAction<string | null>>,
  setErrorAPIMessage: React.Dispatch<React.SetStateAction<string | null>>,
  setValidMessage: React.Dispatch<React.SetStateAction<string | null>>,
  setLoading: React.Dispatch<React.SetStateAction<boolean>>,
) => {
  // Reset toasts and progress value
  toast.dismiss({ containerId: "import_error" });
  setProgress(0);

  // Get the selected site
  const siteSelected = site ? JSON.parse(site).value : '';

  // Initialize the error arrays
  const countValid: string[] = [];
  const errorType: string[] = [];
  const errorSite: string[] = [];
  const errorFormat: string[] = [];
  const errorExist: string[] = [];
  const errorAPI: string[] = [];
  const errorSize: string[] = [];

  // Map the error arrays
  const errorMap: ErrorTypeMap = {
    type: errorType,
    site: errorSite,
    format: errorFormat,
    exist: errorExist,
    api: errorAPI,
    size: errorSize
  };

  // We need to track progress dynamically
  const totalFiles = files.length;
  let filesProcessed = 0;

  // Increment for each file
  const progressIncrement = 100 / totalFiles;

  // Run the import routine for every file
  const promises = files.map((file) =>
    new Promise<void>(async (resolve, reject) => {
      // Validate the file
      const validationError = await validateFile(file.name, siteSelected, file.size, importedItems).catch((error) => error);

      // Reject the import if an error has been detected
      if (validationError && Object.keys(errorMap).includes(validationError)) {
        errorMap[validationError as keyof ErrorTypeMap].push(file.name);
        // Safely update the progress (ensure it doesn't exceed 100%)
        setProgress((prevProgress) => Math.min(prevProgress + progressIncrement, 100));
        reject(validationError);
        return;
      }

      // Parse the file otherwise
      const apiError = await importAPI(file, setImportedItems, siteSelected,
        siteMaxDepth ? Number(siteMaxDepth) : null,
        startDate ? startDate.toString() : '',
        endDate ? endDate.toString() : '',
        startHour ? startHour.toString() : '',
        endHour ? endHour.toString() : '',
        paramCodes ? JSON.parse(paramCodes) : [{ "value": "1301", "label": "Température" }]
      ).catch((error) => error);

      // Reject the import if an error in the API has been detected
      if (apiError) {
        errorMap["api"].push(file.name);
        // Safely update the progress (ensure it doesn't exceed 100%)
        setProgress((prevProgress) => Math.min(prevProgress + progressIncrement, 100));
        reject("api");
        return;
      }

      // Update the progress and the file import state
      filesProcessed++;
      setProgress(() => Math.min((filesProcessed / totalFiles) * 100, 100));
      countValid.push(file.name);
      resolve();
    })
  );

  try {
    // Wait for all promises of file import to complete
    await Promise.allSettled(promises);

    // Display error messages
    displayErrorMessages(errorType, "type", setErrorTypeMessage);
    displayErrorMessages(errorSite, "site", setErrorSiteMessage, siteSelected);
    displayErrorMessages(errorFormat, "format", setErrorFormatMessage);
    displayErrorMessages(errorExist, "exist", setErrorExistMessage);
    displayErrorMessages(errorAPI, "api", setErrorAPIMessage);
    displayErrorMessages(errorSize, "size", setErrorAPIMessage);

    // Display the validation message if any import was successful
    if (countValid.length > 0) {
      setValidMessage(`${countValid.length} fichier${countValid.length === 1 ? " a été lu" : "s ont été lus"} avec succès : ${countValid.join(", ")}`);
    }
  } catch (error) {
    console.log("An unexpected error occured:", error);
  } finally {
    setLoading(false);
  }
}

/**
 * Checks the consistency of imported items by ensuring that all items in each file group have the same depth,
 * sensor serial number, and sensor model.
 * 
 * This function groups the imported items by their file name and then checks whether all items within each file group 
 * have matching values for the "profondeur", "sensorSerialNumber", and "sensorModel" properties. If any group of items
 * does not meet this consistency requirement, the function returns false.
 * 
 * @param {ImportTableRow[]} array - The array of imported items to check for consistency.
 * 
 * @returns {boolean} Returns true if all items in each file group are consistent; returns false if any group is inconsistent.
 */
export const checkConsistency = (array: ImportTableRow[]): boolean => {

  // Group the imported items array by file with an accumulator
  const groupedByFile = array.reduce<{ [key: string]: ImportTableRow[] }>((acc, item) => {
    if (!acc[item.fileName]) {
      acc[item.fileName] = [];
    }
    acc[item.fileName].push(item);
    return acc;
  }, {});

  // Check if every file group has the same depth, serial number and sensor model
  for (const file in groupedByFile) {
    const group = groupedByFile[file];

    const allMatch = group.every(row =>
      row.profondeur === group[0].profondeur &&
      row.sensorSerialNumber === group[0].sensorSerialNumber &&
      row.sensorModel === group[0].sensorModel
    );

    // Return an error if any group isn't consistent
    if (!allMatch) {
      return false;
    }
  }

  // Default return if everything is okay
  return true;
}