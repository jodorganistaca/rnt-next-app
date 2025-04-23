'use client'

// Imports
import { useState, useEffect, useRef } from "react";
import { qualify, getMaxDepth } from "../lib/qualification/utilsClient";
import HighchartsTimeline from "../ui/qualification/timelinePlot";
import { redirectUser } from "../lib/redirect";
import { useRouter, usePathname } from 'next/navigation';
import { loadFromFile } from "../lib/import/saveImportsLocally";
import { useLayout } from "../layout";
import CircularProgress from '@mui/material/CircularProgress';
import { getFiles } from "../lib/putDepositFiles";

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

  // Retrieve the current URL
  const router = useRouter();
  const pathname = usePathname();

  // Verification of the workflow
  const { setPageValid } = useLayout();

  // State for the progress of the qualification
  const [progress, setProgress] = useState<number>(0);
  const [nFiles, setNFiles] = useState<number>(0);
  const [dailyMeans, setDailyMeans] = useState<DailyMean[] | null>(null);

  // Initialize the session parameters
  const [site, setSite] = useState<string | null>(null);
  const [siteMaxDepth, setSiteMaxDepth] = useState<string | null>(null);
  const [paramCodes, setParamCodes] = useState<string | null>(null);

  // State to track whether session data is loaded
  const [isSessionLoaded, setIsSessionLoaded] = useState<boolean>(false);
  const [loadPage, setLoadPage] = useState(true);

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

  // Initialize the page
  useEffect(() => {
    // Restrict the access of the page
    async function checkAccess() {
      await redirectUser(router, pathname);
      setLoadPage(false);
    }
    checkAccess();

    // Get the variables if existing in the session storage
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
  }, [router, pathname]);

  // Qualify the files at page loading once the session data is loaded
  useEffect(() => {
    console.log("sessionData site", site);
    console.log("sessionData paramCodes", paramCodes);
    console.log("sessionData siteMaxDepth", siteMaxDepth);
    // Ensure that the session data is loaded before calling qualify
    if (isSessionLoaded && site && paramCodes) {
      // Get the selected site
      const siteSelected = site ? JSON.parse(site).value : '';

      // Get the session date and mail
      const userMail = sessionStorage.getItem("user_mail") ?? "";
      const userDate = sessionStorage.getItem("user_date") ?? "";

      // Fetch the qualified data
      const fetchData = async () => {
        const existingData = await loadFromFile(userMail+"_"+userDate+"_"+"importedItems.json");

        console.log("existingData.length ", existingData.length);

        // Check if the importedItems are empty
        if (existingData.length !== 0) {
          // If siteMaxDepth is not defined
          const resolvedSiteMaxDepth = siteMaxDepth
          ? JSON.parse(siteMaxDepth)
          : getMaxDepth(existingData);
          // Call the qualify function
          await qualify(
            setDailyMeans,
            setProgress,
            setNFiles,
            existingData,
            siteSelected,
            resolvedSiteMaxDepth,
            paramCodes ? JSON.parse(paramCodes) : [{ "value": "1301", "label": "Température" }]
          );
          
          // Check for the validity of the page
          const qualifiedFiles = await getFiles(siteSelected, userDate, "qualified");
          const isValid = (qualifiedFiles.length !== 0);
          setPageValid(isValid);
        }
      };

      // Call the fetchData function to load data asynchronously
      fetchData();
    }
  }, [isSessionLoaded, site, siteMaxDepth, paramCodes, setPageValid]);

  return (
    <div>
      {loadPage ?
        <div className="flex justify-center mt-6"><CircularProgress color="inherit" /></div> :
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
                {Math.round(progress * nFiles / 100)}/{nFiles} {Math.round(progress * nFiles / 100) > 1 ? "fichiers contrôlés" : "fichier contrôlé"}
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
      }
    </div>
  );
}