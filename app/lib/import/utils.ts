// Imports
import Papa from 'papaparse';
import { ImportTableRow, ReadTemperatureFileResponse } from '@/types/global';

/**
 * Function to validate the file.
 * @param file - The file to validate.
 * @param setErrorMessage - The setter for the error message state.
 * @param parseCSV - The function that handles CSV parsing.
 */
export const validateAndParseFile = (file: File, setErrorMessage: React.Dispatch<React.SetStateAction<string | null>>, parseCSV: (file: File) => void) => {
  // Check that the file has a .txt extension
  if (!file.name.endsWith(".txt")) {
    setErrorMessage("Seuls les fichiers .txt sont autorisés.");
    return;
  }

  // Ensure the file name matches the required format: "string_number.txt" or "string_number_(anything).txt"
  if (!/^[A-Za-z]+\d+_\d+(_[A-Za-z0-9_]+)?\.txt$/.test(file.name)) {
    setErrorMessage("Le nom du fichier doit être sous la forme 'codelac_profondeur.txt' ou 'codelac_profondeur_(texte).txt'.");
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
export const parseCSV = async (file: File, setImportedItems: React.Dispatch<React.SetStateAction<ImportTableRow[]>>, importedItems: ImportTableRow[]) => {
  // Ensure the file is not already in the table by checking the file name
  const existingFile = importedItems.find(item => item.fileName === file.name);
  if (existingFile) {
    return;
  }

  try {
    const formdata = new FormData();
    formdata.append("file", file);

    const requestOptions = {
      method: "POST",
      body: formdata
    };

    const response = await fetch("http://127.0.0.1:21012/2/read_temperature_file", requestOptions);

    if (!response.ok) {
      throw new Error(`Error: ${response.status} - ${response.statusText}`);
    }

    const result = await response.json();

    if ("error" in result && Array.isArray(result.error) && result.error.includes("Date errors detected")) {
      console.warn("Date errors detected in file:", result.error);
      console.table(result.details);

      console.log("result: ", result);
      Papa.parse(file, {
        complete: (filecsvResult) => {
          const data = filecsvResult.data as string[][];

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
              startDate: new Date(minDate).toLocaleDateString(), // Format start date
              endDate: new Date(maxDate).toLocaleDateString(),   // Format end date
              timezone: "UTC",               // Static value for timezone
              parametre: "",      // Static value for parameter
              sensorSerialNumber: "",   // Static value for sensor serial number
              sensorModel: "LGR-Model",      // Static value for sensor model
              testDeviation: "",       // Static value for test deviation
              detectedErrors: "Yes",        // Static value for detected errors
              fileContent: result.file_content, // Detected errors
              fileErrors: result.details,
            };

            // Save the parsed data to the state
            setImportedItems(prevItems => [...prevItems, parsedData]);
          }
        },
        header: false,
        delimiter: ';', // CSV delimiter
      });

    } else {
      // Transform API response into ImportTableRow format
      const parsedData: ImportTableRow = {
        fileName: result.file_name,
        profondeur: parseFloat(result.depth_m.toString()), // Ensure it's a number
        startDate: new Date(result.start_date).toLocaleDateString(), // Format start date
        endDate: new Date(result.end_date).toLocaleDateString(), // Format end date
        timezone: "UTC", // Static value for timezone
        parametre: result.param, // Parameter from response
        sensorSerialNumber: result.SN, // Sensor serial number
        sensorModel: "LGR-Model", // Static sensor model
        testDeviation: result.TD, // Test deviation
        detectedErrors: result.errors, // Detected errors
        fileContent: result.file_content, // Detected errors
        fileErrors: []
      };

      // Update state with the new data
      setImportedItems(prevItems => [...prevItems, parsedData]);
    }

  } catch (error) {
    console.error("Upload failed:", error);
  }

};