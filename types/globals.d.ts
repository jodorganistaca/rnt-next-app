/**
 * Props for the `UserModal` component.
 * 
 * @interface UserModalProps
 * @property {Function} setIsModalUserOpen - A function that sets the visibility of the modal. 
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 * @property {Function} setIsUserInfoCompleted - A function that sets the completion state of the user information.
 * It takes a boolean value indicating whether the user's information is completed (true) or not (false).
 * @property {boolean} exitHidden - A boolean that determines whether the exit action (close modal) is disabled or not.
 */
export interface UserModalProps {
  setIsModalUserOpen?: (value: boolean) => void;
  setIsUserInfoCompleted?: (value: boolean) => void;
  exitHidden: boolean;
}