// Imports
import { computeFiles } from "./utilsClient";
import { ImportTableRow, DateErrorDetail } from "@/types/import";
import { removeComputedFiles } from "../putDepositFiles";
import { SelectOption } from "@/types/globals";

/**
 * Handles the drag event when a file enters the drop zone.
 * @param {React.DragEvent} e - The drag event.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setDragging - State setter to update the dragging state.
 */
export const handleDragIn = (e: React.DragEvent, setDragging: React.Dispatch<React.SetStateAction<boolean>>) => {
    e.preventDefault();
    setDragging(true);
};

/**
 * Handles the drag event when a file leaves the drop zone.
 * @param {React.DragEvent} e - The drag event.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setDragging - State setter to update the dragging state.
 */
export const handleDragOut = (e: React.DragEvent, setDragging: React.Dispatch<React.SetStateAction<boolean>>) => {
    e.preventDefault();
    setDragging(false);
};

/**
 * Handles the drop event for files.
 * Processes the files dropped into the drop zone, validates, parses and updates the state.
 * @param {React.DragEvent} e - The drop event.
 * @param {string | null} site - The site information.
 * @param {ImportTableRow[]} importedItems - The array of imported table rows.
 * @param {string | null} siteMaxDepth - The maximum depth of the site.
 * @param {string | null} startDate - The start date for measurements.
 * @param {string | null} endDate - The end date for measurements.
 * @param {string | null} startHour - The start hour for measurements.
 * @param {string | null} endHour - The end hour for measurements.
 * @param {string | null} paramCodes - The parameter codes.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setDragging - State setter to update the dragging state.
 * @param {React.Dispatch<React.SetStateAction<number>>} setProgress - State setter to update the import progress.
 * @param {React.Dispatch<React.SetStateAction<ImportTableRow[]>>} setImportedItems - State setter to update the imported items.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorTypeMessage - State setter for type error messages.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorSiteMessage - State setter for site error messages.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorFormatMessage - State setter for format error messages.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorExistMessage - State setter for existence error messages.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorAPIMessage - State setter for API error messages.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setValidMessage - State setter for success messages.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setLoading - State setter to manage loading state.
 */
export const handleDrop = async (
    e: React.DragEvent,
    site: string | null,
    importedItems: ImportTableRow[],
    siteMaxDepth: string | null,
    startDate: string | null,
    endDate: string | null,
    startHour: string | null,
    endHour: string | null,
    paramCodes: string | null,
    setDragging: React.Dispatch<React.SetStateAction<boolean>>,
    setProgress: React.Dispatch<React.SetStateAction<number>>,
    setImportedItems: React.Dispatch<React.SetStateAction<ImportTableRow[]>>,
    setErrorTypeMessage: React.Dispatch<React.SetStateAction<string | null>>,
    setErrorSiteMessage: React.Dispatch<React.SetStateAction<string | null>>,
    setErrorFormatMessage: React.Dispatch<React.SetStateAction<string | null>>,
    setErrorExistMessage: React.Dispatch<React.SetStateAction<string | null>>,
    setErrorAPIMessage: React.Dispatch<React.SetStateAction<string | null>>,
    setValidMessage: React.Dispatch<React.SetStateAction<string | null>>,
    setLoading: React.Dispatch<React.SetStateAction<boolean>>,
) => {
    // Prevent the default behaviour and set loading and dragging states
    e.preventDefault();
    setLoading(true);
    setDragging(false);

    // Extract files from the event and process them
    const files = Array.from(e.dataTransfer.files);
    await computeFiles(
        files, site, importedItems, siteMaxDepth, startDate, endDate, startHour, endHour, paramCodes,
        setProgress, setImportedItems, setErrorTypeMessage, setErrorSiteMessage,
        setErrorFormatMessage, setErrorExistMessage, setErrorAPIMessage, setValidMessage, setLoading);
};

/**
 * Triggers the file input dialog when the import button is clicked.
 */
export const handleImportClick = () => {
    document.getElementById('fileInput')?.click();
};

