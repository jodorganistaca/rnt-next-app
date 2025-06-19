// Imports
import { useState, useEffect } from 'react';
import { Sensor, Unit, Method } from '@/types/import';

// Base URL for API calls, from env or defaults to empty string.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/**
 * Custom hook for fetching data from the API related to sensors.
 * 
 * This hook handles the fetching the following dataset:
 * - Sensors: Retrieves information about sensors from the `/api/import?type=sensor` endpoint.
 * - Units: Retrieves information about units from the `/api/import?type=unit` endpoint.
 * - Methods: Retrieves information about methods from the `/api/import?type=method` endpoint.
 * 
 * The fetched data is stored in local state variables using the `useState` hook, 
 * and the data is fetched only once when the component mounts via the `useEffect` hook.
 * 
 * If the fetch requests fail, an error message will be logged to the console.
 * 
 * @returns Object - An object containing the fetched data:
 *   - `sensors`: An array of sensors data.
 *   - `units`: An array of units data.
 *   - `methods`: An array of methods data.
 *   - `isLoading`: A boolean representing the loading state.
 */
const useFetchData = () => {
    // State hooks to store fetched data
    const [sensors, setSensors] = useState<Sensor[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);
    const [methods, setMethods] = useState<Method[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Function to fetch data from the APIs
        const fetchAPIs = async () => {
        try {
            // Fetching sensors data
            const sensorsResponse = await fetch(`${basePath}/api/import?type=sensor`);
            const sensorsData: Sensor[] = await sensorsResponse.json();
            setSensors(sensorsData);

            // Fetching units data
            const unitsResponse = await fetch(`${basePath}/api/import?type=unit`);
            const unitsData: Unit[] = await unitsResponse.json();
            setUnits(unitsData);

            // Fetching methods data
            const methodsResponse = await fetch(`${basePath}/api/import?type=method`);
            const methodsData: Method[] = await methodsResponse.json();
            setMethods(methodsData);

            // Unset loading state
            setIsLoading(false);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
        };
        
        // Trigger the fetching of data on mount
        fetchAPIs();
    }, []);

    return { sensors, units, methods, isLoading };
};

export default useFetchData;
