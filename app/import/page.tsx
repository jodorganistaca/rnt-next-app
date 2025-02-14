'use client'
// Imports
import { CloudArrowDownIcon, TrashIcon } from '@heroicons/react/24/solid';
import { useState } from 'react';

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
  const [importedItems, setImportedItems] = useState<any[]>([]);
  const [dragging, setDragging] = useState(false);

  // Handle drag events
  const handleDragIn = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragOut = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);

    const files = Array.from(e.dataTransfer.files);
    // Add the new files to the existing list without deleting the previous ones
    setImportedItems(prevItems => [
      ...prevItems, // Keep existing items
      ...files.map(file => ({
        name: file.name,
        depth: 'unknown',
        startDate: 'unknown',
        endDate: 'unknown',
        timezone: 'UTC',
        parameter: 'unknown',
        serialNumber: 'unknown',
        model: 'unknown',
        deviationTest: 'unknown',
        errors: 'none',
      })),
    ]);
  };

  // Handle manual import click (for example, when using a file input)
  const handleImportClick = () => {
    document.getElementById('fileInput')?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setImportedItems(prevItems => [
      ...prevItems, // Keep existing items
      ...files.map(file => ({
        name: file.name,
        depth: 'unknown',
        startDate: 'unknown',
        endDate: 'unknown',
        timezone: 'UTC',
        parameter: 'unknown',
        serialNumber: 'unknown',
        model: 'unknown',
        deviationTest: 'unknown',
        errors: 'none',
      })),
    ]);
  };

  // Handle delete row
  const handleDeleteRow = (index: number) => {
    const newItems = [...importedItems];
    newItems.splice(index, 1);
    setImportedItems(newItems);
  };

  return (
    <div className="flex flex-col space-y-6 p-6">
      {/* First Row: Drag-and-Drop Area with button */}
      <div className={`w-full h-40 border-2 border-dashed rounded-lg ${
            dragging ? 'border-blue-500' : 'border-gray-400'
          } flex justify-center items-center`}
          onDragOver={handleDragIn}
          onDragLeave={handleDragOut}
          onDrop={handleDrop}>
        {/* Import Button */}
        <div className="flex justify-center items-center md:ml-6 mt-4 md:mt-0">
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
          <thead>
            <tr>
              <th className="border-b p-4 text-left">Fichier</th>
              <th className="border-b p-4 text-left">Profondeur</th>
              <th className="border-b p-4 text-left">Date de début</th>
              <th className="border-b p-4 text-left">Date de fin</th>
              <th className="border-b p-4 text-left">Fuseau horaire</th>
              <th className="border-b p-4 text-left">Paramètre</th>
              <th className="border-b p-4 text-left">N de série du capteur</th>
              <th className="border-b p-4 text-left">Modéle du capteur</th>
              <th className="border-b p-4 text-left">Test de déviance</th>
              <th className="border-b p-4 text-left">Erreur(s) détectée(s)</th>
              <th className="border-b p-4 text-left">Supprimer</th>
            </tr>
          </thead>
          <tbody>
            {importedItems.length === 0 ? (
              <tr>
                <td colSpan={11} className="p-4 text-center">No files imported yet</td>
              </tr>
            ) : (
              importedItems.map((file, index) => (
                <tr key={index}>
                  <td className="border-b p-4">{file.name}</td>
                  <td className="border-b p-4">{file.depth}</td>
                  <td className="border-b p-4">{file.startDate}</td>
                  <td className="border-b p-4">{file.endDate}</td>
                  <td className="border-b p-4">{file.timezone}</td>
                  <td className="border-b p-4">{file.parameter}</td>
                  <td className="border-b p-4">{file.serialNumber}</td>
                  <td className="border-b p-4">{file.model}</td>
                  <td className="border-b p-4">{file.deviationTest}</td>
                  <td className="border-b p-4">{file.errors}</td>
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