'use server'

// Imports
import fs from 'fs';
import { parse } from 'csv-parse/sync';
import { getFiles } from '../putDepositFiles';
import * as dfd from 'danfojs';
import { QualificationFileGroup } from '@/types/validation';

/**
 * Retrieves and processes validated or qualified data files for a specified site and date.
 *
 * This function loads temperature and non-temperature CSV files for a given site and date, filters and groups
 * the content based on value changes, and returns a structured dataset ready for analysis or visualization.
 *
 * @param {string} siteName - The site name used to locate validated or qualified CSV files.
 * @param {string} userDate - The target acquisition date (format: 'YYYY-MM-DD') to filter files.
 *
 * @returns {Promise<[Object, Object, Object]>} A Promise resolving to an array with three elements:
 * 
 * - `qualifiedFiles`: An object where:
 *    - Keys are `depth_m` values (e.g., `"10"`).
 *    - Values are dictionaries mapping `group_id` to `QualificationFileGroup` objects
 *      (each group represents a coherent segment of the dataset).
 *
 * - `qualifiedFilesOtherParameters`: An object where:
 *    - Keys are combined strings in the format `${depth}-${cd_param_ana}` for non-temperature parameters.
 *    - Values follow the same structure as `qualifiedFiles`.
 *
 * - `formattedFileNames`: An object mapping each depth (or `${depth}-${param}`) to its simplified file name,
 *   extracted as the last two underscore-separated elements of the full file path.
 *
 * ---
 *
 * ### Workflow:
 *
 * 1. **Fetch Validated and Qualified Files**:
 *    - Attempts to retrieve files marked as `"validated"` for the site and date.
 *    - Falls back to `"qualified"` if no validated files exist.
 *    - Ensures any extra qualified files not already validated are also included.
 *
 * 2. **Read and Parse Files**:
 *    - Reads each file synchronously.
 *    - Parses CSV content using `csv-parse` with a semicolon (`;`) delimiter into JSON arrays.
 *
 * 3. **Danfo.js Transformation**:
 *    - Loads CSV data into `danfo.DataFrame`.
 *    - Filters only temperature rows (`cd_param_ana === "1301"`), separating others.
 *
 * 4. **Grouping by Data Change**:
 *    - Generates a `group_key` for each row based on identifying columns (columns 8–12).
 *    - Creates `group_id` by incrementing when the `group_key` changes (i.e., value change detection).
 *    - Groups the DataFrame by `group_id`, each group becoming a `QualificationFileGroup`.
 *
 * 5. **Structuring Output**:
 *    - Stores temperature data under `qualifiedFiles[depth]`.
 *    - Stores non-temperature data under `qualifiedFilesOtherParameters[depth-param]`.
 *    - Stores a shortened version of the filename under `formattedFileNames`.
 */
export const getQualifyContent = async (
    siteName: string,
    userDate: string
): Promise<object[]> => {

    // Retrieve the validated files
    const validatedFileNames = await getFiles(siteName, userDate, "validated");

    // Retrieve the qualified files
    const qualifiedFileNames = await getFiles(siteName, userDate, "qualified");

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
    const formattedFileNames: { [key: string]: string } = {};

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
        const dfOtherParameters = dfd.toJSON(df.query(df['cd_param_ana'].ne("1301")), { format: 'row' }) as QualificationFileGroup;

        // Filter the temperature data only
        df.query(df['cd_param_ana'].eq("1301"), { inplace: true });

        if (df.values.length !== 0) {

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
    
            // Delete the group key column
            df.drop({ columns: ["group_key"], inplace: true });
    
            // Transform the dataframe into subdictionaries
            const df_groups = df.groupby(['group_id']).groups;
    
            // Add the JSON data to the results
            const depth = df.loc({ rows: [0], columns: ['depth_m'] }).values as string[][];
            qualifiedFiles[depth[0][0]] = df_groups as { [key: number]: QualificationFileGroup };

            // Add the file name
            formattedFileNames[depth[0][0]] = fileNames[i].split('_').slice(-2).join('_');

        } else {

            // Add the JSON data to the results
            const depth = dfOtherParameters['depth_m'][0];
            const param = dfOtherParameters['cd_param_ana'][0];
            qualifiedFilesOtherParameters[`${depth}-${param}`] = { 0: dfOtherParameters as QualificationFileGroup };

            // Add the file name
            formattedFileNames[depth] = fileNames[i].split('_').slice(-2).join('_');
        }
    }

    return [qualifiedFiles, qualifiedFilesOtherParameters, formattedFileNames];
}
