// Imports
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
const Select = dynamic(() => import('react-select'), { ssr: false });
import { AddStationModalProps } from "@/types/station";
import { customSelectStyles } from '../customStyles';
import { sendEmail } from "@/app/lib/mail";
const MapComponentModal = dynamic(() => import('@/app/ui/mapComponentModal'), { ssr: false });
import { SelectOption } from '@/types/globals';

/**
 * `AddStationModal` is a React functional component that provides a form for adding a new station.
 * The form collects information such as the station's geographic coordinates, first measurement date,
 * activity status, stop date (if applicable), and comments. Upon submission, the component sends an email
 * with the station details.
 * 
 * @component
 * @param {Object} props - The props object for the component.
 * @param {LatLngExpression} props.sitePosition - The initial latitude and longitude of the site.
 * @param {Function} props.setIsModalStationOpen - A function to control the visibility of the modal.
 * 
 * @returns JSX.Element - The rendered component that displays the modal form for adding a new station.
 */
export const AddStationModal: React.FC<AddStationModalProps> = ({ siteCode, sitePosition, setIsModalStationOpen, setValidMessage, setInvalidMessage }) => {

  // State hooks for storing the input values
  const [showError, setShowError] = useState<boolean>(false);
  const [newStationLatitude, setNewStationLatitude] = useState<number | null>(Array.isArray(sitePosition) ? sitePosition[0] : null);
  const [newStationLongitude, setNewStationLongitude] = useState<number | null>(Array.isArray(sitePosition) ? sitePosition[1] : null);
  const [newStationDate, setNewStationDate] = useState<string>("");
  const [newStationActivity, setNewStationActivity] = useState<SelectOption>({ value: "yes", label: "Oui" });
  const [oldStationDate, setOldStationDate] = useState<string>("");
  const [newStationComments, setNewStationComments] = useState<string>("");

  /**
   * Generates the email template to be sent upon successful form submission.
   * 
   * @param {number} [newStationLatitude] - The latitude of the station. 
   * @param {number} [newStationLongitude] - The longitude of the station.
   * @param {string} [newStationDate] - The date of the first measurement.
   * @param {string} [oldStationDate] - The date when the station stopped being active (if applicable).
   * @param {string} [newStationActivity] - The activity status of the station (optional).
   * @param {string} [newStationComments] - Comments provided by the user (optional).
   * @returns {string} - The email template as a string.
   */
  const emailTemplate = (
    newStationLatitude: number,
    newStationLongitude: number,
    newStationDate: string,
    oldStationDate: string,
    newStationActivity?: string,
    newStationComments?: string
  ): string => {
    return `
            Bonjour,

            <p>Une station souhaite être ajoutée à la base de données, voici les informations la concernant :</p>

            <ul>
                <li><b>Code site</b> : ${siteCode}</li>
                <li><b>Latitude de la station en degré décimal</b> : ${newStationLatitude}</li>
                <li><b>Longitude de la station en degré décimal</b> : ${newStationLongitude}</li>
                <li><b>Date de la première mesure sur le station</b> : ${newStationDate}</li>
                <li><b>La station est-elle toujours active ?</b> : ${newStationActivity}</li>
                <li><b>Date d'arrêt de la station</b> : ${oldStationDate}</li>
                <li><b>Commentaire (optionnel)</b> : ${newStationComments}</li>
            </ul>

            <p>Cordialement.
        `;
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg shadow-lg w-[calc(60vw)] max-h-[calc(80vh)] p-6 overflow-auto">

        {/* Modal Header */}
        <div className="flex justify-between items-center border-b pb-3">
          <h3 className="text-xl font-semibold">Ajouter une station théorique</h3>
          <button
            onClick={() => {
              setIsModalStationOpen(false);
              setShowError(false)
            }}
            className="text-gray-400 text-xl hover:text-gray-600"
          >
            ✖
          </button>
        </div>

        {/* Modal Body */}
        <div className="mt-4 flex space-x-8">

          {/* Station data inputs */}
          <div className='w-1/3'>
            {/* Error message if a field is missing */}
            {showError && <div className="mb-6">
              <span className="text-red-500">Veuillez remplir tous les champs obligatoires (*)</span>
            </div>}

            {/* Latitude of the station */}
            <div className='mb-6'>
              <label htmlFor="latitude_new_station" className="block font-medium text-gray-700">
                Latitude de la station en degré décimal <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="latitude_new_station"
                min={-90}
                max={90}
                step={0.00001}
                placeholder='Ex: 43.5473'
                className={`mt-1 block w-full p-2 border-2 rounded-md ${newStationLatitude ? `border-gray-300` : `border-red-500`}`}
                value={newStationLatitude ?? ''}
                onChange={(e) => {
                  // Retrieve the new latitude value
                  const newLatitude = e.target.value ? parseFloat(e.target.value) : null;

                  // Update the displayed latitude
                  setNewStationLatitude(newLatitude);
                }}
              />
            </div>

            {/* Longitude of the station */}
            <div className='mb-6'>
              <label htmlFor="longitude_new_station" className="block font-medium text-gray-700">
                Longitude de la station en degré décimal <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="longitude_new_station"
                min={-180}
                max={180}
                step={0.00001}
                placeholder='Ex: 5.55054'
                className={`mt-1 block w-full p-2 border-2 rounded-md ${newStationLongitude ? `border-gray-300` : `border-red-500`}`}
                value={newStationLongitude ?? ''}
                onChange={(e) => {
                  // Retrieve the new longitude value
                  const newLongitude = e.target.value ? parseFloat(e.target.value) : null;

                  // Update the displayed longitude
                  setNewStationLongitude(newLongitude);
                }}
              />
            </div>

            {/* Date of the first measure */}
            <div className='mb-6'>
              <label htmlFor="date_new_station" className="block font-medium text-gray-700">
                Date de la première mesure sur le station <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="date_new_station"
                className={`mt-1 block w-full p-2 border-2 rounded-md ${newStationDate ? `border-gray-300` : `border-red-500`}`}
                value={newStationDate ? newStationDate : ''}
                onChange={(e) => setNewStationDate(e.target.value)}
              />
            </div>

            {/* Station activity selector */}
            <div className='mb-6'>
              <label htmlFor="new_station_activity" className="block text-gray-700 font-medium">La station est-elle toujours active ?</label>
              <Select
                id="new_station_activity"
                className="mt-1 block w-full"
                value={newStationActivity}
                styles={customSelectStyles}
                options={[
                  { value: "yes", label: "Oui" },
                  { value: "no", label: "Non" }
                ]}
                onChange={(newValue: unknown) => {
                  const selected = newValue as SelectOption;
                  setNewStationActivity(selected);
                }}
              />
            </div>

            {/* Stop date input if station is not active */}
            {newStationActivity.value === "no" && <div className='mb-6'>
              <label htmlFor="new_station_end" className="block text-gray-700 font-medium">
                Date d&apos;arrêt de la station <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="new_station_end"
                className={`mt-1 block w-full p-2 border-2 rounded-md ${oldStationDate ? `border-gray-300` : `border-red-500`}`}
                value={oldStationDate ? oldStationDate : ''}
                onChange={(e) => setOldStationDate(e.target.value)}
              />
            </div>}

            {/* Comments on the new station */}
            <div className='mb-6'>
              <label htmlFor="comments_new_station" className="block font-medium text-gray-700">Commentaire (optionnel)</label>
              <input
                type="text"
                id="comments_new_station"
                className="mt-1 block w-full p-2 border-2 rounded-md"
                value={newStationComments}
                onChange={(e) => setNewStationComments(e.target.value)}
              />
            </div>
          </div>

          {/* Map for the latitude and longitude selection */}
          <div className='w-2/3 sticky pb-4'>
            <MapComponentModal mapLatitude={newStationLatitude} mapLongitude={newStationLongitude} />
          </div>

        </div>

        {/* Modal Footer */}
        <div className="flex flex-col justify-center items-center border-t pt-5">
          <span className="text-red-500 pb-4 text-center">
            ⚠️ Cette étape est essentielle pour la bancarisation. Merci de vérifier l’exactitude de ces données et de préciser suffisamment de décimales !
          </span>
          <button
            onClick={() => {
              if (newStationLatitude && newStationLongitude && newStationDate && (newStationActivity.value === "yes" || (newStationActivity.value === "no" && oldStationDate))) {
                
                // Hide the error message and close the modal
                setShowError(false);
                setIsModalStationOpen(false);

                // Retrieve the user mail
                const userMail = sessionStorage.getItem("user_mail");

                // Send the email
                if (userMail) {
                  sendEmail({
                    email: userMail,
                    sendTo: "thermie-pe-aix@inrae.fr",
                    subject: "Demande d'ajout d'une station théorique",
                    text: emailTemplate(newStationLatitude, newStationLongitude, newStationDate, oldStationDate, newStationActivity.label, newStationComments)
                  })
                  setValidMessage("Nouvelle station ajouté avec succès ! Veuillez attendre que votre station soit en base afin de poursuivre le dépôt des données.");
                } else {
                  setInvalidMessage("Un problème est survenu lors de l'ajout de la nouvelle station. Veuillez vérifier votre email de contact.")
                }

              // Display the error message 
              } else {
                setShowError(true)
              }
            }}
            className="bg-gray-300 text-black text-xl hover:text-white py-3 px-5 rounded-md font-semibold"
          >
            Valider
          </button>
        </div>
      </div>
    </div>
  )
}