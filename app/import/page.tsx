'use client'

// Imports
import { CloudArrowDownIcon, TrashIcon } from '@heroicons/react/24/solid';
import { useState, useEffect } from 'react';
import { validateAndParseFile, parseCSV } from '../lib/import/utils';
import { ImportTableRow } from '@/types/global';
import { useLayout } from '../layout';

/**
 * `ImportPage` is a component responsible for importing and processing text files (.txt) using drag-and-drop or manual file selection.
 * The component validates the file format and name, parses CSV data from the file, and displays it in a table with options to delete rows.
 *
 * - Drag-and-drop functionality is supported for file uploads.
 * - Only `.txt` files with specific naming conventions are allowed.
 * - CSV data is parsed and displayed in a table with relevant file metadata.
 * - The component allows users to manually import files via an input button.
 * 
 * @returns JSX.Element - The rendered Page component containing the import and files visualization.
 */
export default function ImportPage() {

  // Dynamic variables for the import
  const [importedItems, setImportedItems] = useState<ImportTableRow[]>([]);
  const [dragging, setDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null); 
  const { setPageValid } = useLayout();
  const [loading, setLoading] = useState(false);

  /**
   * Handles the drag event when a file enters the drop zone.
   * @param {React.DragEvent} e - The drag event.
   */
  const handleDragIn = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  /**
   * Handles the drag event when a file leaves the drop zone.
   * @param {React.DragEvent} e - The drag event.
   */
  const handleDragOut = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
  };

  /**
   * Handles the drop event for files.
   * @param {React.DragEvent} e - The drop event.
   */
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setLoading(true);
    setDragging(false);

    // Extract files from the event and process them
    const files = Array.from(e.dataTransfer.files);
    const promises = files.map((file) =>
      new Promise<void>((resolve) => {
        validateAndParseFile(file, setErrorMessage, (file) => {
          parseCSV(file, setImportedItems, importedItems);
          resolve();
        });
      })
    );

    // Wait for the files uploading
    await Promise.all(promises);
    setLoading(false);
  };

  // Handle manual import button
  const handleImportClick = () => {
    document.getElementById('fileInput')?.click();
  };

  /**
   * Handles the change in the manual file input, triggering validation and parsing.
   * @param {React.ChangeEvent<HTMLInputElement>} e - The change event for the file input.
   */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => validateAndParseFile(file, setErrorMessage, (file) => parseCSV(file, setImportedItems, importedItems)));
  };

  /**
   * Handles the deletion of a row from the imported items table.
   * @param {number} index - The index of the row to delete.
   */
  const handleDeleteRow = (index: number) => {
    const newItems = [...importedItems];
    newItems.splice(index, 1);
    setImportedItems(newItems);
  };

  // Update the validation boolean
  useEffect(() => {
    const isValid = importedItems.length !== 0 ? true : false;

    // Transfer the validation to the main layout
    setPageValid(isValid);
  }, []);

  return (
    <div className="flex flex-col space-y-6 p-6">
      {/* Error message */}
      {errorMessage && <p className="text-red-500">Une erreur est survenue : "{errorMessage}"</p>}

      {/* First Row: Drag-and-Drop Area with button */}
      <div className={`w-full h-40 border-2 border-dashed rounded-lg ${
            dragging ? 'border-blue-500' : 'border-gray-400'
          } flex items-center`}
          onDragOver={handleDragIn}
          onDragLeave={handleDragOut}
          onDrop={handleDrop}>

        <div className="flex justify-center items-center md:ml-6 mt-4 md:mt-0 relative">
          {/* Import Button */}
          <button
            className="flex items-center px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-700 z-10"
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
        <div className='w-full h-40 flex justify-center items-center absolute left-1/2 transform -translate-x-1/2 z-0'>
          <p className="text-gray-700">Veuillez charger un ou plusieurs fichiers (.txt ou .csv)</p>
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
          {loading ? 
            <tbody>
              <tr>
                <td colSpan={11} className="p-4 text-center italic">Chargement...</td>
              </tr>
            </tbody> : 
            <tbody>
              {importedItems.length === 0 ? (
                <tr>
                  <td colSpan={11} className="p-4 text-center italic">Aucun fichier importé</td>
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
          }
        </table>
      </div>
    </div>
  );
}