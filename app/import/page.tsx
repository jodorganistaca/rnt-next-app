'use client'

// Imports
import { CloudArrowDownIcon, TrashIcon, PencilIcon, CheckIcon } from '@heroicons/react/24/solid';
import { useState, useEffect } from 'react';
import { validateAndParseFile, parseCSV } from '../lib/import/utils';
import { DateErrorDetail, ImportTableRow } from '@/types/global';
import { ViewFileContentModal } from '@/app/ui/import/fileContentModal';
import { ViewFileErrorModal } from '../ui/import/fileErrorModal';
import { AddSensorModal } from '../ui/import/addSensorModal';
import { useLayout } from '../layout';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import dynamic from 'next/dynamic';
const Select = dynamic(() => import('react-select'), { ssr: false });
import { customSelectStyles } from "../ui/customStyles";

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

  // Get the site & station if existing in the session storage
  const site = sessionStorage.getItem("site");
  const startDate = sessionStorage.getItem("jour_debut_mesure");
  const endDate = sessionStorage.getItem("jour_fin_mesure");
  const startHour = sessionStorage.getItem("heure_debut_mesure");
  const endHour = sessionStorage.getItem("heure_fin_mesure");
  const siteMaxDepth = sessionStorage.getItem("z_station");
  const paramCodes = sessionStorage.getItem("parametre_mesure");

  // Dynamic variables for the import
  const [importedItems, setImportedItems] = useState<ImportTableRow[]>([]);
  const [dragging, setDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editedRow, setEditedRow] = useState<Partial<ImportTableRow>>({});
  const [loading, setLoading] = useState(false);

  // Verification of the workflow
  const { setPageValid } = useLayout();

  // State for managing the modal visibility and file content
  const [isModalFileOpen, setIsModalFileOpen] = useState<boolean>(false);
  const [isModalErrorOpen, setIsModalErrorOpen] = useState<boolean>(false);
  const [isModalSensorOpen, setIsModalSensorOpen] = useState<boolean>(false);
  const [fileContent, setFileContent] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [fileErrors, setFileErrors] = useState<DateErrorDetail[]>([]);

  // Options for the sensor model select
  const sensorModelOptions = [
    { value: '', label: 'Ajouter un capteur' },
    { value: "LGR-Model", label: "LGR-Model" },
    { value: "Sensor-Model-A", label: "Sensor-Model-A" },
    { value: "Sensor-Model-B", label: "Sensor-Model-B" }
  ];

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
    const siteSelected = site ? JSON.parse(site).value : '';
    const promises = files.map((file) =>
      new Promise<void>(async (resolve, reject) => {
        try{
          console.log(process.env.RAPI_HOST);
          validateAndParseFile(file, siteSelected, (file) => {
            parseCSV(file, setImportedItems, importedItems,
              siteSelected,
              siteMaxDepth ? JSON.parse(siteMaxDepth) : 55,
              startDate ? JSON.parse(startDate) : '2000-01-01',
              endDate ? JSON.parse(endDate) : '2040-12-31',
              startHour ? JSON.parse(startHour) : '00:00',
              endHour ? JSON.parse(endHour) : '18:00',
              paramCodes ? JSON.parse(paramCodes)[0].value : '1301');
            resolve();
            setErrorMessage(null);
          }).catch((error) => {
            console.log("cacht promise ");
            setErrorMessage(error);  
            reject(error);
          });
        } catch(error){
          console.log("cacht try catch");
          reject(error);
        }
      })
    );

    console.log("promises ", promises);

    try {
      // Wait for all promises to complete (resolve or reject)
      await Promise.all(promises);
    } catch (error) {
      console.log("Error during file processing:", error);
    } finally {
      // Set loading to false once the promises are all resolved or rejected
      setLoading(false);
    }
  };

  // Handle manual import button
  const handleImportClick = () => {
    document.getElementById('fileInput')?.click();
  };

  /**
   * Handles the change in the manual file input, triggering validation and parsing.
   * @param {React.ChangeEvent<HTMLInputElement>} e - The change event for the file input.
   */
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const siteSelected = site ? JSON.parse(site).value : '';
    const promises = files.map((file) =>
      new Promise<void>(async (resolve, reject) => {
        try{
          console.log(process.env.RAPI_HOST);
          validateAndParseFile(file, siteSelected, (file) => {
            parseCSV(file, setImportedItems, importedItems,
              siteSelected,
              siteMaxDepth ? JSON.parse(siteMaxDepth) : 55,
              startDate ? JSON.parse(startDate) : '2000-01-01',
              endDate ? JSON.parse(endDate) : '2040-12-31',
              startHour ? JSON.parse(startHour) : '00:00',
              endHour ? JSON.parse(endHour) : '18:00',
              paramCodes ? JSON.parse(paramCodes)[0].value : '1301');
            resolve();
            setErrorMessage(null);
          }).catch((error) => {
            setErrorMessage(error);  
            reject(error);
          });
        } catch(error){
          reject(error);
        }
      })
    );

    console.log("promises ", promises);

    try {
      // Wait for all promises to complete (resolve or reject)
      await Promise.all(promises);
    } catch (error) {
    } finally {
      // Set loading to false once the promises are all resolved or rejected
      setLoading(false);
    }
  };

  /**
   * Handles the click event when the "Éditer" button is pressed.
   * It sets the selected row into an editable mode and stores its data in state.
   *
   * @param {number} index - The index of the row being edited.
   */
  const handleEditClick = (index: number) => {
    setEditingIndex(index);
    setEditedRow(importedItems[index]);
  };

  /**
   * Handles the click event for saving the edited row.
   * It updates the corresponding row with the modified data and exits edit mode.
   */
  const handleSaveClick = (index: number) => {
    const updatedItems = [...importedItems];
    updatedItems[index] = {
      ...updatedItems[index],
      ...editedRow
    };
    setImportedItems(updatedItems);
    setEditingIndex(null); // Exit edit mode
  };

  /**
 * Handles input changes for editable rows and updates the state.
 *
 * @param {React.ChangeEvent<HTMLInputElement | HTMLSelectElement>} e - The input change event.
 * @param {keyof ImportTableRow} key - The field being updated.
 */
  const handleInputChange = (e: any, key: keyof ImportTableRow) => {
    setEditedRow({ ...editedRow, [key]: e ? e.target ? e.target.value : e.value : "" });
    if (key === 'sensorModel' && e && e.value === "") {
      setIsModalSensorOpen(true);
    }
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

  // Display Toast when error occurs
  useEffect(() => {
    toast.error(errorMessage, {
      position: "top-right",
      autoClose: false,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: true,
      progress: undefined,
      theme: "colored",
      transition: Bounce,
      onClose: () => {
        // This will be triggered when the toast is closed, either by the user or automatically
        setErrorMessage(null);  // Reset error message to null
      },
    });
  }, [errorMessage]);

  // Update the validation boolean
  useEffect(() => {
    const isValid = importedItems.length !== 0 ? true : false;

    // Transfer the validation to the main layout
    setPageValid(isValid);
  }, []);

  // Handle opening the modal with the decoded file content
  const openFileContentModal = (filename: string, content: string) => {
    setFileName(filename);
    setFileContent(content);
    setIsModalFileOpen(true);
  };

  // Handle opening the modal with the decoded file content
  const openFileErrorModal = (fileErrors: DateErrorDetail[]) => {
    setFileErrors(fileErrors);
    setIsModalErrorOpen(true);
  };

  return (
    <div className="flex flex-col space-y-6 p-6">
      {/* Error message */}
      <ToastContainer
        position="top-right"
        autoClose={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss={false}
        draggable
        theme="colored"
        transition={Bounce}
      />
      {/* First Row: Drag-and-Drop Area with button */}
      <div className={`w-full h-40 border-2 border-dashed rounded-lg ${dragging ? 'border-blue-500' : 'border-gray-400'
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
              <th className="border-b p-4 text-left">Erreur(s) </th>
              <th className="border-b p-4 text-left">Éditer</th>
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
                  <tr key={index} className={item.detectedErrors === 'Oui' ? "bg-red-200" : ""}>
                    <td className="border-b p-4 text-blue-600 cursor-pointer underline" onClick={() => openFileContentModal(item.fileName, item.fileContent)}>
                      {item.fileName}
                    </td>

                    {/* Editable depth */}
                    <td className="border-b p-4">
                      {editingIndex === index ? (
                        <input
                          type="number"
                          value={editedRow.profondeur}
                          onChange={(e) => handleInputChange(e, 'profondeur')}
                          className="border rounded px-2 py-1 w-[calc(4vw)]"
                        />
                      ) : (
                        item.profondeur
                      )}
                    </td>
                    <td className="border-b p-4">{item.startDate}</td>
                    <td className="border-b p-4">{item.endDate}</td>

                    {/* Editable timezone */}
                    <td className="border-b p-4">
                      {editingIndex === index ? (
                        <input
                          type="text"
                          value={editedRow.timezone}
                          onChange={(e) => handleInputChange(e, 'timezone')}
                          className="border rounded px-2 py-1 w-[calc(6vw)]"
                        />
                      ) : (
                        item.timezone
                      )}
                    </td>
                    <td className="border-b p-4">{item.parametre}</td>

                    {/* Editable sensorSerialNumber */}
                    <td className="border-b p-4">
                      {editingIndex === index ? (
                        <input
                          type="number"
                          value={editedRow.sensorSerialNumber}
                          onChange={(e) => handleInputChange(e, 'sensorSerialNumber')}
                          className="border rounded px-2 py-1 w-[calc(8vw)]"
                        />
                      ) : (
                        item.sensorSerialNumber
                      )}
                    </td>

                    {/* Editable sensorModel */}
                    <td className="border-b p-4">
                      {editingIndex === index ? (
                        <Select
                          id="select_sensor_model"
                          className="mt-1 block w-[calc(10vw)]"
                          menuPortalTarget={document.body}
                          options={sensorModelOptions}
                          value={sensorModelOptions.find(option => option.value === editedRow.sensorModel)}
                          onChange={(e: any) => handleInputChange(e, 'sensorModel')}
                          placeholder="Sélectionner un modèle..."
                          styles={customSelectStyles}
                          isSearchable
                        />
                      ) : (
                        item.sensorModel
                      )}
                    </td>

                    <td className="border-b p-4">{item.testDeviation}</td>

                    {/* Error display */}
                    {item.detectedErrors === 'Oui' ?
                      <td className="border-b p-4 text-blue-600 cursor-pointer underline" onClick={() => openFileErrorModal(item.fileErrors)}>
                        {item.detectedErrors}
                      </td>
                      : <td className="border-b p-4">{item.detectedErrors}</td>
                    }

                    <td className="border-b p-4 text-center">
                      {editingIndex === index ? (
                        <button className="text-black hover:text-green-700" onClick={() => handleSaveClick(index)}>
                          <CheckIcon className="h-5 w-5" />
                        </button>
                      ) : (
                        <button className="text-black hover:text-blue-700" onClick={() => handleEditClick(index)}>
                          <PencilIcon className="h-5 w-5" />
                        </button>
                      )}
                    </td>

                    <td className="border-b p-4 text-center">
                      <button className="text-black hover:text-red-700" onClick={() => handleDeleteRow(index)}>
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

      {/* Modal to show file content */}
      {isModalFileOpen && (
        <ViewFileContentModal
          setIsModalOpen={setIsModalFileOpen}
          fileContent={fileContent}
          fileName={fileName}
        />
      )}

      {/* Modal to show file errors */}
      {isModalErrorOpen && (
        <ViewFileErrorModal
          setIsModalOpen={setIsModalErrorOpen}
          fileErrors={fileErrors}
        />
      )}

      {/* Sensor model addition modal */}
      {isModalSensorOpen && <AddSensorModal setIsModalSensorOpen={setIsModalSensorOpen} />}

    </div>
  );
}