/**
 * Handles the change event for the manual file input.
 * Validates and parses the selected files.
 * @param {React.ChangeEvent<HTMLInputElement>} e - The change event for the file input.
 * @param {string | null} site - The site information.
 * @param {ImportTableRow[]} importedItems - The array of imported table rows.
 * @param {string | null} siteMaxDepth - The maximum depth of the site.
 * @param {string | null} startDate - The start date for measurements.
 * @param {string | null} endDate - The end date for measurements.
 * @param {string | null} startHour - The start hour for measurements.
 * @param {string | null} endHour - The end hour for measurements.
 * @param {string | null} paramCodes - The parameter codes.
 * @param {React.Dispatch<React.SetStateAction<number>>} setProgress - State setter to update the import progress.
 * @param {React.Dispatch<React.SetStateAction<ImportTableRow[]>>} setImportedItems - State setter to update the imported items.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorTypeMessage - State setter for type error messages.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorSiteMessage - State setter for site error messages.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorFormatMessage - State setter for format error messages.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorExistMessage - State setter for existence error messages.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setErrorAPIMessage - State setter for API error messages.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setValidMessage - State setter for success messages.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setLoading - State setter to manage loading state.
 */
export const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    site: string | null,
    importedItems: ImportTableRow[],
    siteMaxDepth: string | null,
    startDate: string | null,
    endDate: string | null,
    startHour: string | null,
    endHour: string | null,
    paramCodes: string | null,
    setProgress: React.Dispatch<React.SetStateAction<number>>,
    setImportedItems: React.Dispatch<React.SetStateAction<ImportTableRow[]>>,
    setErrorTypeMessage: React.Dispatch<React.SetStateAction<string | null>>,
    setErrorSiteMessage: React.Dispatch<React.SetStateAction<string | null>>,
    setErrorFormatMessage: React.Dispatch<React.SetStateAction<string | null>>,
    setErrorExistMessage: React.Dispatch<React.SetStateAction<string | null>>,
    setErrorAPIMessage: React.Dispatch<React.SetStateAction<string | null>>,
    setValidMessage: React.Dispatch<React.SetStateAction<string | null>>,
    setLoading: React.Dispatch<React.SetStateAction<boolean>>,
) => {
    // Set loading state
    setLoading(true);

    // Extract files from the event and process them
    const files = Array.from(e.target.files || []);
    await computeFiles(
        files, site, importedItems, siteMaxDepth, startDate, endDate, startHour, endHour, paramCodes,
        setProgress, setImportedItems, setErrorTypeMessage, setErrorSiteMessage,
        setErrorFormatMessage, setErrorExistMessage, setErrorAPIMessage, setValidMessage, setLoading);
};

/**
 * Handles the click event when the "Edit" button is pressed.
 * It sets the selected row into an editable mode and stores its data in state.
 * @param {number} index - The index of the row being edited.
 * @param {ImportTableRow[]} importedItems - The array of imported table rows.
 * @param {React.Dispatch<React.SetStateAction<number | null>>} setEditingIndex - State setter for the index of the row being edited.
 * @param {React.Dispatch<React.SetStateAction<Partial<ImportTableRow>>} setEditedRow - State setter for the edited row data.
 */
export const handleEditClick = (
    index: number,
    importedItems: ImportTableRow[],
    setEditingIndex: React.Dispatch<React.SetStateAction<number | null>>,
    setEditedRow: React.Dispatch<React.SetStateAction<Partial<ImportTableRow>>>
) => {
    setEditingIndex(index);
    setEditedRow(importedItems[index]);
};

/**
 * Handles the click event for saving the edited row.
 * Updates the corresponding row with the modified data and exits edit mode.
 * @param {number} index - The index of the row being saved.
 * @param {ImportTableRow[]} importedItems - The array of imported table rows.
 * @param {Partial<ImportTableRow>} editedRow - The edited data for the row.
 * @param {React.Dispatch<React.SetStateAction<ImportTableRow[]>>} setImportedItems - State setter for the imported items.
 * @param {React.Dispatch<React.SetStateAction<number | null>>} setEditingIndex - State setter to exit edit mode.
 */
export const handleSaveClick = (
    index: number,
    importedItems: ImportTableRow[],
    editedRow: Partial<ImportTableRow>,
    setImportedItems: React.Dispatch<React.SetStateAction<ImportTableRow[]>>,
    setEditingIndex: React.Dispatch<React.SetStateAction<number | null>>
) => {
    // If 'En cours de validation' is not in editedRow, add it to the updated row
    const updatedRow = {
        ...importedItems[index],
        ...editedRow
    };

    // Make sure the sensor model is set to 'En cours de validation' if it's not already
    if (editedRow.sensorModel === "En cours de validation" || !updatedRow.sensorModel) {
        updatedRow.sensorModel = "En cours de validation";
    }

    // Update the array with the modified row
    const updatedItems = [...importedItems];
    updatedItems[index] = updatedRow;

    setImportedItems(updatedItems);
    setEditingIndex(null);
};

