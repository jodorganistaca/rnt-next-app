// Imports
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
const Select = dynamic(() => import('react-select'), { ssr: false });
import { AddStationModalProps } from "@/types/import";
import { customSelectStyles } from '../customStyles';
import { sendEmail } from "@/app/lib/mail";
import MapComponentModal from './mapComponentModal';
import { LatLngExpression } from 'leaflet';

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
export const AddStationModal: React.FC<AddStationModalProps> = ({ sitePosition, setIsModalStationOpen }) => {

    // State hooks for storing the input values
    const [showError, setShowError] = useState<boolean>(false);
    const [newStationLatitude, setNewStationLatitude] = useState<number | null>(Array.isArray(sitePosition) ? sitePosition[0] : null);
    const [newStationLongitude, setNewStationLongitude] = useState<number | null>(Array.isArray(sitePosition) ? sitePosition[1] : null);
    const [newStationDate, setNewStationDate] = useState<string>("");
    const [newStationActivity, setNewStationActivity] = useState<any>({value: "yes", label: "Oui"});
    const [oldStationDate, setOldStationDate] = useState<string>("");
    const [newStationComments, setNewStationComments] = useState<string>("");
    const [newStationPosition, setNewStationPosition] = useState<LatLngExpression>(sitePosition);

    /**
     * Generates the email template to be sent upon successful form submission.
     * 
     * @param {number} newStationLatitude - The latitude of the station.
     * @param {number} newStationLongitude - The longitude of the station.
     * @param {string} newStationDate - The date of the first measurement.
     * @param {string} newStationActivity - The activity status of the station.
     * @param {string} oldStationDate - The date when the station stopped being active (if applicable).
     * @param {string} newStationComments - Comments provided by the user.
     * @returns {string} - The email template as a string.
     */
    const emailTemplate = (
        newStationLatitude?: number,
        newStationLongitude?: number,
        newStationDate?: string,
        newStationActivity?: string,
        oldStationDate?: string,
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

                        // Update the latitude position of the marker
                        if (newLatitude && newStationLongitude) {
                            if (Array.isArray(newStationPosition)) {
                              setNewStationPosition([newLatitude, newStationPosition[1]]);
                            }
                        } else {
                          setNewStationPosition(sitePosition);
                        }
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

                      // Update the longitude position of the marker
                      if (newStationLatitude && newLongitude) {
                          if (Array.isArray(newStationPosition)) {
                            setNewStationPosition([newStationPosition[0], newLongitude]);
                          }
                      } else {
                        setNewStationPosition(sitePosition);
                      }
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
                <MapComponentModal position={newStationPosition} />
              </div>

            </div>

            {/* Modal Footer */}
            <div className="flex justify-center items-center border-t pt-5">
                <button 
                    onClick={() => {
                        if (newStationLatitude && newStationLongitude && newStationDate && (newStationActivity.value === "yes" || (newStationActivity.value === "no" && oldStationDate))) {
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