'use client'

// Imports
import { ImportTableRow } from "@/types/import";
import { decodeBase64ToUTF8 } from "../import/utilsClient";
import { base64ToBlob, saveComputedFile } from "../putDepositFiles";
import { computeDailyMeans } from "./utilsServer";
import { ParamCode } from "@/types/globals";

/**
 * Computes the maximum depth from an array of imported data rows.
 * 
 * This function extracts the `profondeur` (depth) field from each `ImportTableRow`, 
 * parses them into floating-point numbers, filters out any non-numeric values,
 * and returns the highest valid depth found.
 * 
 * This is useful when no site max depth is provided in session storage, 
 * allowing the app to fall back on the deepest value in the imported files.
 * 
 * @function getMaxDepth
 * 
 * @param {ImportTableRow[]} data - An array of imported file metadata containing depth values.
 * 
 * @returns {number} The maximum numeric depth found in the data array. Returns `-Infinity` if none are valid.
 */
export const getMaxDepth = (data: ImportTableRow[]): number => {
  const numericDepths = data
    .map((row) => parseFloat(row.profondeur))
    .filter((depth) => !isNaN(depth));

  return Math.max(...numericDepths);
};

/**
 * Maps parameter codes to their corresponding short string labels.
 * 
 * This dictionary is used to name output files or reference parameter types 
 * in a more human-readable format. For example, `"1301"` corresponds to `"temp"` 
 * for temperature, and `"7520"` corresponds to `"pres"` for pressure.
 * 
 * This mapping is especially useful when generating filenames or displaying 
 * simplified parameter labels in the UI.
 * 
 * @constant
 * @type {{ [key: string]: string }}
 * 
 */
export const parameterDict: { [key: string]: string } = {
  '1301': 'temp',
  '7520': 'pres',
  '1311': 'ox',
  '1312': 'sat_ox',
  '9079': 'lum',
  '0000': 'cond'
};

/**
 * Processes and qualifies each `.txt` file by sending it to a server for validation.
 *
 * This function retrieves `.txt` files from a specified site, processes them individually
 * by sending their content to an API for qualification, and updates the progress in real-time.
 * It also parses and handles the server's response, extracting structured data and computing 
 * daily means for further analysis.
 *
 * ## Workflow:
 * 1. **Validation**: Checks if a valid `site` is provided and if there are files to process.
 * 2. **Processing Each File**:
 *    - Sends file content to the API with metadata (depth, site, etc.).
 *    - Validates the API response and handles potential errors.
 *    - Decodes and structures the qualified content into a usable format.
 *    - Computes and stores daily mean values from the qualified data.
 *    - Saves the processed file for future reference.
 * 3. **Progress Updates**:
 *    - Updates the progress state dynamically.
 *    - Resolves when all files are processed successfully.
 *
 * ## Error Handling:
 * - If the `site` is not provided, the function rejects immediately.
 * - If no files are available, it sets `setNFiles(0)` and rejects the process.
 * - Any API errors or issues during processing trigger a rejection.
 *
 * @async
 * @function qualify
 *
 * @param {React.Dispatch<React.SetStateAction<DailyMean[] | null>>} setDailyMeans - Updates the state with computed daily mean values.
 * @param {React.Dispatch<React.SetStateAction<number>>} setProgress - Updates the progress percentage as files are processed.
 * @param {React.Dispatch<React.SetStateAction<number>>} setNFiles - Sets the total number of files to be processed.
 * @param {ImportTableRow[]} existingData - List of imported `.txt` files, including their content and metadata.
 * @param {string | null} site - The site identifier, used for directory and naming conventions.
 * @param {string | null} siteMaxDepth - The maximum depth of the site, useful for data filtering.
 *
 * @returns {Promise<void>} Resolves when all files have been processed, updating the state accordingly.
 */
