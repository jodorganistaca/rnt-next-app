/**
 * Represents a interlocutor of data with its name and code.
 * 
 * @interface Interlocutor
 * @property {string} nom_inc - The name identifying the interlocutor.
 * @property {string} cd_inc - The code identifying the interlocutor.
 */
export interface Interlocutor {
    nom_inc: string;
    cd_inc: string;
}

/**
 * Props for the AddDeviceModal.
 * 
 * @interface AddDeviceModalProps
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 * @property {Function} setNewDeviceCoordinates - A function that updates the value of the associated dropdown.
 * @property {(message: string | null) => void} setValidMessage - Function to set the toast message for validation feedback. 
 * @property {(message: string | null) => void} setInvalidMessage - Function to set the toast message for invalidation feedback. 
 */
export interface AddDeviceModalProps {
    setNewDeviceCoordinates: (value: any) => void;
    setValidMessage: (message: string | null) => void;
    setInvalidMessage: (message: string | null) => void;
}