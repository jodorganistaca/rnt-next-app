// Imports
import { useState, useEffect } from 'react';
import { Site, Station, LastStationDate } from '@/types/station';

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
 * @returns Object - An object containing the fetched data:
 *   - `sites`: An array of site data.
 *   - `stations`: An array of station data.
 *   - `dates`: An array of last station date data.
 */
const fetchData = () => {
    // State hooks to store fetched data
    const [sites, setSites] = useState<Site[]>([]);
    const [stations, setStations] = useState<Station[]>([]);
    const [dates, setDates] = useState<LastStationDate[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Function to fetch data from the APIs
        const fetchAPIs = async () => {
        try {
            // Fetching site data
            const sitesResponse = await fetch('/api/stations');
            const sitesData: Site[] = await sitesResponse.json();
            setSites(sitesData);
            
            // Fetching station data
            const stationsResponse = await fetch('/api/stations?db=thermie&type=station');
            const stationsData: Station[] = await stationsResponse.json();
            setStations(stationsData);

            // Fetching last station date data
            const datesResponse = await fetch('/api/stations?db=thermie&type=lastDate');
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

export default fetchData;
