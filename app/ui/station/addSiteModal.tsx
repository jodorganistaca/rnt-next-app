// Imports
import React, { useState } from "react";
import { AddSiteModalProps } from "@/types/import";
import { sendEmail } from "@/app/lib/mail";
import MapComponentModal from '../mapComponentModal';
import { LatLngExpression } from 'leaflet';

/**
 * `AddSiteModal` is a React functional component that provides a modal interface for adding a new site. 
 * The form inside the modal allows users to input details such as the site name, code, Sandre code, 
 * geographic coordinates (latitude and longitude), and the date of the first measurement. 
 * When the form is completed, an email is sent with the provided details.
 * 
 * The modal includes the following features:
 * - Input fields for site information (name, code, Sandre code, latitude, longitude, date)
 * - A map interface for selecting the site's geographic coordinates
 * - Validation of required fields before submitting the form
 * - Sending an email with the site details when the form is valid
 * 
 * @param {object} props - Component properties
 * @param {function} props.setIsModalSiteOpen - A function to control the visibility of the modal. 
 * This function is called with a boolean value indicating whether the modal should be open or closed.
 * 
 * @returns JSX.Element - The rendered modal component for adding a new site.
 */
export const AddSiteModal: React.FC<AddSiteModalProps> = ({ setIsModalSiteOpen }) => {

    // State hooks for storing the input values
    const [showError, setShowError] = useState<boolean>(false);
    const [newSiteName, setNewSiteName] = useState<string>("");
    const [newSiteCode, setNewSiteCode] = useState<string>("");
    const [newSiteSandre, setNewSiteSandre] = useState<string>();
    const [newSiteLatitude, setNewSiteLatitude] = useState<number | null>(null);
    const [newSiteLongitude, setNewSiteLongitude] = useState<number | null>(null);
    const [newSiteDate, setNewSiteDate] = useState<string>("");
    const [newSitePosition, setNewSitePosition] = useState<LatLngExpression | null>(null);

    /**
     * Email template function to create the content of the email to be sent when the form is submitted.
     * 
     * @param {string} [newSiteName] - The name of the site (optional)
     * @param {string} [newSiteCode] - The code of the site (optional)
     * @param {string} [newSiteSandre] - The Sandre code of the site (optional)
     * @param {number} [newSiteLatitude] - The latitude of the site (optional)
     * @param {number} [newSiteLongitude] - The longitude of the site (optional)
     * @param {string} [newSiteDate] - The date of the first measurement (optional)
     * 
     * @returns {string} The formatted email content
     */
    const emailTemplate = (
        newSiteName?: string,
        newSiteCode?: string,
        newSiteSandre?: string,
        newSiteLatitude?: number,
        newSiteLongitude?: number,
        newSiteDate?: string
      ): string => {
        return `
            Bonjour,

            <p>
                Je souhaiterais ajouter un capteur à la base de données afin de pouvoir déposer mes données.<br>
                Voici les informations associées : 
            </p>

            <ul>
                <li><b>Nom du plan d'eau (selon Carthage 2017)</b> : ${newSiteName ?? 'Non renseigné'}</li>
                <li><b>Code du site</b> : ${newSiteCode ?? 'Non renseigné'}</li>
                <li><b>Code Sandre du plan d'eau</b> : ${newSiteSandre ?? 'Non renseigné'}</li>
                <li><b>Latitude du centroïde du site (en degré décimal)</b> : ${newSiteLatitude ?? 'Non renseigné'}</li>
                <li><b>Longitude du centroïde du site (en degré décimal)</b> : ${newSiteLongitude ?? 'Non renseigné'}</li>
                <li><b>Longitude du centroïde du site (en degré décimal)</b> : ${newSiteLongitude ?? 'Non renseigné'}</li>
                <li><b>Date de la première mesure sur le site</b> : ${newSiteDate ?? 'Non renseigné'}</li>
            </ul>

            <p>N'hésitez pas à me contacter si vous avez besoin de plus d'informations.

            <p>Cordialement,</p>
            <p>
                ${sessionStorage.getItem("user_first_name")} ${sessionStorage.getItem("user_last_name")}<br>
                ${sessionStorage.getItem("user_structure")}
            </p>
        `;
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg shadow-lg w-[calc(60vw)] max-h-[calc(80vh)] p-6 overflow-auto">

                {/* Modal Header */}
                <div className="flex justify-between items-center border-b pb-3">
                    <h3 className="text-xl font-semibold">Ajouter un nouveau site</h3>
                    <button 
                        onClick={() => {
                            setShowError(false);
                            setIsModalSiteOpen(false)
                        }}
                        className="text-gray-400 text-xl hover:text-gray-600"
                    >
                        ✖
                    </button>
                </div>

                {/* Modal Body */}
                <div className="mt-4 flex space-x-8">
                    
                    {/* Site data inputs */}
                    <div className='w-1/3'>
                        {/* Error message if a field is missing */}
                        {showError && <div className="mb-6">
                            <span className="text-red-500">Veuillez remplir tous les champs obligatoires (*)</span>
                        </div>}

                        {/* Name of the site */}
                        <div className='mb-6'>
                            <label htmlFor="name_new_site" className="block font-medium text-gray-700">
                                Nom du plan d'eau (selon Carthage 2017) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                id="name_new_site"
                                value={newSiteName}
                                placeholder='Ex: Bimont (lac du )'
                                className={`mt-1 block w-full p-2 border-2 rounded-md ${newSiteName ? `border-gray-300` : `border-red-500`}`}
                                onChange={(e) => setNewSiteName(e.target.value)}
                            />
                        </div>

                        {/* Code of the site */}
                        <div className='mb-6'>
                            <label htmlFor="code_new_site" className="block font-medium text-gray-700">
                                Code du site tel qu'il apparaît dans les noms de fichiers <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                id="code_new_site"
                                placeholder='Ex: BIM13'
                                className={`mt-1 block w-full p-2 border-2 rounded-md ${newSiteCode ? `border-gray-300` : `border-red-500`}`}
                                value={newSiteCode}
                                onChange={(e) => setNewSiteCode(e.target.value)}
                            />
                        </div>

                        {/* SANDRE code of the site */}
                        <div className='mb-6'>
                            <label htmlFor="sandre_new_site" className="block font-medium text-gray-700">
                                Code Sandre du plan d'eau <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                id="sandre_new_site"
                                placeholder="En l'absence de code Sandre, saisissez -1"
                                className={`mt-1 block w-full p-2 border-2 rounded-md ${newSiteSandre ? `border-gray-300` : `border-red-500`}`}
                                value={newSiteSandre}
                                onChange={(e) => setNewSiteSandre(e.target.value)}
                            />
                        </div>

                        {/* Latitude of the site */}
                        <div className='mb-6'>
                            <label htmlFor="latitude_new_site" className="block font-medium text-gray-700">
                                Latitude du centroïde du site en degré décimal <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                id="latitude_new_site"
                                min={-90}
                                max={90}
                                step={0.00001}
                                placeholder='Ex: 43.5473'
                                className={`mt-1 block w-full p-2 border-2 rounded-md ${newSiteLatitude ? `border-gray-300` : `border-red-500`}`}
                                value={newSiteLatitude ?? ''}
                                onChange={(e) => {
                                    // Retrieve the new latitude value
                                    const newLatitude = e.target.value ? parseFloat(e.target.value) : null;

                                    // Update the displayed latitude
                                    setNewSiteLatitude(newLatitude);

                                    // Update the latitude position of the marker
                                    if (newLatitude && newSiteLongitude) {
                                        if (Array.isArray(newSitePosition)) {
                                            setNewSitePosition([newLatitude, newSitePosition[1]]);
                                        } else {
                                            setNewSitePosition([newLatitude, newSiteLongitude]);
                                        }
                                    } else {
                                        setNewSitePosition(null);
                                    }
                                }}
                            />
                        </div>

                        {/* Longitude of the site */}
                        <div className='mb-6'>
                            <label htmlFor="longitude_new_site" className="block font-medium text-gray-700">
                                Longitude du centroïde du site en degré décimal <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                id="longitude_new_site"
                                min={-180}
                                max={180}
                                step={0.00001}
                                placeholder='Ex: 5.55054'
                                className={`mt-1 block w-full p-2 border-2 rounded-md ${newSiteLongitude ? `border-gray-300` : `border-red-500`}`}
                                value={newSiteLongitude ?? ''}
                                onChange={(e) => {
                                    // Retrieve the new longitude value
                                    const newLongitude = e.target.value ? parseFloat(e.target.value) : null;

                                    // Update the displayed longitude
                                    setNewSiteLongitude(newLongitude);

                                    // Update the longitude position of the marker
                                    if (newSiteLatitude && newLongitude) {
                                        if (Array.isArray(newSitePosition)) {
                                            setNewSitePosition([newSitePosition[0], newLongitude]);
                                        } else {
                                            setNewSitePosition([newSiteLatitude, newLongitude]);
                                        }
                                    } else {
                                        setNewSitePosition(null);
                                    }
                                }}
                            />
                        </div>

                        {/* Date of the first measure */}
                        <div className='mb-6'>
                            <label htmlFor="date_new_site" className="block font-medium text-gray-700">
                                Date de la première mesure sur le site <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                id="date_new_site"
                                className={`mt-1 block w-full p-2 border-2 rounded-md ${newSiteDate ? `border-gray-300` : `border-red-500`}`}
                                value={newSiteDate ? newSiteDate : ''}
                                onChange={(e) => setNewSiteDate(e.target.value)}
                            />
                        </div>
                    </div>
                            
                    {/* Map for the latitude and longitude selection */}
                    <div className='w-2/3 sticky pb-4'>
                        <MapComponentModal position={newSitePosition} />
                    </div>
                </div>

                {/* Modal Footer */}
                <div className="flex flex-col justify-center items-center border-t pt-5">
                    <span className="text-red-500 pb-4 text-center">
                        ⚠️ Cette étape est essentielle pour la bancarisation. Merci de vérifier l’exactitude de ces données et de préciser suffisamment de décimales !
                    </span>
                    <button 
                        onClick={() => {
                            if (newSiteName && newSiteCode && newSiteSandre && newSiteLatitude && newSiteLongitude && newSiteDate){
                                setShowError(false);
                                setIsModalSiteOpen(false);
                                const userMail = sessionStorage.getItem("user_mail");
                                if (userMail) {
                                    sendEmail({
                                        email: userMail,
                                        sendTo: "thermie-pe-aix@inrae.fr",
                                        subject: "Demande d'ajout d'un site",
                                        text: emailTemplate(newSiteName, newSiteCode, newSiteSandre, newSiteLatitude, newSiteLongitude, newSiteDate)
                                    })
                                }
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