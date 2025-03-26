// Imports
import { ViewFileContentModalProps } from "@/types/import";
import React from "react";
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { parseFileContent, decodeBase64ToUTF8 } from "@/app/lib/import/utilsClient";

/**
 * A modal component that displays the content of a file, particularly its decoded CSV data, in a table format. 
 * It decodes the Base64 file content, parses it into rows and columns, and presents the data in a `DataGrid`.
 * The modal shows the file name and allows the user to close the modal.
 * 
 * @component ViewFileContentModal
 * 
 * @param {Object} props - The props passed to the modal component.
 * @param {Function} props.setIsModalOpen - A function to control the visibility of the modal. 
 * It is used to close the modal when the user clicks the close button.
 * @param {string} props.fileContent - The Base64 encoded string of the file content to be decoded and displayed.
 * @param {string} props.fileName - The name of the file being displayed in the modal.
 * @param {string} props.dataType - The type of data being displayed.
 * @param {string} props.timeZone - The timezone associated with the file.
 * 
 * @returns {JSX.Element} The rendered modal component, including a header with the file name, 
 * a data grid displaying the file content, and a close button.
 */
export const ViewFileContentModal: React.FC<ViewFileContentModalProps> = ({ setIsModalOpen, fileContent, fileName, dataType, timeZone }) => {

  // Parse the file content
  const decodedContent = decodeBase64ToUTF8(fileContent);
  const csvData = parseFileContent(decodedContent, dataType);

  // Correspondances of the parameters names and codes
  const parameterDict: { [key: string]: any } = {};
  parameterDict['1301'] = 'Température';
  parameterDict['7520'] = 'Pression (kPa)';
  parameterDict['1311'] = 'Oxygène dissous (mg/L)';
  parameterDict['1312'] = 'Taux de saturation en oxygène (%)';
  parameterDict['9079'] = 'Intensité lumineuse (Lux)';
  parameterDict['0000'] = 'Conductivité';

  // Create the columns for the Data Grid Component
  const columns: GridColDef<(typeof csvData)[number]>[] = [
    {
      type: 'date', 
      flex: 1, 
      field: 'date', 
      headerClassName: 'MuiDataGrid-columnHeaders', 
      headerName: 'Date et Heure (UTC)', 
      align: 'left', 
      headerAlign: 'left', 
      valueFormatter: (value: Date) => {return `${value.toLocaleString()}`}
    },
    {
      type: 'number', 
      flex: 1, 
      field: 'value', 
      headerClassName: 'MuiDataGrid-columnHeaders', 
      headerName: parameterDict[dataType], 
      align: 'left', 
      headerAlign: 'left'
    }
  ];
  
  // Add another column if the timezone of the original file is not UTC
  if (timeZone !== 'UTC') {
    columns.unshift({
      type: 'date', 
      flex: 1, 
      field: 'dateRaw', 
      headerClassName: 'MuiDataGrid-columnHeaders', 
      headerName: `Date et Heure (${timeZone})`, 
      align: 'left', 
      headerAlign: 'left', 
      valueFormatter: (value: Date) => {return `${value.toLocaleString()}`}
    })
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="w-[calc(40vw)] bg-white rounded-lg shadow-lg p-6">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b pb-3">
          <div className="text-center w-full mr-5">
            <h3 className="text-xl font-semibold">Visualisation du fichier :</h3>
            <h4 className="text-lg italic">{fileName}</h4>
          </div>
          <div className="p-5">
            <button
              onClick={() => setIsModalOpen(false)}
              className="text-gray-400 text-xl hover:text-gray-600"
            >
              ✖
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="mt-4">

          {/* Render the file content */}
          <div className="mb-6 overflow-auto" style={{ maxHeight: '50vh' }}>
            <DataGrid
              rows={csvData}
              columns={columns}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 20,
                  },
                },
              }}
              sx={{
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: '#E0E0E0',
                },
                '& .MuiDataGrid-cell': {
                  borderLeft: '1px solid #E0E0E0'
                }
              }}
              pageSizeOptions={[20]}
              rowSelection={false}
            />
          </div>

        </div>
      </div>
    </div>
  );
};
