// Imports
import Papa from 'papaparse';
import { ImportTableRow } from '@/types/global';

/**
 * Function to validate the file.
 * @param file - The file to validate.
 * @param setErrorMessage - The setter for the error message state.
 * @param parseCSV - The function that handles CSV parsing.
 */
export const validateAndParseFile = (file: File, setErrorMessage: React.Dispatch<React.SetStateAction<string | null>>, parseCSV: (file: File) => void) => {
  // Check that the file has a .txt or .csv extension
  if (!file.name.endsWith(".txt") && !file.name.endsWith(".csv")) {
    setErrorMessage("Seuls les fichiers .txt ou.csv sont autorisés.");
    return;
  }

  // Ensure the file name matches the required format: "string_number" or "string_number_(anything)"
  if (!/^[A-Za-z]+\d+_\d+(\(.*\))?\.(txt|csv)$/.test(file.name)) {
    setErrorMessage("Le nom du fichier doit être sous la forme 'codelac_profondeur' ou 'codelac_profondeur_(texte)'.");
    return;
  }

  // Clear error if valid and parse CSV
  setErrorMessage(null);
  parseCSV(file);
};

/**
 * Function to parse the CSV file.
 * @param file - The file to parse.
 * @param setImportedItems - Setter to update the imported items state.
 * @param importedItems - Current imported items.
 */
export const parseCSV = (file: File, setImportedItems: React.Dispatch<React.SetStateAction<ImportTableRow[]>>, importedItems: ImportTableRow[]) => {
  // Ensure the file is not already in the table by checking the file name
  const existingFile = importedItems.find(item => item.fileName === file.name);
  if (existingFile) {
    return;
  }
  
  // Parse CSV
  Papa.parse(file, {
    complete: (result) => {
      const data = result.data as string[][];
      
      // Check CSV format
      if (data.length < 3) {
        console.error("Invalid CSV file format.");
        return;
      }
      
      // Initialize variables for start and end date
      let minDate: Date | null = null;
      let maxDate: Date | null = null;

      // Find the first valid date
      for (let i = 2; i < data.length; i++) {
        const date = new Date(data[i][1]);
        if (!isNaN(date.getTime())) {
          minDate = date;
          break;
        }
      }

      // Find the last valid date
      for (let i = data.length - 1; i >= 2; i--) {
        const date = new Date(data[i][1]);
        if (!isNaN(date.getTime())) {
          maxDate = date;
          break;
        }
      }

      // If valid dates were found, create a row for the table
      if (minDate && maxDate) {
        const parsedData = {
          fileName: file.name,
          profondeur: parseFloat(file.name.split('_')[1]) / 100, // Extract depth from file name
          startDate:  new Date(minDate).toLocaleDateString(), // Format start date
          endDate: new Date(maxDate).toLocaleDateString(),   // Format end date
          timezone: "UTC",               // Static value for timezone
          parametre: "Temperature",      // Static value for parameter
          sensorSerialNumber: "12345",   // Static value for sensor serial number
          sensorModel: "LGR-Model",      // Static value for sensor model
          testDeviation: "Passed",       // Static value for test deviation
          detectedErrors: "None",        // Static value for detected errors
        };

        // Save the parsed data to the state
        setImportedItems(prevItems => [...prevItems, parsedData]);
      }
    },
    header: false,
    delimiter: ';', // CSV delimiter
  });
};
