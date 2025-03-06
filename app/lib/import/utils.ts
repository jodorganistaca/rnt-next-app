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

    const result: ReadTemperatureFileResponse = await response.json();

    const parsedData: ImportTableRow = {
      fileName: result.input_filename, // Use input_filename from API
      profondeur: parseFloat(result.depth_m.toString()),
      startDate: new Date(result.start_date).toLocaleDateString(),
      endDate: new Date(result.end_date).toLocaleDateString(),
      timezone: "UTC",
      parametre: result.param,
      sensorSerialNumber: result.SN,
      sensorModel: "LGR-Model",
      testDeviation: result.TD,
      detectedErrors: result.errors,
      fileContent: result.file_content,
      fileErrors: result.df_date_errors || [],
    };

    setImportedItems(prevItems => [...prevItems, parsedData]);

  } catch (error) {
    console.error("Upload failed:", error);
  }

};