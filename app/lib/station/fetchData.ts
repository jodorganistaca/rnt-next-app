// Imports
import { useState, useEffect } from 'react';
import { Site, SiteThermie, Station, LastStationDate } from '@/types/station';

// Base URL for API calls, from env or defaults to empty string.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/**
 * Custom hook for fetching data from APIs related to sites, stations, and dates.
 * 
 * This hook handles the fetching of three different datasets:
 * - Sites: Retrieves information about sites from the `/api/stations` endpoint.
 * - Stations: Retrieves station data from the `/api/stations?db=thermie&type=station` endpoint.
 * - Dates: Retrieves the last station data date from the `/api/stations?db=thermie&type=lastDate` endpoint.
 * 
 * The fetched data is stored in local state variables using the `useState` hook, 
 * and the data is fetched only once when the component mounts via the `useEffect` hook.
 * 
 * If the fetch requests fail, an error message will be logged to the console.
 * 
 * @returns Object - An object containing the fetched data and a loading state:
 *   - `sites`: An array of site data.
 *   - `stations`: An array of station data.
 *   - `dates`: An array of last station date data.
 *   - `isLoading`: A boolean representing the loading state.
 */
const useFetchData = () => {
  // State hooks to store fetched data
  const [sites, setSites] = useState<Site[]>([]);
  const [stations, setStations] = useState<Station[]>([]);
  const [dates, setDates] = useState<LastStationDate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Function to fetch data from the APIs
    const fetchAPIs = async () => {
      try {
        // Fetching site data from plando
        const sitesResponse = await fetch(`${basePath}/api/stations`);
        if (!sitesResponse.ok) {
          throw `${sitesResponse.statusText}`;
        }
        const sitesData: Site[] = await sitesResponse.json();
        
        // Fetching site data from thermie
        const sitesThermieResponse = await fetch(`${basePath}/api/stations?db=thermie&type=site`);
        if (!sitesThermieResponse.ok) {
          throw `${sitesThermieResponse.statusText}`;
        }
        const sitesThermieData: SiteThermie[] = await sitesThermieResponse.json();

        // Create a Set to keep track of existing code_lac values to avoid duplicates
        const existingCodeLac = new Set(sitesData.map(site => site.code_lac));

        // Create the union between the two databases for the sites
        sitesThermieData.forEach((site) => {
          if (!existingCodeLac.has(site.cd_entite_hydro)) {
            // Only push if code_lac is not already in the Set
            sitesData.push({
              code_lac: site.cd_entite_hydro,
              nom_lac: site.nom_entite_hydro,
              lat_pla: null,
              long_pla: null,
              prof_max_pla: null
            });
            existingCodeLac.add(site.cd_entite_hydro);  // Add the new code_lac to the Set
          }
        });

        // If nom_lac is empty or null, set it to code_lac for each site in sitesData
        sitesData.forEach((site) => {
          if (!site.nom_lac || site.nom_lac.trim() === '') {
            site.nom_lac = site.code_lac;
          }
        });

        setSites(sitesData);

        // Fetching station data
        const stationsResponse = await fetch(`${basePath}/api/stations?db=thermie&type=station`);
        if (!stationsResponse.ok) {
          throw `${stationsResponse.statusText}`;
        }
        const stationsData: Station[] = await stationsResponse.json();
        setStations(stationsData);

        // Fetching last station date data
        const datesResponse = await fetch(`${basePath}/api/stations?db=thermie&type=lastDate`);
        if (!datesResponse.ok) {
          throw `${datesResponse.statusText}`;
        }
        const datesData: LastStationDate[] = await datesResponse.json();
        setDates(datesData);

        // Unset loading state
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    // Trigger the fetching of data on mount
    fetchAPIs();
  }, []);

  return { sites, stations, dates, isLoading };
};

export default useFetchData;
