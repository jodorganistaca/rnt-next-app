// Imports
import React, { useState } from "react";
import { AddDeviceModalProps } from "@/types/campagne";
import { sendEmail } from "@/app/lib/mail";
import MapComponentModal from "../mapComponentModal";
import { LatLngExpression } from 'leaflet';

/**
 * `AddDeviceModal` is a React functional component that provides a modal interface for adding a new device.
 * The form inside the modal allows users to input details such as the device's geographic coordinates (latitude and longitude),
 * and the depth of the device. When the form is completed, an email is sent with the provided details.
 * 
 * @param {object} props - Component properties
 * @param {function} props.setIsModalSiteOpen - A function to control the visibility of the modal. 
 * This function is called with a boolean value indicating whether the modal should be open or closed.
 * @param {function} props.setNewDeviceCoordinates - A function to control the value of the coordinates choice in the Campagne page.
 * 
 * @returns JSX.Element - The rendered modal component for adding a new device.
 */
export const AddDeviceModal: React.FC<AddDeviceModalProps> = ({ setIsModalDeviceOpen, setNewDeviceCoordinates }) => {

    // State hooks for storing the input values
    const [showError, setShowError] = useState<boolean>(false);
    const [newDeviceLatitude, setNewDeviceLatitude] = useState<number | null>(null);
    const [newDeviceLongitude, setNewDeviceLongitude] = useState<number | null>(null);
    const [newDeviceDepth, setNewDeviceDepth] = useState<number | null>(null);
    const [newDevicePosition, setNewDevicePosition] = useState<LatLngExpression | null>(null);

    /**
     * Email template function to create the content of the email to be sent when the form is submitted.
     * 
     * @param {number} [newDeviceLatitude] - The latitude of the device (optional)
     * @param {number} [newDeviceLongitude] - The longitude of the device (optional)
     * @param {number} [newDeviceDepth] - The date of the first measurement (optional)
     * 
     * @returns {string} The formatted email content
     */
    const emailTemplate = (
        newDeviceLatitude?: number,
        newDeviceLongitude?: number,
        newDeviceDepth?: number
    ): string => {
        return `
            Bonjour,

            <p>Voici les informations concernant le dispositif que vous avez ajouté :</p>

            <ul>
                <li><b>Latitude du point de repose</b> : ${newDeviceLatitude ?? 'Non renseigné'}</li>
                <li><b>Longitude du point de repose</b> : ${newDeviceLongitude ?? 'Non renseigné'}</li>
                <li><b>Profondeur du point de repose</b> : ${newDeviceDepth ?? 'Non renseigné'}</li>
            </ul>

            <p>N'hésitez pas à nous contacter si vous avez besoin de plus d'informations.</p>

            <p>Cordialement,</p>
            <p>INRAE</p>
        `;
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg shadow-lg w-[calc(60vw)] max-h-[calc(80vh)] p-6 overflow-auto">

                {/* Modal Header */}
                <div className="flex justify-between items-center border-b pb-3">
                    <h3 className="text-xl font-semibold">Ajouter un nouveau dispositif</h3>
                    <button
                        onClick={() => {
                            setShowError(false);
                            setIsModalDeviceOpen(false);
                            setNewDeviceCoordinates({ value: "yes", label: "Oui" })
                        }}
                        className="text-gray-400 text-xl hover:text-gray-600"
                    >
                        ✖
                    </button>
                </div>

                {/* Modal Body */}
                <div className="mt-4 flex space-x-8">

                    {/* Site data inputs */}
                    <div className='w-1/3 pb-4 flex flex-col justify-center'>
                        {/* Error message if a field is missing */}
                        {showError && <div className="mb-6">
                            <span className="text-red-500">Veuillez remplir tous les champs obligatoires (*)</span>
                        </div>}

                        {/* Latitude of the new device */}
                        <div className="mb-6">
                            <label htmlFor="new_device_latitude" className="block font-medium text-gray-700">Latitude du point de repose</label>
                            <input
                                type="number"
                                id="new_device_latitude"
                                className={`mt-1 block w-full p-2 border-2 rounded-md ${newDeviceLatitude ? `border-gray-300` : `border-red-500`}`}
                                value={newDeviceLatitude !== null ? newDeviceLatitude : ''}
                                step={0.00001}
                                min={-90}
                                max={90}
                                onChange={(e) => {
                                    // Retrieve the new latitude value
                                    const newLatitude = e.target.value ? parseFloat(e.target.value) : null;

                                    // Update the displayed latitude
                                    setNewDeviceLatitude(newLatitude);

                                    if (newLatitude && newDeviceLongitude) {
                                        setNewDevicePosition([newLatitude, newDeviceLongitude]);
                                    } else {
                                        setNewDevicePosition(null);
                                    }
                                }}
                            />
                        </div>

                        {/* Longitude of the new device */}
                        <div className="mb-6">
                            <label htmlFor="new_device_longitude" className="block font-medium text-gray-700">Longitude du point de repose</label>
                            <input
                                type="number"
                                id="new_device_longitude"
                                className={`mt-1 block w-full p-2 border-2 rounded-md ${newDeviceLongitude ? `border-gray-300` : `border-red-500`}`}
                                value={newDeviceLongitude !== null ? newDeviceLongitude : ''}
                                step={0.00001}
                                min={-180}
                                max={180}
                                onChange={(e) => {
                                    // Retrieve the new longitude value
                                    const newLongitude = e.target.value ? parseFloat(e.target.value) : null;

                                    // Update the displayed longitude
                                    setNewDeviceLongitude(newLongitude);

                                    if (newDeviceLatitude && newLongitude) {
                                        setNewDevicePosition([newDeviceLatitude, newLongitude]);
                                    } else {
                                        setNewDevicePosition(null);
                                    }
                                }}
                            />
                        </div>

                        {/* Depth of the new device */}
                        <div>
                            <label htmlFor="new_device_depth" className="block font-medium text-gray-700">Profondeur du point de repose (m)</label>
                            <input
                                type="number"
                                id="new_device_depth"
                                step={0.1}
                                className="mt-1 block w-full p-2 border-gray-300 border-2 rounded-md"
                                value={newDeviceDepth !== null ? newDeviceDepth : ''}
                                onChange={(e) => setNewDeviceDepth(e.target.value ? Number(e.target.value) : null)}
                            />
                        </div>

                    </div>

                    {/* Map for the latitude and longitude selection */}
                    <div className='w-2/3 sticky min-h-[calc(50vh)] pb-4'>
                        <MapComponentModal position={newDevicePosition} />
                    </div>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-center items-center border-t pt-5">
                    <button
                        onClick={() => {
                            if (newDeviceLatitude && newDeviceLongitude && newDeviceDepth) {
                                setShowError(false);
                                setIsModalDeviceOpen(false);
                                sendEmail({
                                    email: "alexandre.vergnaud@inrae.fr",
                                    sendTo: "thermie-pe-aix@inrae.fr",
                                    subject: "Demande d'ajout d'un dispositif",
                                    text: emailTemplate(newDeviceLatitude, newDeviceLongitude, newDeviceDepth)
                                });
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