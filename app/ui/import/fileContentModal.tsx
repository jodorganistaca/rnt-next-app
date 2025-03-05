import { ViewFileContentModalProps } from "@/types/global";
import React, { useState } from "react";

export const ViewFileContentModal: React.FC<ViewFileContentModalProps> = ({ setIsModalOpen, fileContent, fileName, fileErrors }) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Decode the Base64 string to get UTF-8 text
  const decodeBase64ToUTF8 = (base64: string) => {
    const binaryString = atob(base64); // Decode base64 to binary string
    const byteArray = new Uint8Array(binaryString.length);  // Create an array for the byte values
    for (let i = 0; i < binaryString.length; i++) {
      byteArray[i] = binaryString.charCodeAt(i);  // Convert the string into byte values
    }
    const decoder = new TextDecoder('utf-8');  // Text decoder to convert bytes to text
    return decoder.decode(byteArray);  // Decode the bytes to a UTF-8 string
  };

  // Parse the decoded CSV string into a 2D array (rows and columns)
  const parseCSV = (csvString: string) => {
    const rows = csvString.split('\n');  // Split by line breaks to get rows
    return rows.map(row => row.split(';'));  // Split each row by the ';' delimiter to get columns
  };

  const decodedContent = decodeBase64ToUTF8(fileContent);
  const csvData = parseCSV(decodedContent);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6">
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b pb-3">
          <h3 className="text-xl font-semibold">Contenu de: {fileName}</h3>
          <button
            onClick={() => setIsModalOpen(false)}
            className="text-gray-400 text-xl hover:text-gray-600"
          >
            ✖
          </button>
        </div>

        {/* Modal Body */}
        <div className="mt-4">
          {/* Error message if the file could not be loaded */}
          {errorMessage && <div className="mb-6 text-red-500">{errorMessage}</div>}

          {/* Render the file content */}
          <div className="mb-6 overflow-auto" style={{ maxHeight: '400px', maxWidth: '100%' }}>
            {/* If there are errors, show the error section */}
            {fileErrors.length > 0 ? (
              <div className="mt-6">
                <h4 className="font-semibold text-lg mb-4">Erreurs de date détectées:</h4>
                <ul className="list-disc pl-6">
                  {fileErrors.map((error, index) => (
                    <li key={index} className="text-red-500">
                      <strong>Date:</strong> {error.date} <br />
                      <strong>Erreur:</strong> {error.date_error} <br />
                      <strong>Différence d'heure:</strong> {error.diff_hour} <br />
                      <strong>Row Index:</strong> {error.row_index} <br />
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              // If no errors, show the CSV content
              <table className="min-w-full table-auto border-collapse">
                <thead>
                  <tr>
                    {csvData[0]?.map((header, index) => (
                      <th key={index} className="border-b p-4 text-left">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {csvData.slice(1).map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((column, colIndex) => (
                        <td key={colIndex} className="border-b p-4">{column}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
