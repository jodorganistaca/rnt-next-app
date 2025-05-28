'use server'

// Imports
import fs from 'fs';
import { parse } from 'csv-parse/sync';
import { getFiles } from '../putDepositFiles';
import * as dfd from 'danfojs';
import { QualificationFileGroup } from '@/types/validation';

/**
 * Retrieves and processes qualified temperature data files for a specified site and date.
 *
 * @param {string} siteName - The name of the site to retrieve qualified data files from.
 * @param {string} userDate - The date string used to filter files (typically in 'YYYY-MM-DD' format).
 *
 * @returns {Promise<{ [key: string]: { [key: number]: QualificationFileGroup } }>} 
 * A promise that resolves to an object where each key corresponds to a depth identifier, and each value is a 
 * dictionary mapping group IDs to their corresponding `QualificationFileGroup`. Each group represents a 
 * subset of rows from the original CSV file grouped by unique key identifiers based on selected column values.
 *
 * ### Workflow:
 * 1. **Fetch Files**: Retrieves file paths marked as "qualified" for the specified site and date.
 * 2. **Parse CSV Files**: Reads and parses each CSV file into JSON format, using semicolon delimiters.
 * 3. **DataFrame Creation and Filtering**:
 *    - Converts parsed JSON data into a Danfo.js DataFrame.
 *    - Filters the data to include only temperature measurements (`cd_param_ana === "1301"`).
 *    - Creates a `group_key` column by concatenating selected fields to uniquely identify row variations.
 *    - Generates a `group_id` column that segments rows into distinct groups based on changes in `group_key`.
 * 4. **Grouping and Structuring**:
 *    - Groups rows by `group_id` and constructs a nested dictionary of groups (`QualificationFileGroup`).
 *    - Uses the depth value (`depth_m`) as the primary key for the top-level dictionary.
 *
 */
export const getQualifyContent = async (
    siteName: string, 
    userDate: string
): Promise<{ [key: string]: { [key: number]: QualificationFileGroup }}> => {

    // Retrieve the qualified files
    const qualifiedFileNames = await getFiles(siteName, userDate, "qualified");

    // Initialize the qualified files
    let qualifiedFiles: { [key: string]: { [key: number]: QualificationFileGroup } } = {};

    // Iterate over each qualified file names
    for (let i = 0; i < qualifiedFileNames.length; i++) {
        // Read the file content
        const fileContent = fs.readFileSync(qualifiedFileNames[i], 'utf-8');
        
        // Parse the content as JSON
        const jsonData = parse(fileContent, {
            columns: true,
            skip_empty_lines: true,
            delimiter: ';',
        });

        // Transform the JSON into a dataframe
        const df = new dfd.DataFrame(jsonData);

        // Add an index column
        df.addColumn("index", df.index);   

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
        const depth = df.loc({rows: [0], columns: ['depth_m']}).values as any[][];
        qualifiedFiles[depth[0][0]] = df_groups as { [key: number]: QualificationFileGroup };
    }

    return qualifiedFiles;
}
