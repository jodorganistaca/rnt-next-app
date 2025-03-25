// Imports
import React, { useState, useEffect } from "react";
import { UserModalProps } from "@/types/globals";

/**
 * A modal component for the user informations. It allows the user to input his first and last names, 
 * his structure and his email address and provides validation to ensure that the name field is not empty.
 * 
 * @component UserModal
 * 
 * @param {object} props - The props passed to the modal component.
 * @param {function} props.setIsModalUserOpen - A function to control the visibility of the modal. 
 * It is used to close the modal when the user submits or cancels.
 * @param {boolean} props.exitDisabled - A boolean allowing or not the user to quit the modal.
 * 
 * @returns JSX.Element - The rendered modal component, including a header, body, 
 * and footer with a validation button.
 */
export const UserModal: React.FC<UserModalProps> = ({ setIsModalUserOpen=null, setIsUserInfoCompleted=null, exitHidden }) => {

    // State hooks for storing the input values
    const [showError, setShowError] = useState<boolean>(false);
    const [userFirstName, setUserFirstName] = useState<string | null>(null);
    const [userLastName, setUserLastName] = useState<string | null>(null);
    const [userStructure, setUserStructure] = useState<string | null>(null);
    const [userMail, setUserMail] = useState<string | null>(null);

    // Get the user informations if existing in the session storage
    useEffect(() => {
        if (typeof window !== "undefined") {
            const sessionData = {
                "user_first_name": setUserFirstName,
                "user_last_name": setUserLastName,
                "user_structure": setUserStructure,
                "user_mail": setUserMail
            };

            Object.entries(sessionData).forEach(([key, setter]) => {
                const value = sessionStorage.getItem(key);
                setter(value);
            });
        }
    }, []);

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6">

                {/* Modal Header */}
                <div className="flex flex-col border-b pb-3">
                    <div className="flex justify-between items-center pb-3">
                        <h3 className="text-xl font-semibold">
                            {exitHidden ? "Bienvenue dans l'application de dépôt/contrôle" : "Vos informations personnelles"}
                        </h3>
                        <button
                            hidden={exitHidden}
                            onClick={() => {if (setIsModalUserOpen) {setIsModalUserOpen(false)}}}
                            className="text-gray-400 text-xl hover:text-gray-600"
                        >
                            ✖
                        </button>
                    </div>
                    <p hidden={!exitHidden} className="text-gray-700 italic">
                        Veuillez rentrer vos informations personnelles afin de pouvoir commencer à déposer vos données. 
                        Ces données serviront à vous contacter en retour en cas de questions ou de demandes d'ajout de sites, 
                        stations ou capteurs dans la base de données.
                    </p>
                </div>

                {/* Modal Body */}
                <div className="mt-4">

                    {/* Error message if a field is missing */}
                    {showError && <div className="mb-6">
                        <span className="text-red-500">Veuillez remplir tous les champs obligatoires (*)</span>
                    </div>}

                    {/* Last name of the user */}
                    <div className='mb-6'>
                        <label htmlFor="user_last_name" className="block font-medium text-gray-700">
                            Nom <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="user_last_name"
                            value={userLastName ? userLastName : ""}
                            placeholder='Entrer votre nom...'
                            className={`mt-1 block w-full p-2 border-2 rounded-md ${userLastName ? `border-gray-300` : `border-red-500`}`}
                            onChange={(e) => setUserLastName(e.target.value)}
                        />
                    </div>

                    {/* First name of the user */}
                    <div className='mb-6'>
                        <label htmlFor="user_first_name" className="block font-medium text-gray-700">
                            Prénom <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="user_first_name"
                            value={userFirstName ? userFirstName : ""}
                            placeholder='Entrer votre prénom...'
                            className={`mt-1 block w-full p-2 border-2 rounded-md ${userFirstName ? `border-gray-300` : `border-red-500`}`}
                            onChange={(e) => setUserFirstName(e.target.value)}
                        />
                    </div>

                    {/* Structure of the user */}
                    <div className='mb-6'>
                        <label htmlFor="user_structure" className="block font-medium text-gray-700">
                            Nom de votre structure <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="user_structure"
                            value={userStructure ? userStructure : ""}
                            placeholder='Entrer votre nom de structure...'
                            className={`mt-1 block w-full p-2 border-2 rounded-md ${userStructure ? `border-gray-300` : `border-red-500`}`}
                            onChange={(e) => setUserStructure(e.target.value)}
                        />
                    </div>

                    {/* Mail of the user */}
                    <div className='mb-6'>
                        <label htmlFor="user_mail" className="block font-medium text-gray-700">
                            Mail <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="user_mail"
                            value={userMail ? userMail : ""}
                            placeholder='Ex: dupont@gmail.com'
                            className={`mt-1 block w-full p-2 border-2 rounded-md ${userMail ? `border-gray-300` : `border-red-500`}`}
                            onChange={(e) => setUserMail(e.target.value)}
                        />
                    </div>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-center items-center border-t pt-5">
                    <button
                        onClick={() => {
                            if (userFirstName && userLastName && userStructure && userMail) {
                                // Updates the user information in the session storage
                                sessionStorage.setItem("user_first_name", userFirstName);
                                sessionStorage.setItem("user_last_name", userLastName);
                                sessionStorage.setItem("user_structure", userStructure);
                                sessionStorage.setItem("user_mail", userMail);

                                // Close the modal
                                setShowError(false);
                                if (setIsModalUserOpen) {
                                    setIsModalUserOpen(false);
                                }
                                if (setIsUserInfoCompleted) {
                                    setIsUserInfoCompleted(true);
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
        </div>
    );
}