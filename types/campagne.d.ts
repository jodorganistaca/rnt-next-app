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
 * @property {Function} setIsModalDeviceOpen - A function that sets the visibility of the modal. 
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 */
export interface AddDeviceModalProps {
    setIsModalDeviceOpen: (value: boolean) => void;
  }