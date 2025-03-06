'use client'

// Imports
import { useState, useEffect } from "react";
import { getFiles, createFileFromPath } from "../lib/qualification/utils";

export default function QualificationPage() {

    // State for th eprogress of the qualification
    const [progress, setProgress] = useState(0);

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
            const response = await fetch("http://127.0.0.1:47768/3/qualify_temperature_data", requestOptions);
            const result = await response.json();
            
            // Update the progress state
            const newProgress = Math.floor(((i + 1) / txtFiles.length) * 100);
            setProgress(newProgress);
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
            </main>
        </div>
    );
}