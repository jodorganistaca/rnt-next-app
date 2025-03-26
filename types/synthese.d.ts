/**
 * Props for the `WarningModal` component.
 * 
 * @interface WarningModalProps
 * @property {Function} setIsModalWarningOpen - A function that sets the visibility of the modal. 
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 */
export interface WarningModalProps {
    setIsModalWarningOpen: (value: boolean) => void;
}
