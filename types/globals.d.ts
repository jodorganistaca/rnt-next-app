/**
 * Props for the `UserModal` component.
 * 
 * @interface UserModalProps
 * @property {Function} [setIsModalUserOpen] - Optional function that sets the visibility of the modal. 
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 * @property {Function} [setIsUserInfoCompleted] - Optional function that sets the completion state of the user information.
 * It takes a boolean value indicating whether the user's information is completed (true) or not (false).
 * @property {boolean} exitHidden - A boolean that determines whether the exit action (close modal) is disabled or not.
 * @property {boolean} [isEditable] - Optional. A flag to determine if the user can edit the email field.
 */
export interface UserModalProps {
  setIsModalUserOpen?: (value: boolean) => void | null;
  setIsUserInfoCompleted?: (value: boolean) => void | null;
  exitHidden: boolean;
  isEditable?: boolean;
}

/**
 * Represents an option in a select dropdown.
 * 
 * @interface SelectOption
 * @property {string} value - The value associated with the option. Typically used for form submission or identification.
 * @property {string} label - The display label for the option, which is shown to the user in the dropdown.
 */
interface SelectOption {
  value: string;
  label: string;
}

/**
 * Represents the context value for layout-related actions in the app.
 * 
 * This context allows components to update and share the validation state of the page.
 * 
 * @interface LayoutContextType
 * @property {Function} setPageValid - A function to update the page validation state.
 * It takes a boolean `isValid` as a parameter to indicate whether the page is valid or not.
 */
interface LayoutContextType {
  setPageValid: (isValid: boolean) => void;
}

/**
 * Represents a parameter code used in the CSV import process.
 *
 * @interface ParamCode
 * @property {string} value - The value of the parameter code (e.g., sensor type or data identifier).
 */
interface ParamCode {
  value: string;
}

/**
 * Props for the NavigationConfirmModal component, which prompts the user
 * to confirm navigation away from the current page to prevent data loss.
 *
 * @interface NavigationConfirmModalProps
 * @property {Function} onConfirm - Function to call when the user confirms navigation.
 * @property {Function} onCancel - Function to call when the user cancels navigation.
 */
interface NavigationConfirmModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}