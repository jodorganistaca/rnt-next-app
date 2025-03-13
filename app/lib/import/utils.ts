// Imports
import { ImportTableRow, ReadTemperatureFileResponse, ErrorTypeMap } from '@/types/import';
import { Bounce, toast } from 'react-toastify';

/**
 * Function to validate the file.
 * 
 * @param file - The file to validate.
 * @param setErrorMessage - The setter for the error message state.
 * @param parseCSV - The function that handles CSV parsing.
 */
export const validateFile = (
  name: string,
  site: string,
  importedItems: ImportTableRow[]) => {
  return new Promise<void>((resolve, reject) => {
    // Check that the file has a .txt or .csv extension
    if (!name.endsWith(".txt") && !name.endsWith(".csv")) {
      reject("type");
      return;
    }

    // Ensure the file name starts with the site name
    if (!name.split('_')[0].startsWith(site)) {
      reject("site");
      return;
    }

    // Ensure the file name matches the required format: "string_number.txt" or "string_number_(anything).txt"
    if (!/^[A-Za-z]+\d+_\d+(_[A-Za-z0-9_]+)?\.(txt|csv)$/.test(name)) {
      reject("format");
      return;
    }

    // Ensure the file is not already in the table by checking the file name
    const existingFile = importedItems.some(item => item.fileName === name);
    if (existingFile) {
      reject("exist")
      return;
    }

    // Resolve if the file name is clean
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
export const importAPI = async (
  file: File,
  setImportedItems: React.Dispatch<React.SetStateAction<ImportTableRow[]>>,
  site: string,
  siteMaxDepth: number,
  startDate: string,
  endDate: string,
  startHour: string,
  endHour: string,
  paramCodes: any[]
) => {

  try {
    // Create a FormData object to prepare the file for uploading
    const formdata = new FormData();
    formdata.append("file", file);

    // Define the request options to include the POST method and the file body
    const requestOptions = {
      method: "POST",
      body: formdata
    };

    // Edit the parameters code
    const editedParamCodes = paramCodes.map(param => `&param_codes=${param.value}`).join('')

    // Send a POST request to the server to process the file and get the parsed data
    const response = await fetch(
      `${process.env.RAPI_HOST}/1/read_temperature_file?` +
      `site_name=${site}&` +
      `site_max_depth=${siteMaxDepth}&` +
      `start_date=${startDate}&` +
      `end_date=${endDate}&` +
      `start_hour=${startHour}&` +
      `end_hour=${endHour}` +
      `${editedParamCodes}`, requestOptions);

    // Check if the server response is successful (status 200-299)
    if (!response.ok) {
      throw new Error(`Error: ${response.status} - ${response.statusText}`);
    }

    // Parse the response JSON to get the result of the file processing
    const result: ReadTemperatureFileResponse = await response.json();

    // Prepare the parsed data to be added to the imported items list
    const parsedData: ImportTableRow = {
      fileName: result.input_filename[0], 
      profondeur: result.depth_m[0] ? parseFloat(result.depth_m[0].toString()) : null,
      startDate: new Date(result.start_date[0]).toLocaleDateString(),
      endDate: new Date(result.end_date[0]).toLocaleDateString(),
      timezone: "UTC",
      parametre: result.param,
      sensorSerialNumber: result.SN[0],
      sensorModel: "LGR-Model",
      testDeviation: result.TD[0],
      detectedErrors: result.df_date_errors.length > 0 ? "Oui" : "Non",
      fileContent: result.content_formated[0],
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
 * The function processes the CSV data to extract certain columns and return them in an array of objects with specific keys (`id`, `date`, and `temperature`).
 * 
 * @param {string} csvString - The CSV string to parse.
 * @returns {Array} - An array of objects where each object represents a row of data with the following properties:
 *                    `id`: The index of the row in the array.
 *                    `date`: The date in the second column (parsed as a JavaScript Date object).
 *                    `temperature`: The temperature in the sixth column (parsed as a floating point number).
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
    temperature: parseFloat(row[5])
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

export const displayErrorMessages = (errorFiles: string[], errorName: string, setErrorMessage: (message: string) => void, siteSelected: string) => {
  if (errorFiles.length > 0) {
    const message = `Une erreur est survenue dans le${errorFiles.length > 1 ? "s fichiers suivants" : " fichier suivant"} : ${errorFiles.join(", ")}. \n` +
      (
        errorName === "type" ? `Seuls les fichiers .txt ou .csv sont autorisés` :
          errorName === "site" ? `Seuls les fichiers liés à la station sélectionnée précédemment sont autorisés (commençant par ${siteSelected})` :
            errorName === "format" ? `Le nom du fichier doit être sous la forme 'codelac_profondeur.txt' ou 'codelac_profondeur_(texte).txt'` :
              `Seuls les fichiers ayant un nom différent de ceux déjà importés sont acceptés.`
      );
    setErrorMessage(message);
  }
};

export const showToast = (
  message: string | null,
  setMessage: React.Dispatch<React.SetStateAction<string | null>>,
  type: 'error' | 'success'
) => {
  toast[type](message, {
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
  setValidMessage: React.Dispatch<React.SetStateAction<string | null>>,
  setLoading: React.Dispatch<React.SetStateAction<boolean>>,
  ) => {
  // Reset toasts and progress value
  toast.dismiss();
  setProgress(0);

  // Get the selected site
  const siteSelected = site ? JSON.parse(site).value : '';

  // Initialize the error arrays
  let countValid: string[] = [];
  let errorType: string[] = [];
  let errorSite: string[] = [];
  let errorFormat: string[] = [];
  let errorExist: string[] = [];

  // Map the error arrays
  const errorMap: ErrorTypeMap = {
    type: errorType,
    site: errorSite,
    format: errorFormat,
    exist: errorExist,
  };

  // Run the import routine for every file
  const promises = files.map((file) =>
    new Promise<void>(async (resolve, reject) => {
      try {
        // Validate the file
        const validationError = await validateFile(file.name, siteSelected, importedItems).catch((error) => error);

        // Reject the import if an error has been detected
        if (validationError && Object.keys(errorMap).includes(validationError)) {
          errorMap[validationError as keyof ErrorTypeMap].push(file.name);
          setProgress((prevProgress) => prevProgress + Math.round(100 / files.length));
          reject(validationError);
          return;
        }

        // Parse the file otherwise
        await importAPI(file, setImportedItems, siteSelected,
          siteMaxDepth ? JSON.parse(siteMaxDepth) : 55,
          startDate ? JSON.parse(startDate) : '2000-01-01',
          endDate ? JSON.parse(endDate) : '2040-12-31',
          startHour ? JSON.parse(startHour) : '00:00',
          endHour ? JSON.parse(endHour) : '18:00',
          paramCodes ? JSON.parse(paramCodes) : '1301'
        );

        // Update the progress and the file import state
        setProgress((prevProgress) => prevProgress + Math.round(100 / files.length));
        countValid.push(file.name);
        resolve();
      } catch (error) {
        reject(error);
      }
    })
  );

  try {
    // Wait for all promises of file import to complete
    await Promise.allSettled(promises);

    // Display error messages
    displayErrorMessages(errorType, "type", setErrorTypeMessage, siteSelected);
    displayErrorMessages(errorSite, "site", setErrorSiteMessage, siteSelected);
    displayErrorMessages(errorFormat, "format", setErrorFormatMessage, siteSelected);
    displayErrorMessages(errorExist, "exist", setErrorExistMessage, siteSelected);

    // Display the validation message if any import was successful
    if (countValid.length > 0) {
      setValidMessage(`${countValid.length} fichier${countValid.length === 1 ? " a été lu" : "s ont été lus"} avec succès : ${countValid.join(", ")}`);
    }
  } catch (error) {
    console.log("An unpexpected error occured");
  } finally {
    setLoading(false);
  }
}