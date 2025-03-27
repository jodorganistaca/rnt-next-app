'use client'

// Imports
import { createFileFromPath, getFiles } from "../putDepositFiles";
import { computeDailyMeans, saveQualifiedFile } from "./utilsServer";
import Papa from 'papaparse';

/**
 * Processes and qualifies each `.txt` file by sending it to a server for qualification.
 * 
 * This function retrieves `.txt` files from a specified site, processes them by sending each file 
 * to a server for qualification, and updates the progress after each file is processed. It also 
 * parses and handles the server's response, which includes any errors or results from the file qualification.
 * 
 * The function performs the following steps:
 * 1. Retrieves the paths of `.txt` files using `getFiles()`.
 * 2. For each file:
 *    - Creates a `File` object from the file path.
 *    - Prepares a `POST` request with the file attached and sends it to the server.
 *    - Extracts additional data (like depth) from the file name.
 *    - Processes the server's response for file qualification.
 *    - Updates the progress based on the number of files processed.
 * 
 * Once all files are processed, it also handles parsing qualified files into structured data for further processing.
 * 
 * @async
 * @function qualify
 * 
 * @param {React.Dispatch<React.SetStateAction<DailyMean[] | null>>} setDailyMeans - A setter function to update the state with daily means after processing.
 * @param {React.Dispatch<React.SetStateAction<number>>} setProgress - A setter function to update the progress as files are processed.
 * @param {React.Dispatch<React.SetStateAction<number>>} setNFiles - A setter function to update the total number of files to process.
 * @param {string | null} site - The name of the site where the `.txt` files are located. It is required for identifying the directory and naming files.
 * @param {string | null} siteMaxDepth - The maximum depth for the site, which can be used to filter data.
 * @param {any[]} paramCodes - A list of parameter codes used for server-side filtering or processing.
 * 
 * @returns {Promise<void>} A promise that resolves when all files have been processed, and the progress state has been updated.
 */
export const qualify = async (
  setDailyMeans: React.Dispatch<React.SetStateAction<DailyMean[] | null>>,
  setProgress: React.Dispatch<React.SetStateAction<number>>,
  setNFiles: React.Dispatch<React.SetStateAction<number>>,
  site: string | null,
  siteMaxDepth: string | null,
  paramCodes: any[]
): Promise<void> => {
  return new Promise<void>(async (resolve, reject) => {

    // Check if the site is valid (non-empty)
    if (!site || site.trim() === "") {
      reject("Site is required.");
      return;
    }
    
    // Get the files paths
    const formattedTxtFiles = await getFiles(site, 'formatted');
    setNFiles(formattedTxtFiles.length);

    // If no files are found, reject with a specific error
    if (formattedTxtFiles.length === 0) {
      reject("No files found to qualify.");
      setNFiles(0);
      return;
    }

    // Qualify every file
    for (let i = 0; i < formattedTxtFiles.length; i++) {
      try {
        // Extract the file name from the path
        const fileName = formattedTxtFiles[i].split('/').pop();
        console.log("get file: " + fileName);
        // Create the file 
        const file = await createFileFromPath(formattedTxtFiles[i]);
        // Create the request options
        const formdata = new FormData();
        formdata.append("file", file, fileName);
        const requestOptions = {
          method: "POST",
          body: formdata
        };

        // Extract depth from the file name using regular expression
        const depthMatch = formattedTxtFiles[i].match(/_(\d+)\.txt$/);
        
        let depth = 0;
        if (depthMatch) {
          depth = parseInt(depthMatch[1], 10) / 100; // This will be the depth value as a string
          console.log(`Extracted depth from file: ${depth}`);
        } else {
          console.error(`No depth found in the file name: ${formattedTxtFiles[i]}`);
          continue; // Skip this file if no depth is found
        }

        // Edit the parameters code
        const editedParamCodes = paramCodes.map(param => `&cd_param_ana=${param.value}`).join('');
        // const editedUnitCodes = unitCodes.map(unit => `&cd_unit_ana=${unit.value}`).join('');

        // Send a POST request to the server to process the file and get the parsed data
        const response = await fetch(
          `${process.env.RAPI_HOST}/2/qualify_temperature_data?` +
          `site_name=${site}&` +
          `${siteMaxDepth ? `site_max_depth=${siteMaxDepth}&` : ""}` +
          `${depth ? `depth_m=${depth}&` : ""}` +
          `${editedParamCodes}`, requestOptions);

        // Check if the server response is successful (status 200-299)
        if (!response.ok) {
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

        // Call the server-side function to save the file and get the file path
        const filePath = await saveQualifiedFile(result, site);

      } catch (error) {
        console.error("Error processing file:", formattedTxtFiles[i], error);
        reject(`Error processing file: ${formattedTxtFiles[i]}`);
        return;
      }

    }

    // Get the files paths
    const qualifiedTxtFiles = await getFiles(site, 'qualified');
    for (let i = 0; i < qualifiedTxtFiles.length; i++) {
      try {
        // Create the file 
        const file = await createFileFromPath(qualifiedTxtFiles[i]);
        // Load and parse the CSV file
        Papa.parse(file, {
          download: true,
          delimiter: ";",
          complete: async (result) => {
            const rawData: any[] = result.data;
  
            // The first row contains the column headers
            const headers = rawData[0];
  
            // The rest are the data rows
            const data = rawData.slice(1);
  
            // Map each row into an object using the headers as keys
            const structuredData = data.map((row: any) => {
              return row.reduce((obj: any, value: any, index: number) => {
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
  
            // Process the data to compute daily means
            const dailyMeans = await computeDailyMeans(typedData);
            setDailyMeans((prev) => [...(prev || []), ...dailyMeans]);
          },
        });
      } catch (error) {
        console.error("Error processing file:", qualifiedTxtFiles[i], error);
        reject(`Error processing file: ${qualifiedTxtFiles[i]}`);
        return;
      }

      // Update the progress state
      const newProgress = Math.floor(((i + 1) / qualifiedTxtFiles.length) * 100);
      setProgress(newProgress);
    }

    // If we finish processing all files, resolve the promise
    resolve();
  });
};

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