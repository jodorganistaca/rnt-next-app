'use server'

// Imports
import fs from 'fs';
import { parse } from 'csv-parse/sync';
import { getFiles } from '../putDepositFiles';
import * as dfd from 'danfojs';
import { QualificationFileGroup } from '@/types/validation';

/**
 * Retrieves and processes qualified temperature data files for a given site and date.
 *
 * @param {string} siteName - The name of the site from which to retrieve qualified data files.
 * @param {string} userDate - The date string used to filter the files (usually in YYYY-MM-DD format).
 *
 * @returns {Promise<Array<{ [key: number]: QualificationFileGroup }>>} 
 * A promise resolving to an array of objects, where each object maps a unique group ID to a corresponding 
 * `QualificationFileGroup`. Each group represents a distinct set of rows from the original CSV file, grouped 
 * by shared key identifiers (based on specific column values).
 *
 * ### Function Workflow:
 * 1. **Fetch Files**: Retrieves file names marked as "qualified" for the given site and date.
 * 2. **Parse CSV Files**: Reads each file, parses its content into structured JSON using semicolon delimiters.
 * 3. **DataFrame Processing**:
 *    - Converts JSON to a DataFrame using Danfo.js.
 *    - Filters for temperature data (`cd_param_ana === "1301"`).
 *    - Adds a `group_key` column based on a combination of specific fields.
 *    - Adds a `group_id` column to segment data into distinct row groups.
 * 4. **Group Data**: Groups rows by `group_id` and returns them as a dictionary of `QualificationFileGroup` entries.
 */
export const getQualifyContent = async (
    siteName: string, 
    userDate: string
): Promise<{ [key: number]: QualificationFileGroup }[]> => {

    // Retrieve the qualified files
    const qualifiedFileNames = await getFiles(siteName, userDate, "qualified");

    // Initialize the qualified files
    let qualifiedFiles: { [key: number]: QualificationFileGroup }[] = [];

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
        qualifiedFiles.push(df_groups as { [key: number]: QualificationFileGroup });
    }

    return qualifiedFiles;
}
