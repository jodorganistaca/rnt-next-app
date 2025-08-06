// Imports
import React, { useState } from "react";
import { AddDeviceModalProps } from "@/types/campagne";
import { sendEmail } from "@/app/lib/mail";
import dynamic from 'next/dynamic';
const MapComponentModal = dynamic(() => import('@/app/ui/mapComponentModal'), { ssr: false });

/**
 * `AddDeviceModal` is a React functional component that provides a modal interface for adding a new device.
 * The form inside the modal allows users to input details such as the device's geographic coordinates (latitude and longitude),
 * and the depth of the device. When the form is completed, an email is sent with the provided details.
 * 
 * @param {object} props - Component properties
 * 
 * @returns JSX.Element - The rendered modal component for adding a new device.
 */
export const AddDeviceModal: React.FC<AddDeviceModalProps> = ({ setNewDeviceCoordinates, setValidMessage, setInvalidMessage }) => {

  // State hooks for storing the input values
  const [showError, setShowError] = useState<boolean>(false);
  const [newDeviceLatitude, setNewDeviceLatitude] = useState<number | null>(null);
  const [newDeviceLongitude, setNewDeviceLongitude] = useState<number | null>(null);
  const [newDeviceDepth, setNewDeviceDepth] = useState<number | null>(null);

  /**
   * Email template function to create the content of the email to be sent when the form is submitted.
   * 
   * @param {string} [site] - The site of the device
   * @param {string} [station] - The station of the device
   * @param {number} [newDeviceLatitude] - The latitude of the device (optional)
   * @param {number} [newDeviceLongitude] - The longitude of the device (optional)
   * @param {number} [newDeviceDepth] - The date of the first measurement (optional)
   * 
   * @returns {string} The formatted email content
   */
  const emailTemplate = (
    site: string,
    station: string,
    newDeviceLatitude: number,
    newDeviceLongitude: number,
    newDeviceDepth: number
  ): string => {
    return `
            Bonjour,

            <p>Un dispositif souhaite être ajouté à la base de données, voici les informations le concernant :</p>

            <ul>
                <li><b>Site du point de repose</b> : ${site}</li>
                <li><b>Station du point de repose</b> : ${station}</li>
                <li><b>Latitude du point de repose</b> : ${newDeviceLatitude}</li>
                <li><b>Longitude du point de repose</b> : ${newDeviceLongitude}</li>
                <li><b>Profondeur du point de repose</b> : ${newDeviceDepth}</li>
            </ul>

            <p>Cordialement.</p>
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

                  // Save the new device latitude
                  sessionStorage.setItem("new_device_latitude", newLatitude ? String(newLatitude) : "");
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

                  // Save the new device longitude
                  sessionStorage.setItem("new_device_longitude", newLongitude ? String(newLongitude) : "");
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
                className={`mt-1 block w-full p-2 border-2 rounded-md  ${newDeviceDepth ? `border-gray-300` : `border-red-500`}`}
                value={newDeviceDepth !== null ? newDeviceDepth : ''}
                onChange={(e) => {
                  setNewDeviceDepth(e.target.value ? Number(e.target.value) : null);
                  sessionStorage.setItem("new_device_depth", e.target.value ? String(e.target.value) : "");
                }}
              />
            </div>

          </div>

          {/* Map for the latitude and longitude selection */}
          <div className='w-2/3 sticky min-h-[calc(50vh)] pb-4'>
            <MapComponentModal mapLatitude={newDeviceLatitude} mapLongitude={newDeviceLongitude} />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-center items-center border-t pt-5">
          <button
            onClick={() => {
              if (newDeviceLatitude && newDeviceLongitude && newDeviceDepth) {

                // Hide the error message
                setShowError(false);

                // Retrieve the session values
                const userMail = sessionStorage.getItem("user_mail");
                const site = sessionStorage.getItem("site");
                const station = sessionStorage.getItem("station");

                // Send the email
                if (userMail && site && station) {
                  sendEmail({
                    email: userMail,
                    sendTo: "thermie-pe-aix@inrae.fr",
                    subject: "Demande d'ajout d'un dispositif",
                    text: emailTemplate(JSON.parse(site).value, JSON.parse(station).value, newDeviceLatitude, newDeviceLongitude, newDeviceDepth)
                  });
                  setValidMessage("Nouveau dispositif ajouté avec succès !");
                } else {
                  setInvalidMessage("Un problème est survenu lors de l'ajout du nouveau dispositif. Veuillez vérifier les informations du site, de la station et de votre email de contact.")
                }
                setNewDeviceCoordinates({ value: "yes", label: "Oui" });
              
              // Display the error message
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