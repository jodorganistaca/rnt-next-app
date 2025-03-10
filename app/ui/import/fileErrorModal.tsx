// Imports
import { ViewFileErrorModalProps } from "@/types/global";
import React from "react";
import { DataGrid, GridColDef } from '@mui/x-data-grid';

/**
 * A modal component that displays a table of detected date errors from a file. It shows information about 
 * the date and time of the error, the type of error, the time difference, and the index of the row where 
 * the error was detected.
 * 
 * @component ViewFileErrorModal
 * 
 * @param {Object} props - The props passed to the modal component.
 * @param {Function} props.setIsModalOpen - A function to control the visibility of the modal. 
 * It is used to close the modal when the user clicks the close button.
 * @param {Array} props.fileErrors - An array of error data that includes date, error type, time difference, 
 * and row index related to the file being processed.
 * 
 * @returns {JSX.Element} The rendered modal component, including a header, a data grid displaying the error details, 
 * and a close button.
 */
export const ViewFileErrorModal: React.FC<ViewFileErrorModalProps> = ({ setIsModalOpen, fileErrors }) => {

  // Map the errors for the Data Grid component
  const errorData = fileErrors.map((row, index) => ({
    id: index,
    date: new Date(row.date),
    error: row.date_error,
    diff: row.diff_hour,
    index: row.row_index
  }));

  // Map the columns for the Data Grid component
  const columns: GridColDef<(typeof errorData)[number]>[] = [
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
      type: 'string', 
      flex: 1, 
      field: 'error', 
      headerClassName: 'MuiDataGrid-columnHeaders', 
      headerName: "Type d'erreur", 
      align: 'left', 
      headerAlign: 'left'
    },
    {
      type: 'number', 
      flex: 1, 
      field: 'diff', 
      headerClassName: 'MuiDataGrid-columnHeaders', 
      headerName: "Différence d'heure", 
      align: 'left', 
      headerAlign: 'left'
    },
    {
      type: 'number', 
      flex: 1, 
      field: 'index', 
      headerClassName: 'MuiDataGrid-columnHeaders', 
      headerName: 'Index', 
      align: 'left', 
      headerAlign: 'left'
    }
  ];

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white w-[calc(60vw)] rounded-lg shadow-lg p-6">

        {/* Modal Header */}
        <div className="flex justify-between items-center border-b pb-3">
          <div className="text-center w-full mr-5">
            <h3 className="text-xl font-semibold">Erreurs de dates détectées</h3>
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

          {/* Render the errors into a table */}
          <div className="mb-6 overflow-auto" style={{ maxHeight: '400px', maxWidth: '100%' }}>
            <div className="mt-6">
              <DataGrid
                rows={errorData}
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
    </div>
  );
};
