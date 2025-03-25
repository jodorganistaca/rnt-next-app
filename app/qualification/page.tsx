'use client'

// Imports
import { useState, useEffect } from "react";
import { qualify } from "../lib/qualification/utilsClient";
import HighchartsTimeline from "../ui/qualification/timelinePlot";
import CircularProgress from '@mui/material/CircularProgress';
import { redirectUser } from "../lib/redirect";
import { useRouter } from 'next/navigation';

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
    const [progress, setProgress] = useState<number>(0);
    const [nFiles, setNFiles] = useState<number>(0);
    const [dailyMeans, setDailyMeans] = useState<DailyMean[] | null>(null);

    // Retrieve the current URL
    const router = useRouter();

    // Qualify the files at page loading
    useEffect(() => {
        qualify(setDailyMeans, setProgress, setNFiles);
    }, []);

    // Restrict the access of the page
    useEffect(() => {
        redirectUser(router);
    }, []);

    return (
        <div className="flex flex-col space-y-6 pt-6">

            {/* Header with the progress bar */}
            <header className="bg-gray-200 p-6 rounded-xl h-40">
                <h2 className="text-lg text-gray-600 font-semibold text-center">
                    Qualification automatique des données de température
                </h2>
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
                        {progress * nFiles / 100}/{nFiles} {progress * nFiles / 100 > 1 ? "fichiers contrôlés" : "fichier contrôlé"}
                    </div>
                </div>
            </header>

            {/* Body with the graph */}
            <main>
                <h2 className="text-xl font-semibold text-center mb-6">Graphique des températures</h2>
                {!dailyMeans ?
                    <div className="flex justify-center"><CircularProgress color="inherit" /></div> :
                    <div>
                        <HighchartsTimeline df_daily_mean={dailyMeans} />
                    </div>
                }
            </main>
        </div>
    );
}