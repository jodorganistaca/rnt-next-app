// Imports

import { NavigationConfirmModalProps } from "@/types/globals";
import { IoIosWarning } from "react-icons/io";

/**
 * A modal component that warns the user about potential data loss when navigating away.
 *
 * Displays a confirmation dialog with two options: OK to proceed with navigation,
 * and Annuler to cancel and stay on the current page.
 *
 * @component NavigationConfirmModal
 * 
 * @param {NavigationConfirmModalProps} props - Props for the confirmation modal
 * @returns {JSX.Element} The rendered confirmation modal
 */
export const NavigationConfirmModal: React.FC<NavigationConfirmModalProps> = ({ onConfirm, onCancel }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6">

        {/* Modal Header */}
        <div className="flex flex-col border-b pb-3">
          <div className="flex justify-between items-center pb-3">
            <IoIosWarning className="h-8 w-8 mr-2 text-yellow-600" />
            <h3 className="text-xl font-semibold text-yellow-700">
              Attention
            </h3>
            <button
              className="text-gray-400 text-xl hover:text-gray-600"
              onClick={onCancel}
            >
              ✖
            </button>
          </div>

          {/* Warning Message */}
          <p className="text-gray-700">
            Des données non enregistrées peuvent être perdues. Êtes-vous sûr de vouloir quitter cette page ?
          </p>
        </div>

        {/* Modal Footer Buttons */}
        <div className="flex justify-end gap-4 border-t pt-5">
          <button
            className="bg-gray-300 hover:bg-gray-400 text-black font-semibold py-2 px-4 rounded-md"
            onClick={onCancel}
          >
            Annuler
          </button>
          <button
            className="bg-black hover:bg-gray-800 text-white font-semibold py-2 px-4 rounded-md"
            onClick={onConfirm}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};