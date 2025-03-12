// Imports
import React, { useState } from "react";
import { AddSensorModalProps } from "@/types/import";

/**
 * A modal component for adding a new sensor. It allows the user to input the name of the sensor 
 * and provides validation to ensure that the name field is not empty.
 * 
 * @component AddSensorModal
 * 
 * @param {object} props - The props passed to the modal component.
 * @param {function} props.setIsModalSensorOpen - A function to control the visibility of the modal. 
 * It is used to close the modal when the user submits or cancels.
 * 
 * @returns JSX.Element - The rendered modal component, including a header, body (with input for sensor name), 
 * and footer with a validation button.
 */
export const AddSensorModal: React.FC<AddSensorModalProps> = ({ setIsModalSensorOpen }) => {

    // State hooks for storing the input values
    const [showError, setShowError] = useState<boolean>(false);
    const [newSensorName, setNewSensorName] = useState<string>();

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6">

                {/* Modal Header */}
                <div className="flex justify-between items-center border-b pb-3">
                    <h3 className="text-xl font-semibold">Ajouter un nouveau capteur</h3>
                    <button 
                        onClick={() => {
                            setShowError(false);
                            setIsModalSensorOpen(false)
                        }}
                        className="text-gray-400 text-xl hover:text-gray-600"
                    >
                        ✖
                    </button>
                </div>

                {/* Modal Body */}
                <div className="mt-4">

                    {/* Error message if a field is missing */}
                    {showError && <div className="mb-6">
                        <span className="text-red-500">Veuillez remplir tous les champs obligatoires (*)</span>
                    </div>}

                    {/* Name of the sensor */}
                    <div className='mb-6'>
                        <label htmlFor="name_new_site" className="block font-medium text-gray-700">
                            Nom du capteur <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="name_new_sensor"
                            value={newSensorName}
                            placeholder='Entrer un nom de capteur'
                            className={`mt-1 block w-full p-2 border-2 rounded-md ${newSensorName ? `border-gray-300` : `border-red-500`}`}
                            onChange={(e) => setNewSensorName(e.target.value)}
                        />
                    </div>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-center items-center border-t pt-5">
                    <button 
                        onClick={() => {
                            if (newSensorName) {
                                setShowError(false);
                                setIsModalSensorOpen(false);
                            } else {
                                setShowError(true);
                            }
                        }} 
                        className="bg-gray-300 text-black text-xl hover:text-white py-3 px-5 rounded-md font-semibold"
                    >
                        Valider
                    </button>
                </div>
            </div>
        </div>);
    }
