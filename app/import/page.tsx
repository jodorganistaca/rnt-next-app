'use client'

// Imports
import { CloudArrowDownIcon, TrashIcon, PencilIcon, CheckIcon } from '@heroicons/react/24/solid';
import { ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/24/solid';
import { useState, useEffect, useRef  } from 'react';
import { checkConsistency, showToast } from '../lib/import/utilsClient';
import useFetchData from '../lib/import/fetchData';
import { DateErrorDetail, ImportTableRow } from '@/types/import';
import { ViewFileContentModal } from '@/app/ui/import/fileContentModal';
import { ViewFileErrorModal } from '../ui/import/fileErrorModal';
import { AddSensorModal } from '../ui/import/addSensorModal';
import { AddDeviationTestModal } from '../ui/import/addDeviationTestModal';
import { useLayout } from '../layout';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import dynamic from 'next/dynamic';
const Select = dynamic(() => import('react-select'), { ssr: false });
import { customSelectStyles } from "../ui/customStyles";
import { useRouter, usePathname } from 'next/navigation';
import { CircularProgressWithLabel } from '../ui/import/circularProgress';
import CircularProgress from '@mui/material/CircularProgress';
import {
  handleDragIn, handleDragOut, handleDrop, handleImportClick, handleFileChange,
  handleEditClick, handleSaveClick, handleInputChange, handleDeleteRow,
  openFileContentModal, openFileErrorModal
} from '../lib/import/handleMethods';
import { redirectUser } from '../lib/redirect';
import { loadFromFile } from '../lib/import/saveImportsLocally';
import { SelectOption } from '@/types/globals';

/**
 * `ImportPage` is a component responsible for handling the import and processing of `.txt` files using drag-and-drop or manual file selection.
 * It validates file formats and names, parses the CSV data, and displays the imported data in a table. 
 * The table provides options to edit, delete, or view the data for each imported file.
 * 
 * Key Features:
 * - Drag-and-drop functionality for file uploads, or file selection via a hidden input button.
 * - Supports `.txt` file format with specific naming conventions.
 * - CSV data is parsed and displayed in a table format, with editable fields for depth, timezone, sensor serial number, and sensor model.
 * - Toast notifications for error and success messages, indicating issues such as file errors or successful imports.
 * - Modals to view file content or file errors, and an option to add new sensor models.
 * - Table rows allow for editing and deleting the imported data, with clear error indicators for problematic rows.
 * - Updates the layout with validation status based on imported items.

 * @returns JSX.Element - The rendered import page component containing file import options, a table of imported data, 
 * modals for file content and errors, and toast notifications for status updates.
 */
export default function ImportPage() {

  // Fetch sensors data using the custom hook
  const { sensors, units, methods, isLoading } = useFetchData();

  // Retrieve the current URL
  const router = useRouter();
  const pathname = usePathname();

  // Initialize the session parameters
  const [site, setSite] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [startHour, setStartHour] = useState<string | null>(null);
  const [endHour, setEndHour] = useState<string | null>(null);
  const [siteMaxDepth, setSiteMaxDepth] = useState<string | null>(null);
  const [paramCodes, setParamCodes] = useState<string | null>(null);
  const [userMail, setUserMail] = useState<string | null>(null);
  const [userDate, setUserDate] = useState<string | null>(null);

  // Dynamic variables for the import
  const [importedItems, setImportedItems] = useState<ImportTableRow[]>([]);
  const [dragging, setDragging] = useState<boolean>(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editedRow, setEditedRow] = useState<Partial<ImportTableRow>>({});
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Dynamic variables for the user information
  const [errorTypeMessage, setErrorTypeMessage] = useState<string | null>(null);
  const [errorSiteMessage, setErrorSiteMessage] = useState<string | null>(null);
  const [errorFormatMessage, setErrorFormatMessage] = useState<string | null>(null);
  const [errorExistMessage, setErrorExistMessage] = useState<string | null>(null);
  const [errorAPIMessage, setErrorAPIMessage] = useState<string | null>(null);
  const [validMessage, setValidMessage] = useState<string | null>(null);
  const [invalidMessage, setInvalidMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [loadPage, setLoadPage] = useState(true);

  // Verification of the workflow
  const { setPageValid } = useLayout();

  // State for managing the modals visibility and files content
  const [selectedSensorModel, setSelectedSensorModel] = useState<SelectOption | null>(null);
  const [isModalFileOpen, setIsModalFileOpen] = useState<boolean>(false);
  const [isModalErrorOpen, setIsModalErrorOpen] = useState<boolean>(false);
  const [isModalSensorOpen, setIsModalSensorOpen] = useState<boolean>(false);
  const [isModalDeviationTestOpen, setIsModalDeviationTestOpen] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string>("");
  const [dataType, setDataType] = useState<string>("");
  const [timeZone, setTimeZone] = useState<string>("");
  const [fileContent, setFileContent] = useState<string>("");
  const [fileErrors, setFileErrors] = useState<DateErrorDetail[]>([]);

  // Base URL for API calls, from env or defaults to empty string.
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Options for the sensor model select
  const [sensorModelOptions, setSensorModelOptions] = useState<SelectOption[]>([
    { value: '', label: 'Ajouter un capteur' },
    ...sensors.map(sensor => ({
      value: sensor.name,
      label: sensor.name
    }))
  ]);

  // Sorting handler for 'depth' column only
  const handleSort = () => {
    const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    const sortedItems = [...importedItems].sort((a, b) => {
      const aValue = parseInt(a.profondeur);
      const bValue = parseInt(b.profondeur);
      if (aValue < bValue) return newSortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return newSortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    setImportedItems(sortedItems);
    setSortOrder(newSortOrder);
  };

  // Correspondances of the parameters names and codes
  const parameterDict: { [key: string]: string } = {};
  parameterDict['1301'] = 'Température';
  parameterDict['7520'] = 'Pression';
  parameterDict['1311'] = 'Oxygène dissous';
  parameterDict['1312'] = 'Taux de saturation en oxygène';
  parameterDict['9079'] = 'Intensité lumineuse';
  parameterDict['0000'] = 'Conductivité';

  // Initialize the page
  useEffect(() => {
    // Restrict the access of the page
    async function checkAccess() {
      await redirectUser(router, pathname);
      setLoadPage(false);
    }

    checkAccess();

    // Retrieve the session parameters otherwise
    if (typeof window !== "undefined") {
      const sessionData = {
        "site": setSite,
        "start_day_measure": setStartDate,
        "end_day_measure": setEndDate,
        "start_hour_measure": setStartHour,
        "end_hour_measure": setEndHour,
        "measured_parameters": setParamCodes,
        "site_max_depth": setSiteMaxDepth,
        "user_mail": setUserMail,
        "user_date": setUserDate
      };

      Object.entries(sessionData).forEach(([key, setter]) => {
        const value = sessionStorage.getItem(key);
        setter(value);
      });
    }

    // Check for previously imported items
    const loadSavedData = async () => {
      const existingData = await loadFromFile(userMail + "_" + userDate + "_" + "importedItems.json");

      // Set imported items if existing
      if (existingData.length !== 0) {
        setImportedItems(existingData);
      }
    };

    // Call the async function
    loadSavedData();

  }, [router, pathname, userMail, userDate]); // Dependencies to rerun the effect

  // Update the sensor model options when sensors data is loaded
  useEffect(() => {
    if (sensors && sensors.length > 0) {
      setSensorModelOptions([
        { value: '', label: 'Ajouter un capteur' },
        ...sensors.map(sensor => ({
          value: sensor.name,
          label: sensor.name
        }))
      ]);
    }
  }, [sensors]);

  // Display the toast of the type errors
  useEffect(() => {
    showToast(errorTypeMessage, setErrorTypeMessage, 'error');
  }, [errorTypeMessage]);

  // Display the toast of the site errors
  useEffect(() => {
    showToast(errorSiteMessage, setErrorSiteMessage, 'error');
  }, [errorSiteMessage]);

  // Display the toast of the format errors
  useEffect(() => {
    showToast(errorFormatMessage, setErrorFormatMessage, 'error');
  }, [errorFormatMessage]);

  // Display the toast of the existence errors
  useEffect(() => {
    showToast(errorExistMessage, setErrorExistMessage, 'error');
  }, [errorExistMessage]);

  // Display the toast of the API errors
  useEffect(() => {
    showToast(errorAPIMessage, setErrorAPIMessage, 'error');
  }, [errorAPIMessage]);

  // Display the toast of the successful imports
  useEffect(() => {
    showToast(validMessage, setValidMessage, 'success');
  }, [validMessage]);

  // Show toast when invalidMessage changes
  useEffect(() => {
    if (invalidMessage) {
      showToast(invalidMessage, setInvalidMessage, 'error');
    }
  }, [invalidMessage]);

  // Update the validation boolean
  useEffect(() => {
    // Reset the warning toast
    toast.dismiss({ containerId: "user_error" });

    // Compute the conditions : consistency, no missing fields and presence of inputs
    const noEmptyValues = importedItems.every(item =>
      Object.values(item).every(value => value !== "")
    );
    const sameValues = checkConsistency(importedItems);
    const isValid = (importedItems.length !== 0 && noEmptyValues && sameValues) ? true : false;

    // Open a toast for the missing fields
    if (!noEmptyValues && importedItems.length > 0) {
      toast["warning"](
        "Des champs sont manquants, veuillez les compléter dans le tableau" +
        " en modifiant les cases en rouge pour continuer.", {
        containerId: "user_error",
        position: "top-center",
        autoClose: false,
        hideProgressBar: true,
        pauseOnHover: false,
        progress: undefined,
        theme: "colored",
        transition: Bounce,
      });
    }

    // Open a toast for the inconsistent fields
    if (!sameValues && importedItems.length > 0) {
      toast["warning"](
        "Des champs du même nom de fichier ont des valeurs hétérogènes" +
        " (profondeur, numéro de série ou modèle de capteur). " +
        "Veuillez corriger le problème pour continuer.", {
        containerId: "user_error",
        position: "top-center",
        autoClose: false,
        hideProgressBar: true,
        pauseOnHover: false,
        progress: undefined,
        theme: "colored",
        transition: Bounce,
      });
    }
    console.log('[useEffect] Imported items changed:', importedItems.length);
    // Transfer the validation to the main layout and save the status of the page to the session storage
    setPageValid(isValid);
    sessionStorage.setItem("import_valid", JSON.stringify(isValid));

    // Save the imported items into a local file if the imported items changed
    // Debounced save logic
    if (importedItems.length !== 0 && userMail && userDate) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current); // cancel previous timer
      }

      saveTimeoutRef.current = setTimeout(() => {
        console.log("[Debounced Save] Saving imported items...");
        const filename = `${userMail}_${userDate}_importedItems.json`;

        fetch(`${basePath}/api/saveImportData`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: importedItems, filename }),
        })
          .then(async res => {
            if (!res.ok) {
              const errorText = await res.text();
              console.error("Error saving imported items:", errorText);
            } else {
              const result = await res.json();
              console.log("Imported items saved to:", result.path);
            }
          })
          .catch(err => {
            console.error("Fetch error while saving imported items:", err);
          });
      }, 1000); // delay (ms) after last change
    }

    // Optional: cleanup on unmount
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [importedItems, userMail, userDate, setPageValid]);

  return (
    <div>
      {loadPage ?
        <div className="flex justify-center mt-6"><CircularProgress color="inherit" /></div> :
        <div>
          <div className="flex flex-col space-y-6 p-6">
            {/* Error message for the import */}
            <ToastContainer
              containerId={"import_error"}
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

            {/* Error message for the user modification */}
            <ToastContainer
              containerId={"user_error"}
              position="top-center"
              autoClose={false}
              newestOnTop={false}
              rtl={false}
              pauseOnFocusLoss={false}
              theme="colored"
              transition={Bounce}
            />

            {/* First Row: Drag-and-Drop Area with button */}
            <div className={`w-full h-40 border-2 border-dashed rounded-lg ${dragging ? 'border-blue-500' : 'border-gray-400'
              } flex items-center`}
              onDragOver={(e) => handleDragIn(e, setDragging)}
              onDragLeave={(e) => handleDragOut(e, setDragging)}
              onDrop={(e) => handleDrop(
                e, site, importedItems, siteMaxDepth, startDate, endDate, startHour, endHour, paramCodes,
                setDragging, setProgress, setImportedItems, setErrorTypeMessage, setErrorSiteMessage,
                setErrorFormatMessage, setErrorExistMessage, setErrorAPIMessage, setValidMessage, setLoading
              )}>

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
                  onChange={(e) => handleFileChange(
                    e, site, importedItems, siteMaxDepth, startDate, endDate, startHour, endHour, paramCodes,
                    setProgress, setImportedItems, setErrorTypeMessage, setErrorSiteMessage, setErrorFormatMessage,
                    setErrorExistMessage, setErrorAPIMessage, setValidMessage, setLoading
                  )}
                />
              </div>

              {/* Drag-and-Drop Text */}
              <div className='w-full h-40 flex justify-center items-center absolute left-1/2 transform -translate-x-1/2 z-0'>
                <p className="text-gray-700 italic">
                  {importedItems.length === 0
                    ? "Veuillez charger un ou plusieurs fichiers (.txt ou .csv)"
                    : `${importedItems.length} fichier${importedItems.length > 1 ? 's' : ''} chargé${importedItems.length > 1 ? 's' : ''}`}
                </p>
              </div>

            </div>

            {/* Second Row: Table with Imported Items */}
            <div className="overflow-auto max-h-[calc(50vh)]">
              <table className="min-w-full table-auto border-collapse">

                {/* Header of the table */}
                <thead className="sticky top-0 bg-white shadow">
                  <tr>
                    <th className="border-b p-4 text-left">Nom de fichier</th>
                    <th className="border-b p-4 text-left">Station</th>
                    <th
                      className="border-b p-4 text-left cursor-pointer"
                      onClick={handleSort}
                    >
                      Emplacement du capteur (m)
                      {(sortOrder === 'asc' ? (
                        <ChevronUpIcon className="inline h-5 w-5 ml-2 text-gray-500" />
                      ) : (
                        <ChevronDownIcon className="inline h-5 w-5 ml-2 text-gray-500" />
                      ))}
                    </th>
                    <th className="border-b p-4 text-left">Caractéristique de l’emplacement</th>
                    <th className="border-b p-4 text-left">Date et heure de début</th>
                    <th className="border-b p-4 text-left">Date et heure de fin</th>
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
                      <td colSpan={14} className="p-10 text-center italic"><CircularProgressWithLabel value={progress} /></td>
                    </tr>
                  </tbody> :
                  <tbody>
                    {importedItems.length === 0 ? (
                      <tr>
                        <td colSpan={14} className="p-4 text-center italic">Aucun fichier importé</td>
                      </tr>
                    ) : (
                      importedItems.map((item, index) => (
                        <tr key={index} className="odd:bg-gray-100 text-sm">

                          {/* File name */}
                          <td
                            className="border-b p-4 text-blue-600 hover:text-blue-400 hover:underline transition-all duration-300 cursor-pointer"
                            onClick={() => {
                              openFileContentModal(
                                item.fileName, item.fileContent, item.parametre, item.timezone,
                                setFileName, setFileContent, setDataType, setTimeZone, setIsModalFileOpen
                              )
                            }}
                          >
                            {item.fileName}
                          </td>

                          {/* Station name */}
                          <td className="border-b p-4">{item.fileName.split(/_/)[0]}</td>

                          {/* Editable depth */}
                          <td className={`border-b p-4 ${item.profondeur === "" ? "bg-red-200 text-red-600" : ""}`}>
                            {(editingIndex === index && editedRow.profondeur !== null) ? (
                              <input
                                type="number"
                                value={editedRow.profondeur}
                                min={siteMaxDepth ? siteMaxDepth : ""}
                                onChange={(e) => handleInputChange(e, 'profondeur', editedRow, setEditedRow)}
                                className="border rounded px-2 py-1 w-[calc(4vw)]"
                              />
                            ) : (item.profondeur === "" ? "N/A" : item.profondeur)
                            }
                          </td>

                          {/* Sensor position characteristic */}
                          <td className="border-b p-4">
                            {
                              item.fileName.split(/_/)[1].split(/\.(txt|csv)$/)[0].endsWith('f')
                                ? 'Cote'
                                : 'Profondeur'
                            }
                          </td>

                          {/* Start date */}
                          <td className="border-b p-4">{item.startDate}</td>

                          {/* End date */}
                          <td className="border-b p-4">{item.endDate}</td>

                          {/* Editable timezone */}
                          <td className="border-b p-4">{item.timezone}</td>

                          {/* Display the selected parameters */}
                          <td className="border-b p-4">{parameterDict[item.parametre]}</td>

                          {/* Editable sensorSerialNumber */}
                          <td className={`border-b p-4 ${item.sensorSerialNumber === "" ? "bg-red-200 text-red-600" : ""}`}>
                            {editingIndex === index ? (
                              <input
                                type="text"
                                value={editedRow.sensorSerialNumber}
                                onChange={(e) => handleInputChange(e, 'sensorSerialNumber', editedRow, setEditedRow)}
                                className="border rounded px-2 py-1 w-[calc(8vw)]"
                              />
                            ) : (item.sensorSerialNumber === "" ? "N/A" : item.sensorSerialNumber)}
                          </td>

                          {/* Editable sensorModel */}
                          <td className={`border-b p-4 ${item.sensorModel === "" ? "bg-red-200 text-red-600" : ""}`}>
                            {editingIndex === index ? (
                              <Select
                                id="select_sensor_model"
                                className="mt-1 block w-[calc(10vw)]"
                                menuPortalTarget={document.body}
                                options={sensorModelOptions}
                                value={selectedSensorModel}
                                // value={sensorModelOptions.find(option => option.value === editedRow.sensorModel)}
                                onChange={(newValue: unknown) => {
                                  const selected = newValue as SelectOption;
                                  setSelectedSensorModel(selected);
                                  handleInputChange(selected, 'sensorModel', editedRow, setEditedRow, setIsModalSensorOpen);
                                }}
                                placeholder="Sélectionner un modèle..."
                                styles={customSelectStyles}
                                isSearchable
                              />
                            ) : (item.sensorModel === "" ? "N/A" : item.sensorModel)}
                          </td>

                          {/* Editable checkbox for the deviation test */}
                          <td className="border-b p-4 text-center">
                            <input
                              type="checkbox"
                              id="checkbox_deviation"
                              className="mt-1"
                              disabled={editingIndex === index ? false : true}
                              checked={editingIndex === index ? editedRow.testDeviation : item.testDeviation}
                              onChange={(newValue: unknown) => {
                                const selected = newValue as React.ChangeEvent<HTMLInputElement | HTMLSelectElement>;
                                handleInputChange(selected, 'testDeviation', editedRow, setEditedRow, setIsModalDeviationTestOpen);
                              }}
                            />
                          </td>

                          {/* Error display */}
                          {item.detectedErrors === 'Oui' ?
                            <td
                              className="border-b p-4 text-blue-600 hover:text-blue-400 hover:underline transition-all duration-300 cursor-pointer"
                              onClick={() => {
                                openFileErrorModal(item.fileErrors, setFileErrors, setIsModalErrorOpen)
                              }}
                            >
                              {item.detectedErrors}
                            </td>
                            : <td className="border-b p-4">{item.detectedErrors}</td>
                          }

                          {/* Edition icon */}
                          <td className="border-b p-4 text-center">
                            {editingIndex === index ? (
                              <button
                                className="text-black hover:text-green-700"
                                onClick={() => handleSaveClick(index, importedItems, editedRow, setImportedItems, setEditingIndex)}
                              >
                                <CheckIcon className="h-5 w-5" />
                              </button>
                            ) : (
                              <button
                                className="text-black hover:text-blue-700"
                                onClick={() => handleEditClick(index, importedItems, setEditingIndex, setEditedRow)}
                              >
                                <PencilIcon className="h-5 w-5" />
                              </button>
                            )}
                          </td>

                          {/* Deletion icon */}
                          <td className="border-b p-4 text-center">
                            <button
                              className="text-black hover:text-red-700"
                              onClick={() => handleDeleteRow(index, importedItems, setImportedItems)}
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

          {/* Modal to show file content */}
          {isModalFileOpen && (
            <ViewFileContentModal
              setIsModalOpen={setIsModalFileOpen}
              fileContent={fileContent}
              fileName={fileName}
              dataType={dataType}
              timeZone={timeZone}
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
          {isModalSensorOpen && (
            <AddSensorModal
              setIsModalSensorOpen={setIsModalSensorOpen}
              setSensorModelOptions={setSensorModelOptions}
              setSelectedSensorModel={setSelectedSensorModel}
              setValidMessage={setValidMessage}
              setInvalidMessage={setInvalidMessage}
              updateEditedRow={(newVal) => {
                setEditedRow((prev) => ({ ...prev, sensorModel: newVal }));
              }}
              units={units}
              methods={methods}
              isLoading={isLoading}
              onCancel={() => setSelectedSensorModel(null)}
            />
          )}

          {/* Deviance test addition modal */}
          {isModalDeviationTestOpen &&
            <AddDeviationTestModal
              setIsModalDeviationTestOpen={setIsModalDeviationTestOpen}
              setEditedRow={setEditedRow}
              editedRow={editedRow}
              setImportedItems={setImportedItems}
            />
          }
        </div>
      }
    </div>
  );
}
