// Imports
import { Bounce, toast } from 'react-toastify';

/**
 * Displays a toast notification with a message based on the provided type (error or success).
 * 
 * This function triggers a toast notification in the top-right corner of the screen with the specified message and type.
 * The toast message will be cleared once the notification is closed.
 * 
 * @param {string | null} message - The message to be displayed in the toast. If null, no message is shown.
 * @param {React.Dispatch<React.SetStateAction<string | null>>} setMessage - The setter function to update the message state.
 * @param {'error' | 'success'} type - The type of toast notification to display. It can be either 'error' or 'success'.
 * 
 * @returns {void} This function does not return anything. It triggers a toast notification.
 */
export const showToast = (
    message: string | null,
    setMessage: React.Dispatch<React.SetStateAction<string | null>>,
    type: 'error' | 'success'
  ) => {
    toast[type](message, {
      containerId: "campagne_toast",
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
        setMessage(null);
      },
    });
  };