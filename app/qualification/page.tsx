'use client'

// Imports
import { useState, useEffect } from "react";
import { getFiles, createFileFromPath, computeDailyMeans } from "../lib/qualification/utils";
import Papa from 'papaparse';
import HighchartsTimeline from "../ui/qualification/timelinePlot";

/**
 * `QualificationPage` is a React component responsible for automating the qualification process of temperature data files.
 * It retrieves `.txt` files, processes them, and displays a progress bar along with a temperature timeline graph.
 *
 * **Key Functionalities:**
 * - Automatically retrieves `.txt` files and converts them into `File` objects.
 * - Sends each file to a server for qualification (commented out for now).
 * - Parses and processes CSV data within the `.txt` files using `Papa.parse`.
 * - Computes and displays daily mean temperature values using `HighchartsTimeline`.
 * - Provides a visual progress bar to indicate the qualification process.
 *
 * **Workflow:**
 * 1. Retrieves file paths using `getFiles()`.
 * 2. Iterates through the files:
 *    - Converts each file to a `File` object.
 *    - Parses and structures CSV data.
 *    - Computes daily means from the data.
 *    - Updates the progress bar dynamically.
 * 3. Renders a progress bar and an interactive graph.
 * 
 * @returns JSX.Element - The rendered qualification page containing a progress bar and a Highcharts timeline graph.
 */

export default function QualificationPage() {

    // State for th eprogress of the qualification
    const [progress, setProgress] = useState(0);
    const [dailyMeans, setDailyMeans] = useState<DailyMean[] | null>(null);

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
     * @returns {Promise<void>} A promise that resolves when all files have been processed and the progress has been updated.
     */
    const qualify = async (): Promise<void> => {

        // Get the files paths
        const txtFiles = await getFiles();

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

            // Update the progress state
            const newProgress = Math.floor(((i + 1) / txtFiles.length) * 100);
            setProgress(newProgress);
            // Load and parse the CSV file
            Papa.parse(file, {
                download: true,
                delimiter: ";",
                complete: async (result) => {
                    const rawData: any[] = result.data; // Any type to bypass type checking

                    // The first row contains the column headers
                    const headers = rawData[0];

                    // The rest are the data rows (skip the headers)
                    const data = rawData.slice(1);

                    // Map each row into an object using the headers as keys
                    const structuredData = data.map((row: any) => {
                        return row.reduce((obj: any, value: any, index: number) => {
                            const key = headers[index];
                            obj[key] = value;
                            return obj;
                        }, {}); // Empty object as the accumulator
                    });

                    // Ensure that each property is properly typed (for example, converting numeric strings to numbers)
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
        }
    };

    // Qualify the files at page loading
    useEffect(() => {
        qualify();
    }, []);

    return (
        <div className="flex flex-col space-y-6 p-6">

            {/* Header with the progress bar */}
            <header className="bg-gray-200 p-6 rounded-xl h-40">
                <h2 className="text-lg text-gray-600 font-semibold text-center">Qualification automatique des données de température</h2>
                <div className="mt-4">
                    <div className="w-full bg-white rounded-full h-10">
                        <div
                            className="text-lg bg-gray-500 h-10 rounded-full text-center text-white font-bold flex items-center justify-center"
                            style={{ width: `${progress}%` }}
                        >
                            {progress}%
                        </div>
                    </div>
                    <div className="text-center text-gray-600 pt-2">
                        1/1 fichier contrôlé
                    </div>
                </div>
            </header>

            {/* Body with the graph */}
            <main>
                <h2 className="text-xl font-semibold text-center mb-6">Graphique des températures</h2>
                {!dailyMeans ?
                    <div>Loading...</div> :
                    <div>
                        <HighchartsTimeline df_daily_mean={dailyMeans} />
                    </div>
                }
            </main>
        </div>
    );
}