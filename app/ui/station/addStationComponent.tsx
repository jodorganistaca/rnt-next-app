// Imports
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
const Select = dynamic(() => import('react-select'), { ssr: false });
import { AddStationComponentProps } from "@/types/global";
import { customSelectStyles } from '../customStyles';
import { sendEmail } from "@/app/lib/mail";

/**
 * AddStationComponent is a form used to add a new station. It collects information such as the station's
 * geographic coordinates, the date of the first measurement, its activity status, and comments.
 * The component also sends an email upon successful form submission.
 * 
 * @component
 * @param {AddStationComponentProps} props - The props object, which includes the function to close the modal.
 */
export const AddStationComponent: React.FC<AddStationComponentProps> = ({ setIsModalStationOpen }) => {

    // State hooks for storing the input values
    const [showError, setShowError] = useState<boolean>(false);
    const [newStationLatitude, setNewStationLatitude] = useState<number>();
    const [newStationLongitude, setNewStationLongitude] = useState<number>();
    const [newStationDate, setNewStationDate] = useState<Date>();
    const [newStationActivity, setNewStationActivity] = useState<any>({value: "yes", label: "Oui"});
    const [oldStationDate, setOldStationDate] = useState<Date>();
    const [newStationComments, setNewStationComments] = useState<string>();

    /**
     * Generates the email template to be sent upon successful form submission.
     * 
     * @param {number} newStationLatitude - The latitude of the station.
     * @param {number} newStationLongitude - The longitude of the station.
     * @param {Date} newStationDate - The date of the first measurement.
     * @param {string} newStationActivity - The activity status of the station.
     * @param {Date} oldStationDate - The date when the station stopped being active (if applicable).
     * @param {string} newStationComments - Comments provided by the user.
     * @returns {string} - The email template as a string.
     */
    const emailTemplate = (
        newStationLatitude?: number,
        newStationLongitude?: number,
        newStationDate?: Date,
        newStationActivity?: string,
        oldStationDate?: Date,
        newStationComments?: string
      ): string => {
        return `
            Bonjour,

            <p>Voici les informations concernant la station que vous avez ajouté :

            <ul>
                <li><b>Latitude de la station en degré décimal</b> : ${newStationLatitude ?? 'Non renseigné'}</li>
                <li><b>Longitude de la station en degré décimal</b> : ${newStationLongitude ?? 'Non renseigné'}</li>
                <li><b>Date de la première mesure sur le station</b> : ${newStationDate ?? 'Non renseigné'}</li>
                <li><b>La station est-elle toujours active ?</b> : ${newStationActivity ?? 'Non renseigné'}</li>
                <li><b>Date d'arrêt de la station</b> : ${oldStationDate ?? 'Non renseigné'}</li>
                <li><b>Commentaire (optionnel)</b> : ${newStationComments ?? 'Non renseigné'}</li>
            </ul>

            <p>N'hésitez pas à nous contacter si vous avez besoin de plus d'informations.

            <p>Cordialement,
            <p>INRAE
        `;
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">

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
            <div className="mt-4">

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
                    className={`mt-1 block w-full p-2 border-2 rounded-md ${newStationLatitude ? `border-gray-300` : `border-red-500`}`}
                    value={newStationLatitude ?? ''}
                    onChange={(e) => setNewStationLatitude(parseFloat(e.target.value))}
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
                  className={`mt-1 block w-full p-2 border-2 rounded-md ${newStationLongitude ? `border-gray-300` : `border-red-500`}`}
                  value={newStationLongitude ?? ''}
                  onChange={(e) => setNewStationLongitude(parseFloat(e.target.value))}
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
                  value={newStationDate ? newStationDate.toISOString() : ''}
                  onChange={(e) => setNewStationDate(new Date(e.target.value))}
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
                    {value: "yes", label: "Oui"},
                    {value: "no", label: "Non"}
                  ]}
                  onChange={(selected: any) => setNewStationActivity(selected)}
                />
              </div>

              {/* Stop date input if station is not active */}
              {newStationActivity.value === "no" && <div className='mb-6'>
                <label htmlFor="new_station_end" className="block text-gray-700 font-medium">
                  Date d'arrêt de la station <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  id="new_station_end"
                  className={`mt-1 block w-full p-2 border-2 rounded-md ${oldStationDate ? `border-gray-300` : `border-red-500`}`}
                  value={oldStationDate ? oldStationDate.toISOString() : ''}
                  onChange={(e) => setOldStationDate(new Date(e.target.value))}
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

            {/* Modal Footer */}
            <div className="flex justify-center items-center border-t pt-5">
                <button 
                    onClick={() => {
                        if (newStationLatitude && newStationLongitude && newStationDate && newStationActivity && oldStationDate && newStationComments) {
                          setIsModalStationOpen(false);
                          sendEmail({
                              email: "alexandre.vergnaud@inrae.fr",
                              sendTo: "alexandre.vergnaud@inrae.fr",
                              subject: "Demande d'ajout d'une station théorique",
                              text: emailTemplate(newStationLatitude, newStationLongitude, newStationDate, newStationActivity.label, oldStationDate, newStationComments)
                          })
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