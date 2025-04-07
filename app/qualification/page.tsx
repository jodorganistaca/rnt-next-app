'use client'

// Imports
import { useState, useEffect, useRef } from "react";
import { qualify } from "../lib/qualification/utilsClient";
import HighchartsTimeline from "../ui/qualification/timelinePlot";
import CircularProgress from '@mui/material/CircularProgress';
import { redirectUser } from "../lib/redirect";
import { useRouter } from 'next/navigation';
import { loadFromFile, saveToFile } from "../lib/import/saveImportsLocally";

/**
 * `QualificationPage` is a React component that automates the process of qualifying temperature data files. 
 * It handles retrieving `.txt` files, processing them through qualification, and visualizing the results.
 * This includes showing the qualification progress through a progress bar and displaying a temperature timeline graph.
 * 
 * **Key Features:**
 * - Retrieves `.txt` files from the specified directory.
 * - Processes these files by parsing and computing daily mean temperatures.
 * - Displays a progress bar to show the current status of the qualification process.
 * - Renders a temperature timeline graph using `HighchartsTimeline` to visualize the qualified data.
 * - Handles session management to load parameters for qualification from session storage.
 * 
 * **Workflow:**
 * 1. Retrieves session data (site, max depth, parameter codes) from session storage.
 * 2. Initiates the qualification process by calling the `qualify` function.
 * 3. Displays the qualification progress through a dynamic progress bar.
 * 4. Once processing is complete, displays a graph with the qualified temperature data.
 * 
 * **Side Effects:**
 * - Redirects the user if they are not authorized to view the page.
 * - Updates state variables based on session data and file processing results.
 * 
 * @returns JSX.Element - A rendered qualification page that includes a progress bar and a temperature graph.
 */
export default function QualificationPage() {

  // State for th eprogress of the qualification
  const [progress, setProgress] = useState<number>(0);
  const [nFiles, setNFiles] = useState<number>(0);
  const [dailyMeans, setDailyMeans] = useState<DailyMean[] | null>(null);

  // Retrieve the current URL
  const router = useRouter();

  // Initialize the session parameters
  const [site, setSite] = useState<string | null>(null);
  const [siteMaxDepth, setSiteMaxDepth] = useState<string | null>(null);
  const [paramCodes, setParamCodes] = useState<string | null>(null);

  // State to track whether session data is loaded
  const [isSessionLoaded, setIsSessionLoaded] = useState<boolean>(false);

  // Dynamic state variables for the plot
  const [plotHeight, setPlotHeight] = useState<number>(0);
  const plotContainerRef = useRef<HTMLDivElement | null>(null);

  // Update the plot dimensions on window size
  useEffect(() => {

    // Set plot dimensions on container width and height
    const handleResize = () => {
      if (plotContainerRef.current) {
        setPlotHeight(plotContainerRef.current.offsetHeight);
      } else {
        setPlotHeight(window.innerHeight * 0.6);
      }
    };

    // Initial resize on mount
    handleResize();

    // Add event listener for window resizing
    window.addEventListener('resize', handleResize);

    // Cleanup event listener on unmount
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Get the variables if existing in the session storage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const sessionData = {
        "site": setSite,
        "parametre_mesure": setParamCodes,
        "site_max_depth": setSiteMaxDepth
      };

      Object.entries(sessionData).forEach(([key, setter]) => {
        const value = sessionStorage.getItem(key);
        setter(value);
      });
    }
    // Once session data is loaded, set isSessionLoaded to true
    setIsSessionLoaded(true);
  }, []);

  // Qualify the files at page loading once the session data is loaded
  useEffect(() => {
    // Ensure that the session data is loaded before calling qualify
    if (isSessionLoaded && site && siteMaxDepth && paramCodes) {
      // Get the selected site
      const siteSelected = site ? JSON.parse(site).value : '';
      // Define an async function inside the effect to handle the async logic
      const fetchData = async () => {
        const existingData = await loadFromFile("temp/importedItems.json");
        console.log('existingData', existingData);

        // Call the qualify function
        qualify(
          setDailyMeans,
          setProgress,
          setNFiles,
          existingData,
          siteSelected,
          siteMaxDepth ? JSON.parse(siteMaxDepth) : null,
          paramCodes ? JSON.parse(paramCodes) : [{ "value": "1301", "label": "Température" }]
        );
      };

      // Call the fetchData function to load data asynchronously
      fetchData();
    }
  }, [isSessionLoaded, site, siteMaxDepth, paramCodes]);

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
        <h2 className="text-xl font-semibold text-center mb-6">Graphique de détection automatique des erreurs</h2>
        {!dailyMeans ?
          <div className="flex justify-center"><CircularProgress color="inherit" /></div> :
          <div className="flex flex-col h-[calc(60vh)]" ref={plotContainerRef}>
            <HighchartsTimeline df_daily_mean={dailyMeans} height={plotHeight} />
          </div>
        }
      </main>
    </div>
  );
}