/**
 * Handles input changes for editable rows and updates the state.
 * @param {React.ChangeEvent<HTMLInputElement | HTMLSelectElement>} e - The input change event.
 * @param {keyof ImportTableRow} key - The field being updated.
 * @param {Partial<ImportTableRow>} editedRow - The current edited row data.
 * @param {React.Dispatch<React.SetStateAction<Partial<ImportTableRow>>} setEditedRow - State setter to update the edited row data.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} [setIsModalOpen] - State setter to manage the creation modal visibility (optional).
 */
export const handleInputChange = (
    e: SelectOption | React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    key: keyof ImportTableRow,
    editedRow: Partial<ImportTableRow>,
    setEditedRow: React.Dispatch<React.SetStateAction<Partial<ImportTableRow>>>,
    setIsModalOpen?: React.Dispatch<React.SetStateAction<boolean>>,
) => {
    // Handle sensor model (react-select)
    if (key === 'sensorModel' && 'value' in e) {
        // If it's a react-select change (SelectOption), use e.value
        setEditedRow({ ...editedRow, [key]: e.value });

        // Open a modal for the sensor model creation 
        if (setIsModalOpen && e.value === "") {
            setIsModalOpen(true);
        }
    // Edit the deviation test checkbox value
    } else if (key === 'testDeviation' && 'target' in e) {
        // Check if it's an HTMLInputElement (checkbox)
        if (e.target instanceof HTMLInputElement && e.target.type === 'checkbox') {
            setEditedRow({ ...editedRow, [key]: e.target.checked });
        }

        if (setIsModalOpen && e.target instanceof HTMLInputElement && e.target.checked) {
            setIsModalOpen(true);
        }
    } else if ('target' in e) {
        // Handle other input types (text inputs, select elements, etc.)
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
            setEditedRow({ ...editedRow, [key]: e.target.value });
        }
    }
};

/**
 * Handles the deletion of a row from the imported items table.
 * @param {number} index - The index of the row to delete.
 * @param {ImportTableRow[]} importedItems - The array of imported table rows.
 * @param {React.Dispatch<React.SetStateAction<ImportTableRow[]>>} setImportedItems - State setter to update the imported items array.
 */
export const handleDeleteRow = async (
    index: number,
    importedItems: ImportTableRow[],
    setImportedItems: React.Dispatch<React.SetStateAction<ImportTableRow[]>>
) => {
    // Get the session date
    const date = sessionStorage.getItem("user_date") ?? "";

    // Remove the related files
    await removeComputedFiles(importedItems[index].fileName, date);

    // Update the imported items
    const newItems = [...importedItems];
    newItems.splice(index, 1);
    setImportedItems(newItems);
};

/**
 * Handles opening the modal with the decoded file content.
 * @param {string} filename - The name of the file being displayed.
 * @param {string} content - The content of the file.
 * @param {string} parameter - The parameter of the row.
 * @param {string} timezone - The timezone of the file.
 * @param {React.Dispatch<React.SetStateAction<string>>} setFileName - State setter for the file name.
 * @param {React.Dispatch<React.SetStateAction<string>>} setFileContent - State setter for the file content.
 * @param {React.Dispatch<React.SetStateAction<string>>} setDataType - State setter for the parameter of the row.
 * @param {React.Dispatch<React.SetStateAction<string>>} setTimeZone - State setter for the timezone of the file.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setIsModalFileOpen - State setter to manage the file content modal visibility.
 */
export const openFileContentModal = (
    filename: string,
    content: string,
    parameter: string,
    timezone: string,
    setFileName: React.Dispatch<React.SetStateAction<string>>,
    setFileContent: React.Dispatch<React.SetStateAction<string>>,
    setDataType: React.Dispatch<React.SetStateAction<string>>,
    setTimeZone: React.Dispatch<React.SetStateAction<string>>,
    setIsModalFileOpen: React.Dispatch<React.SetStateAction<boolean>>
) => {
    setFileName(filename);
    setFileContent(content);
    setDataType(parameter);
    setTimeZone(timezone);
    setIsModalFileOpen(true);
};

/**
 * Handles opening the modal with the decoded file errors.
 * @param {DateErrorDetail[]} fileErrors - The list of errors found in the file.
 * @param {React.Dispatch<React.SetStateAction<DateErrorDetail[]>>} setFileErrors - State setter for the file errors.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setIsModalErrorOpen - State setter to manage the error modal visibility.
 */
export const openFileErrorModal = (
    fileErrors: DateErrorDetail[],
    setFileErrors: React.Dispatch<React.SetStateAction<DateErrorDetail[]>>,
    setIsModalErrorOpen: React.Dispatch<React.SetStateAction<boolean>>
) => {
    setFileErrors(fileErrors);
    setIsModalErrorOpen(true);
};