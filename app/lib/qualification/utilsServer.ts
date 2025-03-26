'use server'

// Imports
import fs from 'fs';
import path from 'path';

/**
 * Retrieves the paths of `.txt` files in a specified directory for a given site and type.
 * 
 * This function reads the contents of a directory based on the provided site name and type,
 * filters for files with a `.txt` extension, and returns an array of their absolute file paths.
 * 
 * @async
 * @function getFiles
 * 
 * @param {string} site - The name of the site to retrieve files for. This will be used to construct the directory path.
 * @param {string} type - The type of the files (e.g., `formatted` or `qualified`) to look for within the `temp/{site}` directory.
 * 
 * @returns {Promise<string[]>} A promise that resolves to an array of file paths that have the `.txt` extension.
 */
export const getFiles = async (site: string, type: string): Promise<string[]> => {
    // Read all files in the 'temp/site' directory
    const siteName = site.replace(/\s+/g, '_'); // Ensure no spaces in site name
    const directoryPath = path.join('temp', siteName, type);
    console.log('directoryPath ', directoryPath);
    const files = await fs.promises.readdir(directoryPath);

    // Filter the files that have the .txt extension
    const txtFiles = files.filter(file => path.extname(file).toLowerCase() === '.txt').map(file => `${directoryPath}/${file}`);

    return txtFiles;
};

/**
 * Creates a `File` object from a file located at the specified path.
 * 
 * This function reads the file content at the given `filePath` as a buffer, creates a `Blob` from the buffer,
 * and then constructs a `File` object using the blob. The `File` object is created with the file's base name 
 * and a MIME type of `'text/plain'` (assuming it's a text file).
 * 
 * @async
 * @function createFileFromPath
 * @param {string} filePath - The path to the file to be read and converted into a `File` object.
 * @returns {Promise<File>} A promise that resolves to a `File` object created from the specified file.
 */
export async function createFileFromPath(filePath: string): Promise<File> {
    // Read the file as a Buffer
    const buffer = await fs.promises.readFile(filePath);

    // Create a Blob from the buffer (representing binary data)
    const blob = new Blob([buffer]);

    // Create a File from the Blob (name and MIME type are defined here)
    const file = new File([blob], path.basename(filePath), { type: 'text/plain' });

    return file;
}

/**
 * Saves a qualified file to the server and returns its file path.
 * 
 * This function processes the response from a server that includes a Base64-encoded file content.
 * It creates a directory for saving the qualified file (if it doesn't already exist), decodes the 
 * Base64 content, writes it to the file system, and returns the absolute path to the saved file.
 * 
 * @async
 * @function saveQualifiedFile
 * 
 * @param {QualifiedTemperatureFileResponse} result - The server response that contains the qualified file's content 
 * and output filename. The content is expected to be Base64-encoded.
 * @param {string} site - The site name used to determine the directory structure where the file will be saved.
 * 
 * @returns {Promise<string>} A promise that resolves to the absolute file path of the saved qualified file.
 * 
 * @throws {Error} Throws an error if there is an issue with creating the directory or writing the file.
 */
export const saveQualifiedFile = async (
    result: QualifiedTemperatureFileResponse,
    site: string
): Promise<string> => {
    const siteName = site.replace(/\s+/g, '_'); // Ensure no spaces in site name
    const qualifiedDirectoryPath = path.join('temp', siteName, 'qualified'); // Use __dirname for absolute path
    const qualifiedFilePath = path.join(qualifiedDirectoryPath, `${result.output_filename[0]}`);

    try {
        // Ensure the qualified directory exists
        await fs.promises.mkdir(qualifiedDirectoryPath, { recursive: true });

        // Decode the Base64 content and save to the file
        const buffer = Buffer.from(result.content_qualified[0], 'base64');
        await fs.promises.writeFile(qualifiedFilePath, buffer);

        console.log(`qualified file saved to: ${qualifiedFilePath}`);

        // Return the file path or any other relevant data
        return qualifiedFilePath;

    } catch (error) {
        console.error('Error creating directory or writing file:', error);
        throw new Error('File saving failed');
    }
};


/**
 * Computes daily statistical means and other metrics from the raw qualification data.
 * 
 * This function processes a given array of QualificationData, grouping the data by day_UTC
 * and calculating various statistics for each day. It specifically calculates the following metrics:
 * - The mean of the res_ana values (mean_val) for a specific parameter (e.g., temperature, oxygen, etc.).
 * - The maximum absolute values for the following metrics across all entries for that day:
 *      - outlier (flag for outliers in the data).
 *      - negative (indicates negative values).
 *      - repetition (repetition or repeated measurements).
 *      - roc (rate of change or sudden spikes).
 * - The depth at which the measurements were taken (depth_m).
 * - The site's maximum depth (site_max_depth).
 * 
 * The resulting data is returned as an array of objects, where each object represents the daily
 * statistics for a specific day_UTC.
 * 
 * **Steps:**
 * 1. Data is grouped by day_UTC (the date).
 * 2. For each group (day):
 *      - The sum of res_ana values is accumulated to later calculate the mean.
 *      - Maximum values for outlier, negative, repetition, and roc are tracked.
 *      - The depth_m and site_max_depth for each day are recorded.
 * 3. The function computes the daily mean (mean_val) by dividing the total sum of res_ana values by the count of entries for that day.
 * 
 * @param {QualificationData[]} data - An array of qualification data,
 * 
 * @returns {DailyMean[]} An array of objects containing the computed daily statistics.
 * 
 * @throws {Error} Will throw an error if the input data is malformed or if any processing steps fail.
*/
export const computeDailyMeans = async (data: QualificationData[]): Promise<DailyMean[]> => {
    const groupedData: {
        [key: string]: {
            depth_m: number;
            site_max_depth: number;
            total: number,
            count: number,
            outlier: number,
            negative: number,
            repetition: number,
            roc: number
        }
    } = {};

    // Group data by day_UTC and calculate the necessary stats
    data.forEach((row) => {
        const day = row.day_UTC;

        // Initialize groupedData for this day if it doesn't exist
        if (!groupedData[day]) {
            groupedData[day] = {
                total: 0,
                count: 0,
                outlier: 0,
                negative: 0,
                repetition: 0,
                roc: 0,
                depth_m: 0,
                site_max_depth: 0
            };
        }
        const group = groupedData[day];

        // Accumulate mean value for the day
        group.total += row.res_ana;
        group.count += 1;

        // Track max values for outliers, negatives, repetitions, and high rate of change
        group.outlier = Math.max(group.outlier, Math.abs(row.outlier));
        group.negative = Math.max(group.negative, Math.abs(row.negative));
        group.repetition = Math.max(group.repetition, Math.abs(row.repetition));
        group.roc = Math.max(group.roc, Math.abs(row.highRoc));

        // Collect depth values
        group.depth_m = (row.depth_m);
        group.site_max_depth = (row.site_max_depth);
    });

    // Convert grouped data to daily mean format
    const dailyMeans = Object.keys(groupedData).map((day) => {
        const entry = groupedData[day];

        // Calculate daily mean
        const mean_val = entry.total / entry.count;

        return {
            day_UTC: day,
            mean_val,
            outlier: entry.outlier,
            negative: entry.negative,
            repetition: entry.repetition,
            roc: entry.roc,
            depth_m: entry.depth_m,
            site_max_depth: entry.site_max_depth,
        };
    });

    return dailyMeans;
};