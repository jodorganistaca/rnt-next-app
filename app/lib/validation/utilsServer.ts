'use server'

// Imports
import fs from 'fs';
import { parse } from 'csv-parse/sync';
import { getFiles } from '../putDepositFiles';
import * as dfd from 'danfojs';
import { QualificationFileGroup } from '@/types/validation';
import path from 'path';

/**
 * Retrieves and processes qualified data files for a specified site and date.
 *
 * This function loads and filters CSV files labeled as either "validated" or "qualified", 
 * extracts measurements, assigns grouping metadata and returns the structured data as a nested dictionary.
 *
 * @param {string} siteName - The name of the site to retrieve qualified data files from.
 * @param {string} userDate - The target date (format: 'YYYY-MM-DD') used to locate relevant files.
 *
 * @returns {Promise<{ [key: string]: { [key: number]: QualificationFileGroup } }[]>} 
 * A promise resolving to an array of objects where:
 *   - Each top-level key is a depth value (`depth_m`),
 *   - Each value is a dictionary mapping `group_id` to the corresponding `QualificationFileGroup`,
 *     representing a segmented group of rows from the CSV file.
 *
 * ### Workflow:
 * 1. **Fetch File Paths**:
 *    - Attempts to fetch files marked as "validated"; falls back to "qualified" if none are available.
 *    - Ensures that any "qualified" files not included in "validated" are also processed.
 *
 * 2. **File Parsing**:
 *    - Reads each file as a UTF-8 string.
 *    - Parses CSV content using a semicolon delimiter and converts it into a JSON array.
 *
 * 3. **DataFrame Transformation**:
 *    - Constructs a Danfo.js DataFrame from parsed JSON.
 *    - Adds an index column for tracking purposes.
 *
 * 4. **Group Key Generation**:
 *    - Creates a `group_key` column based on the concatenation of multiple identifying fields.
 *    - Generates a `group_id` column that increases whenever `group_key` changes (used to segment the data).
 *
 * 5. **Data Structuring**:
 *    - Groups the DataFrame by `group_id`.
 *    - Uses the `depth_m` value of the first row as the top-level dictionary key.
 *    - Converts each group into a `QualificationFileGroup` and stores in the final result.
 */
export const getQualifyContent = async (
    siteName: string,
    userDate: string
): Promise<{ [key: string]: { [key: number]: QualificationFileGroup } }[]> => {

    // Retrieve the validated files
    const validatedFileNames = await getFiles(siteName, userDate, "validated");

    // Retrieve the qualified files
    const allQualifiedFileNames = await getFiles(siteName, userDate, "qualified");

    // Filter files with "_temp_" in the third segment
    const qualifiedFileNames = allQualifiedFileNames.filter((filePath) => {
        const fileName = path.basename(filePath); // Extract filename from path
        const segments = fileName.split("_");
        return segments[2] === "temp"; // Only keep files with 'temp' as the third segment
    });

    // Set the files of interest
    let fileNames: string[] = [];
    if (validatedFileNames.length === 0) {
        fileNames = qualifiedFileNames;
    } else {

        // Set the file names
        fileNames = validatedFileNames;

        // Check for missing qualified files
        if (qualifiedFileNames.length !== validatedFileNames.length) {

            // Get the short file names
            const shortQualifiedFileNames = qualifiedFileNames.map((filename) => filename.split("_").slice(2).join("_"));
            const shortValidatedFileNames = validatedFileNames.map((filename) => filename.split("_").slice(2).join("_"));

            // Retrieve the missing file names
            const missingIndexes = shortQualifiedFileNames
                .map((el, i) => (!shortValidatedFileNames.includes(el) ? i : -1))
                .filter(i => i !== -1);

            // Add the missing files to the validated files
            missingIndexes.forEach((i) => {
                fileNames.push(qualifiedFileNames[i]);
            })
        }
    }

    // Initialize the qualified files
    const qualifiedFiles: { [key: string]: { [key: number]: QualificationFileGroup } } = {};
    const qualifiedFilesOtherParameters: { [key: string]: { [key: number]: QualificationFileGroup } } = {};

    // Iterate over each qualified file names
    for (let i = 0; i < fileNames.length; i++) {
        // Read the file content
        const fileContent = fs.readFileSync(fileNames[i], 'utf-8');

        // Parse the content as JSON
        const jsonData = parse(fileContent, {
            columns: true,
            skip_empty_lines: true,
            delimiter: ';',
        });

        // Transform the JSON into a dataframe
        const df = new dfd.DataFrame(jsonData);

        // Save the non temperature data
        const dfOtherParameters = dfd.toJSON(df.query(df['cd_param_ana'].ne("1301")), { format: 'row' });

        // Filter the temperature data only
        df.query(df['cd_param_ana'].eq("1301"), { inplace: true });

        // Add a key identifier for the rows variations
        const keys: string[] = df.values.map(row => {
            const arr = row as (string | number)[];
            return `${arr[8]}${arr[9]}${arr[10]}${arr[11]}${arr[12]}`
        });
        df.addColumn('group_key', keys, { inplace: true });

        // Create a column to detect a change in the rows
        const groupIds = [0];
        for (let i = 1; i < keys.length; i++) {
            groupIds.push(keys[i] === keys[i - 1] ? groupIds[i - 1] : groupIds[i - 1] + 1);
        }
        df.addColumn('group_id', groupIds, { inplace: true });

        // Transform the dataframe into subdictionaries
        const df_groups = df.groupby(['group_id']).groups;

        // Add the JSON data to the results
        const depth = df.loc({ rows: [0], columns: ['depth_m'] }).values as string[][];
        qualifiedFiles[depth[0][0]] = df_groups as { [key: number]: QualificationFileGroup };
        qualifiedFilesOtherParameters[depth[0][0]] = { 0: dfOtherParameters as QualificationFileGroup };
    }

    return [qualifiedFiles, qualifiedFilesOtherParameters];
}
