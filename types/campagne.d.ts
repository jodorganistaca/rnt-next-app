/**
 * Represents a interlocutor of data with its name and code.
 * 
 * @interface Interlocutor
 * @property {string} nom_int - The name identifying the interlocutor.
 * @property {string} cd_int - The code identifying the interlocutor.
 */
export interface Interlocutor {
    nom_inc: string;
    cd_inc: string;
}

/**
 * Represents a producer of data with its name and code.
 *
 * @interface Producer
 * @property {string} nom_int - The name identifying the producer.
 * @property {string} cd_int - The code identifying the producer.
 */
export interface Producer {
    nom_int: string;
    cd_int: string;
}

/**
 * Props for the AddDeviceModal.
 * 
 * @interface AddDeviceModalProps
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 * @property {Function} setNewDeviceCoordinates - A function that updates the value of the associated dropdown.
 */
export interface AddDeviceModalProps {
    setNewDeviceCoordinates: (value: any) => void;
}