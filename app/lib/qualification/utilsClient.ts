'use client'

// Imports
import { getFiles, createFileFromPath, computeDailyMeans } from "./utilsServer";
import Papa from 'papaparse';

/**
 * Qualifies each `.txt` file by sending it to a server for processing.
 * 
 * This function retrieves the list of `.txt` files, creates a `File` object for each file,
 * sends it as part of a `POST` request to a server for qualification, and updates the progress
 * after each file is processed.
 * 
 * The function performs the following steps:
 * 1. Retrieves the paths of `.txt` files using `getFiles()`.
 * 2. For each file:
 *    - Creates a `File` object from the file path.
 *    - Prepares a `POST` request with the file attached.
 *    - Sends the request to the server.
 *    - Processes the server's response.
 *    - Updates the progress based on the number of files processed.
 * 
 * @async
 * @function qualify
 * 
 * @param {React.Dispatch<React.SetStateAction<DailyMean[] | null>>} setDailyMeans - The setter function for the daily means
 * @param {React.Dispatch<React.SetStateAction<number>>} setProgress - The setter function for the daily means
 * 
 * @returns {Promise<void>} A promise that resolves when all files have been processed and the progress has been updated.
 */
export const qualify = async (
    setDailyMeans: React.Dispatch<React.SetStateAction<DailyMean[] | null>>,
    setProgress: React.Dispatch<React.SetStateAction<number>>,
    setNFiles: React.Dispatch<React.SetStateAction<number>>
): Promise<void> => {

    // Get the files paths
    const txtFiles = await getFiles();
    setNFiles(txtFiles.length);

    // Qualify every file
    for (let i = 0; i < txtFiles.length; i++) {

        // Create the file 
        const file = await createFileFromPath(txtFiles[i]);

        // Create the request options
        const formdata = new FormData();
        formdata.append("file", file);
        const requestOptions = {
            method: "POST",
            body: formdata
        };

        // Send the request and fetch the results
        // const response = await fetch("http://127.0.0.1:46971/2/qualify_temperature_data", requestOptions);
        // const result = await response.json();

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

        // Update the progress state
        const newProgress = Math.floor(((i + 1) / txtFiles.length) * 100);
        setProgress(newProgress);
    }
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