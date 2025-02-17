'use client'
// Imports
import { CloudArrowDownIcon, TrashIcon } from '@heroicons/react/24/solid';
import { useState } from 'react';
import Papa from 'papaparse'; // Import papaparse library
import { ImportTableRow } from '@/types/global';

/**
 * @file import.tdx.tsx
 * @description 
 * This page allows users to import files using drag-and-drop. Once files are imported,
 * they are displayed in a table in the second row. The import button is also present for manual triggering.
 *
 * @returns {JSX.Element} 
 * The import page with a drag-and-drop area, an import button, and a table displaying imported items.
 */
export default function ImportPage() {
  const [importedItems, setImportedItems] = useState<ImportTableRow[]>([]);
  const [dragging, setDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null); 

  // Handle drag events
  const handleDragIn = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };
  const handleDragOut = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
  };

  // CSV Parsing and File Handling
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);

    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => validateAndParseFile(file));
  };

  // Handle manual import button
  const handleImportClick = () => {
    document.getElementById('fileInput')?.click();
  };

  // Handle manuel import file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => validateAndParseFile(file));
  };

  // Validate file type
  const validateAndParseFile = (file: File) => {
    if (!file.name.endsWith(".txt")) {
      setErrorMessage("Seuls les fichiers .txt sont autorisés.");
      return;
    }

    // File name regex validation: "string_number.txt" or "string_number_(anything).txt"
    if (!/^[A-Za-z]+\d+_\d+(\(.*\))?\.txt$/.test(file.name)) {
      setErrorMessage("Le nom du fichier doit être sous la forme 'string_number.txt' ou 'string_number_(anything).txt'.");
      return;
    }

    setErrorMessage(null); // Clear error if valid
    parseCSV(file);
  };

  // Function to parse the CSV file and add new rows for only one row per file
  const parseCSV = (file: File) => {
    // Ensure the file is not already in the table by checking the file name
    const existingFile = importedItems.find(item => item.fileName === file.name);
    
    // If the file is already imported, don't add it again
    if (existingFile) {
      return;
    }

    Papa.parse(file, {
      complete: (result) => {
        const data = result.data as string[][]; // Type assertion

        if (data.length < 3) {
          console.error("Invalid CSV file format.");
          return;
        }

        let minDate: Date | null = null;
        let maxDate: Date | null = null;

        // Iterate forward to find the first valid date
        for (let i = 2; i < data.length; i++) {
          const date = new Date(data[i][1]); // Assuming second column contains the date
          if (!isNaN(date.getTime())) {
            minDate = date;
            break;
          }
        }

        // Iterate backward to find the last valid date
        for (let i = data.length - 1; i >= 2; i--) {
          const date = new Date(data[i][1]); // Assuming second column contains the date
          if (!isNaN(date.getTime())) {
            maxDate = date;
            break;
          }
        }

        // If we found valid dates, create a new row
        if (minDate && maxDate) {
          const parsedData = {
            fileName: file.name,
            profondeur: parseFloat(file.name.split('_')[1]) / 100, // Extract depth from the file name (in meters)
            startDate:  new Date(minDate).toLocaleDateString(), // Convert minDate to readable format
            endDate: new Date(maxDate).toLocaleDateString(),   // Convert maxDate to readable format
            timezone: "UTC",               // Static value for Fuseau horaire
            parametre: "Temperature",      // Static value for Paramètre
            sensorSerialNumber: "12345",   // Static value for N de série du capteur
            sensorModel: "LGR-Model",      // Static value for Modéle du capteur
            testDeviation: "Passed",       // Static value for Test de déviance
            detectedErrors: "None",        // Static value for Erreur(s) détectée(s)
          };

          // Save the parsed data to the state
          setImportedItems(prevItems => [
            ...prevItems,
            parsedData,
          ]);
        }
      },
      header: false,
      delimiter: ';', // CSV delimiter
    });
  };

  // Handle delete row
  const handleDeleteRow = (index: number) => {
    const newItems = [...importedItems];
    newItems.splice(index, 1);
    setImportedItems(newItems);
  };

  return (
    <div className="flex flex-col space-y-6 p-6">
      {/* Error message */}
      {errorMessage && <p className="text-red-500">{errorMessage}</p>}

      {/* First Row: Drag-and-Drop Area with button */}
      <div className={`w-full h-40 border-2 border-dashed rounded-lg ${
            dragging ? 'border-blue-500' : 'border-gray-400'
          } flex justify-center items-center`}
          onDragOver={handleDragIn}
          onDragLeave={handleDragOut}
          onDrop={handleDrop}>

        <div className="flex justify-center items-center md:ml-6 mt-4 md:mt-0">
          {/* Import Button */}
          <button
            className="flex items-center px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-700"
            onClick={handleImportClick}
          >
            <CloudArrowDownIcon className="h-5 w-5 mr-2" />
            Importer
          </button>

          {/* Hidden file input for manual file selection */}
          <input
            type="file"
            id="fileInput"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* Drag-and-Drop Text */}
        <div className='w-full h-40 flex justify-center items-center'>
          <p className="text-gray-700">Veuillez charger un ou plusieurs fichiers.</p>
        </div>
        
      </div>

      {/* Second Row: Table with Imported Items */}
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto border-collapse">

          {/* Header of the table */}
          <thead>
            <tr>
              <th className="border-b p-4 text-left">Fichier</th>
              <th className="border-b p-4 text-left">Profondeur</th>
              <th className="border-b p-4 text-left">Date de début</th>
              <th className="border-b p-4 text-left">Date de fin</th>
              <th className="border-b p-4 text-left">Fuseau horaire</th>
              <th className="border-b p-4 text-left">Paramètre</th>
              <th className="border-b p-4 text-left">N° de série du capteur</th>
              <th className="border-b p-4 text-left">Modèle du capteur</th>
              <th className="border-b p-4 text-left">Test de déviance</th>
              <th className="border-b p-4 text-left">Erreur(s) détectée(s)</th>
              <th className="border-b p-4 text-left">Supprimer</th>
            </tr>
          </thead>

          {/* Content of the table */}
          <tbody>
            {importedItems.length === 0 ? (
              <tr>
                <td colSpan={11} className="p-4 text-center">No files imported yet</td>
              </tr>
            ) : (
              importedItems.map((item, index) => (
                <tr key={index}>
                  <td className="border-b p-4">{item.fileName}</td>
                  <td className="border-b p-4">{item.profondeur}</td>
                  <td className="border-b p-4">{item.startDate}</td>
                  <td className="border-b p-4">{item.endDate}</td>
                  <td className="border-b p-4">{item.timezone}</td>
                  <td className="border-b p-4">{item.parametre}</td>
                  <td className="border-b p-4">{item.sensorSerialNumber}</td>
                  <td className="border-b p-4">{item.sensorModel}</td>
                  <td className="border-b p-4">{item.testDeviation}</td>
                  <td className="border-b p-4">{item.detectedErrors}</td>
                  <td className="border-b p-4 text-center">
                    <button
                      className="text-black hover:text-red-700"
                      onClick={() => handleDeleteRow(index)}
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}