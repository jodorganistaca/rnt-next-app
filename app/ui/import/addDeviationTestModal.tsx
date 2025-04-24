// Imports
import React, { useState } from "react";
import { AddDeviationTestModalProps } from "@/types/import";

/**
 * `AddDeviationTestModal` is a React functional component that provides a modal interface for adding a new deviation test. 
 * The form inside the modal allows users to input the date and the value of the test.
 * When the form is completed, an email is sent with the provided details.
 * 
 * @component AddDeviationTestModal
 * 
 * @param {object} props - The props passed to the modal component.
 * @param {function} props.setIsModalDeviationTestOpen - A function to control the visibility of the modal. 
 * It is used to close the modal when the user submits or cancels.
 * @param {function} props.setEditedRow - A function to edit the selected import row values.
 * @param {function} props.editedRow - The selected row for edition.
 * 
 * @returns JSX.Element - The rendered modal component for adding a deviation test.
 */
export const AddDeviationTestModal: React.FC<AddDeviationTestModalProps> = ({ setIsModalDeviationTestOpen, setEditedRow, editedRow }) => {

    // State hooks for storing the input values
    const [showError, setShowError] = useState<boolean>(false);
    const [testDate, setTestDate] = useState<string>(
        editedRow['testDeviationValues'] 
        ? editedRow.testDeviationValues.date.toString() 
        : ""
    );
    const [testValue, setTestValue] = useState<string>(
        editedRow['testDeviationValues'] 
        ? editedRow.testDeviationValues.value.toString()
        : ""
    );

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6">

                {/* Modal Header */}
                <div className="flex flex-col border-b pb-3">
                    <div className="flex justify-between items-center pb-3">
                        <h3 className="text-xl font-semibold">Ajouter un nouveau test de déviance</h3>
                        <button
                            onClick={() => {
                                setShowError(false);
                                setIsModalDeviationTestOpen(false);
                                setEditedRow({ ...editedRow, ['testDeviation']: false })
                            }}
                            className="text-gray-400 text-xl hover:text-gray-600"
                        >
                            ✖
                        </button>
                    </div>
                    <p className="text-gray-700 italic">
                        Renseignez la date et la valeur du test de déviance.
                        Exemple : pour une valeur observée du capteur de 14,2° et une valeur attendue de 13,2° la valeur de la déviance est 1.
                    </p>
                </div>

                {/* Modal Body */}
                <div className="mt-4">

                    {/* Error message if a field is missing */}
                    {showError && <div className="mb-6">
                        <span className="text-red-500">Veuillez remplir tous les champs obligatoires (*)</span>
                    </div>}

                    {/* Date of the deviation test */}
                    <div className='mb-6'>
                        <label htmlFor="test_date" className="block font-medium text-gray-700">
                            Date du test <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="date"
                            id="test_date"
                            value={testDate ?? ''}
                            className={`mt-1 block w-full p-2 border-2 rounded-md ${testDate ? `border-gray-300` : `border-red-500`}`}
                            onChange={(e) => setTestDate(e.target.value)}
                        />
                    </div>

                    {/* Value of the deviation test */}
                    <div className='mb-6'>
                        <label htmlFor="test_value" className="block font-medium text-gray-700">
                            Valeur de la déviance <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            id="test_value"
                            value={testValue ?? ''}
                            step={1}
                            className={`mt-1 block w-full p-2 border-2 rounded-md ${testValue ? `border-gray-300` : `border-red-500`}`}
                            onChange={(e) => setTestValue(e.target.value)}
                        />
                    </div>
                </div>

                {/* Modal Footer */}
                <div className="flex flex-col justify-center items-center border-t pt-5">
                    <span className="text-red-500 pb-4 text-center">
                        ⚠️ Vérifiez l&apos;exactitude des données saisies.
                    </span>
                    <button
                        onClick={() => {
                            if (testDate && testValue) {
                                setShowError(false);
                                setIsModalDeviationTestOpen(false);
                                setEditedRow({ ...editedRow, ['testDeviationValues']: {
                                    date: testDate,
                                    value: testValue
                                }})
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
