// Imports
import { IoIosWarning } from "react-icons/io";
import { WarningModalProps } from "@/types/synthese";

/**
 * A modal component to warn the user before the end of the application
 * 
 * @component WarningModal
 * 
 * @returns JSX.Element - The rendered modal component
 */
export const WarningModal: React.FC<WarningModalProps> = ({ setIsModalWarningOpen }) => {

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6">

                {/* Modal Header */}
                <div className="flex flex-col border-b pb-3">
                    <div className="flex justify-between items-center pb-3">
                        <IoIosWarning className="h-8 w-8 mr-2" />
                        <h3 className="text-xl font-semibold">
                            Message d'avertissement
                        </h3>
                        <button
                            className="text-gray-400 text-xl hover:text-gray-600"
                            onClick={() => {if (setIsModalWarningOpen) {setIsModalWarningOpen(false)}}}
                        >
                            ✖
                        </button>
                    </div>

                    {/* Warning message */}
                    <p className="text-gray-700">
                        Êtes-vous sûr de vouloir continuer ? Cette action est définitive.
                    </p>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-center items-center border-t pt-5">
                    <button
                        className="bg-gray-300 text-black text-xl hover:text-white py-3 px-5 rounded-md font-semibold"
                    >
                        Valider
                    </button>
                </div>
            </div>
        </div>
    );
}