export const qualify = async (
  setDailyMeans: React.Dispatch<React.SetStateAction<DailyMean[] | null>>,
  setProgress: React.Dispatch<React.SetStateAction<number>>,
  setNFiles: React.Dispatch<React.SetStateAction<number>>,
  existingData: ImportTableRow[],
  site: string | null,
  siteMaxDepth: string | null
): Promise<void> => {
  return new Promise<void>(async (resolve, reject) => {

    // Check if the site is valid (non-empty)
    if (!site || site.trim() === "") {
      reject("Site is required.");
      return;
    }

    // Filter files with parametre === "1301"
    const filesToQualify = existingData.filter(file => file.parametre === "1301");

    // If no files are found, reject with a specific error
    if (filesToQualify.length === 0) {
      reject("No files found to qualify.");
      setNFiles(0);
      return;
    } else {
      setNFiles(filesToQualify.length);
    }

    // Qualify every file
    for (let i = 0; i < existingData.length; i++) {
      try {
        const param = existingData[i].parametre;
        const response = await qualifyAPI(
          existingData[i].fileContent, 
          existingData[i].fileName, 
          existingData[i].profondeur, 
          site, 
          siteMaxDepth, 
          [{ "value": param}]
        );

        // Check if the server response is successful (status 200-299)
        if (response) {
          if (!response.ok) {
            reject("api");
            return;
          }
        } else {
          reject("api");
          return;
        }
        // Parse the response JSON to get the result of the file processing
        const result: QualifiedTemperatureFileResponse = await response.json();

        // If an error occured within the API
        if (result.error) {
          reject("api");
          return;
        }

        // Structure the qualified content to compute the plot
        const rawData: string[] = decodeBase64ToUTF8(result.content_qualified[0]).split('\n');
        const headers = rawData[0].split(';');
        const data = rawData.slice(1).map(row => row.split(';'));
        const structuredData = data.map((row: string[]) => {
          return row.reduce((obj: Record<string, string>, value: string, index: number) => {
            const key = headers[index];
            obj[key] = value;
            return obj;
          }, {});
        });

        // Ensure that each property is properly typed
        const typedData: QualificationData[] = structuredData.map((row) => ({
          DateTime_raw: row["DateTime_raw"],
          DateTime_UTC: row["DateTime_UTC"],
          site_ID: row["site_ID"],
          depth_m: parseFloat(row["depth_m"]),
          cd_param_ana: parseInt(row["cd_param_ana"]),
          res_ana: parseFloat(row["res_ana"]),
          cd_unit_ana: row["cd_unit_ana"],
          cd_mat_ana: row["cd_mat_ana"],
          outlier: parseInt(row["outlier"]),
          negative: parseInt(row["negative"]),
          repetition: parseInt(row["repetition"]),
          highRoc: parseInt(row["highRoc"]),
          quality_auto: row["quality_auto"],
          correct_pc: parseFloat(row["correct_pc"]),
          day_UTC: row["day_UTC"],
          site_max_depth: parseInt(row["site_max_depth"]),
          comment_ana: row["comment_ana"],
          cd_qualif_acq_res_ana: parseInt(row["cd_qualif_acq_res_ana"])
        }));

        // Only compute daily means and update state if parametre === "1301"
        if (param === "1301") {
          const dailyMeans = await computeDailyMeans(typedData);
          setDailyMeans((prev) => [...(prev || []), ...dailyMeans]);
        }

        const paramLabel = parameterDict[param] ?? `param${param}`;

        // Call the server-side function to save the file
        await saveComputedFile(
          `${paramLabel}_${existingData[i].fileName}`,
          result.content_qualified[0],
          site,
          sessionStorage.getItem("user_date") ?? "",
          'qualified'
        );

        // Update the progress state
        const newProgress = Math.floor(((i + 1) / existingData.length) * 100);
        setProgress(newProgress);

      } catch (error) {
        console.error("Error processing file:", existingData[i].fileName, error);
        reject(`Error processing file: ${existingData[i].fileName}`);
        return;
      }
    }

    // If we finish processing all files, resolve the promise
    resolve();
  });
};

/**
 * Sends a `.txt` file to the server for qualification by creating a POST request with the file attached.
 * 
 * This function extracts the depth from the file name, prepares the necessary request parameters, 
 * and sends a POST request to the server to process the file. It returns the server's response.
 * 
 * @async
 * @function qualifyAPI
 * 
 * @param {string} txtFile - The path to the `.txt` file to be sent for qualification.
 * @param {string | null} site - The name of the site for which the file is being processed.
 * @param {string | null} siteMaxDepth - The maximum depth of the site, which may be used to filter the data.
 * @param {ParamCode[]} paramCodes - A list of parameter codes used in the qualification process.
 * 
 * @returns {Promise<Response | null>} A promise that resolves to the server's response or `null` if an error occurs during file processing.
 */
const qualifyAPI = async (
  fileContent: string,
  fileName: string,
  profondeur: string,
  site: string | null,
  siteMaxDepth: string | null,
  paramCodes: ParamCode[]
) => {

  // Create the file 
  const file = await base64ToBlob(fileContent);

  // Create the request options
  const formdata = new FormData();
  formdata.append("file", file, fileName);
  const requestOptions = {
    method: "POST",
    body: formdata
  };

  let depth = null;
  try {
    depth = parseInt(profondeur, 10) / 100;
  } catch (error) {
    console.error(`Error processing depth: ${error}`);
  } 

  // Edit the parameters code
  const editedParamCodes = paramCodes.map(param => `&cd_param_ana=${param.value}`).join('');

  // Send a POST request to the server to process the file and get the parsed data
  const response = await fetch(
    `${process.env.RAPI_HOST}/2/qualify_temperature_data?` +
    `site_name=${site}&` +
    `${siteMaxDepth ? `site_max_depth=${siteMaxDepth}&` : ""}` +
    `${depth ? `depth_m=${depth}&` : ""}` +
    `${editedParamCodes}`, requestOptions);

  return response;
}

/**
 * Generates a sequence of numbers evenly spaced between two specified values.
 *
 * This function mimics Python's numpy.linspace. It returns an array of `num` evenly spaced values between `start` and `stop`, inclusive.
 *
 * @param {number} start - The starting value of the sequence.
 * @param {number} stop - The ending value of the sequence.
 * @param {number} num - The number of values to generate in the sequence.
 * @returns {number[]} An array containing `num` values spaced evenly between `start` and `stop`.
 *
 */
export function linspace(start: number, stop: number, num: number) {
  // Calculate the step size (spacing) between values
  const step = (stop - start) / (num - 1);
  const result = [];

  for (let i = 0; i < num; i++) {
    result.push(start + i * step);
  }

  return result;
}