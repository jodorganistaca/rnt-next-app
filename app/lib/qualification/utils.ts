'use server'

// Imports
import fs from 'fs';
import path from 'path';

/**
 * Retrieves the paths of `.txt` files in the `temp` directory.
 * 
 * This function reads the contents of the `temp` directory, filters the files that have a `.txt` extension,
 * and returns an array containing the absolute paths of these files.
 * 
 * @async
 * @function getFiles
 * @returns {Promise<string[]>} A promise that resolves to an array of file paths with the `.txt` extension.
 */
export const getFiles = async (): Promise<string[]> => {

    // Read all files in the 'temp' directory
    const files = await fs.promises.readdir('temp');

    // Filter the files that have the .txt extension
    const txtFiles = files.filter(file => path.extname(file).toLowerCase() === '.txt').map(file => `temp/${file}`);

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
 * Computes the daily means from the raw qualification data.
 *
 * @param {QualificationData[]} data - The CSV data to process.
 * @returns {DailyMean[]} - An array of daily mean data.
 */
export const computeDailyMeans = async (data: QualificationData[]): Promise<DailyMean[]> => {
    const groupedData: { [key: string]: {
        depth_m: number;
        site_max_depth: number; total: number, count: number, outlier: number, negative: number, repetition: number, roc: number 
} } = {};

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