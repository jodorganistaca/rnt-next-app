// Imports
import { useState, useEffect } from 'react';
import { Interlocutor, Producer } from '@/types/campagne';

/**
 * Custom hook for fetching data from the API related to interlocutors and producers.
 * 
 * This hook handles fetching the following dataset:
 * - Interlocutor: Retrieves information about data interlocutors from the `/api/campagnes?type=interlocutor` endpoint.
 * - Producer: Retrieves information about data producers from the `/api/campagnes?type=producer` endpoint.
 * 
 * The fetched data is stored in local state variables using the `useState` hook, 
 * and the data is fetched only once when the component mounts via the `useEffect` hook.
 * 
 * If the fetch requests fail, an error message will be logged to the console.
 * 
 * @returns Object - An object containing the fetched data:
 *   - `interlocutor`: An array of interlocutor data.
 *   - `producers`: An array of producers data.
 *   - `isLoading`: A boolean representing the loading state.
 */
const useFetchData = () => {
  // State hooks to store fetched data
  const [producers, setProducers] = useState<Producer[]>([]);
  const [interlocutors, setInterlocutors] = useState<Interlocutor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Function to fetch data from the APIs
    const fetchAPIs = async () => {
      try {
        // Fetching interlocutors data
        const interlocutorsResponse = await fetch('/api/campagnes?type=interlocutor');
        const interlocutorsData: Interlocutor[] = await interlocutorsResponse.json();
        setInterlocutors(interlocutorsData);

        // Fetching producers data
        const producersResponse = await fetch('/api/campagnes?type=producer');
        const producersData: Producer[] = await producersResponse.json();
        setProducers(producersData);

        // Unset loading state
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    // Trigger the fetching of data on mount
    fetchAPIs();
  }, []);

  return { interlocutors, producers, isLoading };
};

export default useFetchData;