// Imports
import React, { useState } from "react";
import { AddSensorModalProps } from "@/types/import";

/**
 * `AddSensorModal` is a React functional component that provides a modal interface for adding a new sensor. 
 * The form inside the modal allows users to input details such as the sensor manufacturer, model, unit, 
 * method and precision with additional comments. 
 * When the form is completed, an email is sent with the provided details.
 * 
 * @component AddSensorModal
 * 
 * @param {object} props - The props passed to the modal component.
 * @param {function} props.setIsModalSensorOpen - A function to control the visibility of the modal. 
 * It is used to close the modal when the user submits or cancels.
 * 
 * @returns JSX.Element - The rendered modal component for adding a new sensor.
 */
export const AddSensorModal: React.FC<AddSensorModalProps> = ({ setIsModalSensorOpen }) => {

    // State hooks for storing the input values
    const [showError, setShowError] = useState<boolean>(false);
    const [sensorManufacturer, setSensorManufacturer] = useState<string>("");
    const [sensorModel, setSensorModel] = useState<string>("");
    const [sensorUnit, setSensorUnit] = useState<string>("");
    const [materialComments, setMaterialComments] = useState<string>("");
    const [sensorMethod, setSensorMethod] = useState<string>("");
    const [sensorPrecision, setSensorPrecision] = useState<string>("");
    const [materialPrecisionComments, setMaterialPrecisionComments] = useState<string>("");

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

                    {/* Manufacturer of the sensor */}
                    <div className='mb-6'>
                        <label htmlFor="sensor_manufacturer" className="block font-medium text-gray-700">
                            Nom du fabriquant du matériel <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="sensor_manufacturer"
                            value={sensorManufacturer}
                            placeholder='ex: ONSET'
                            className={`mt-1 block w-full p-2 border-2 rounded-md ${sensorManufacturer ? `border-gray-300` : `border-red-500`}`}
                            onChange={(e) => setSensorManufacturer(e.target.value)}
                        />
                    </div>

                    {/* Model of the sensor */}
                    <div className='mb-6'>
                        <label htmlFor="sensor_model" className="block font-medium text-gray-700">
                            Modèle du matériel d’analyse <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="sensor_model"
                            value={sensorModel}
                            placeholder='ex : Hobo Water Temp Pro V2'
                            className={`mt-1 block w-full p-2 border-2 rounded-md ${sensorModel ? `border-gray-300` : `border-red-500`}`}
                            onChange={(e) => setSensorModel(e.target.value)}
                        />
                    </div>

                    {/* Code of the measure unit */}
                    <div className='mb-6'>
                        <label htmlFor="sensor_unit" className="block font-medium text-gray-700">
                            Code Sandre de l’unité de mesure <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="sensor_unit"
                            value={sensorUnit}
                            placeholder='Entrer une unité'
                            className={`mt-1 block w-full p-2 border-2 rounded-md ${sensorUnit ? `border-gray-300` : `border-red-500`}`}
                            onChange={(e) => setSensorUnit(e.target.value)}
                        />
                    </div>

                    {/* Comments on the analysis material */}
                    <div className='mb-6'>
                        <label htmlFor="material_comments" className="block font-medium text-gray-700">
                            Commentaire sur le matériel d’analyse (optionnel)
                        </label>
                        <input
                            type="text"
                            id="material_comments"
                            value={materialComments}
                            className={"mt-1 block w-full p-2 border-2 rounded-md"}
                            onChange={(e) => setMaterialComments(e.target.value)}
                        />
                    </div>

                    {/* Code of the measure method */}
                    <div className='mb-6'>
                        <label htmlFor="measure_method" className="block font-medium text-gray-700">
                            Code Sandre de la méthode de la mesure <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="measure_method"
                            value={sensorMethod}
                            placeholder='Entrer une méthode'
                            className={`mt-1 block w-full p-2 border-2 rounded-md ${sensorMethod ? `border-gray-300` : `border-red-500`}`}
                            onChange={(e) => setSensorMethod(e.target.value)}
                        />
                    </div>

                    {/* Precision of the analysis material */}
                    <div className='mb-6'>
                        <label htmlFor="material_precision" className="block font-medium text-gray-700">
                            Précision du matériel d’analyse <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            id="material_precision"
                            value={sensorPrecision}
                            className={`mt-1 block w-full p-2 border-2 rounded-md ${sensorPrecision ? `border-gray-300` : `border-red-500`}`}
                            onChange={(e) => setSensorPrecision(e.target.value)}
                        />
                    </div>

                    {/* Comments on the precision of the analysis material */}
                    <div className='mb-6'>
                        <label htmlFor="material_precision_comments" className="block font-medium text-gray-700">
                            Commentaire sur la précision du matériel d’analyse (optionnel)
                        </label>
                        <input
                            type="text"
                            id="material_precision_comments"
                            value={materialPrecisionComments}
                            className={"mt-1 block w-full p-2 border-2 rounded-md"}
                            onChange={(e) => setMaterialPrecisionComments(e.target.value)}
                        />
                    </div>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-center items-center border-t pt-5">
                    <button 
                        onClick={() => {
                            if (sensorManufacturer && sensorModel && sensorUnit && sensorMethod && sensorPrecision) {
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
