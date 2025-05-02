// Imports
import { IoIosWarning } from "react-icons/io";
import { WarningModalProps } from "@/types/synthese";
import { handleGeneratePdf, resetUserSession } from "@/app/lib/synthese/utils";
import { useEffect, useState } from "react";

/**
 * A modal component that warns the user before proceeding with an irreversible action.
 * It also generates and saves a PDF report containing session data.
 * 
 * This component reads session storage, formats the data, and triggers a PDF generation
 * when the user confirms the action.
 * 
 * @component WarningModal
 * 
 * @param {Object} props - The props for the component.
 * @param {Function} props.setIsModalWarningOpen - A function to toggle the visibility of the modal.
 * 
 * @returns {JSX.Element} The rendered modal component.
 */
export const WarningModal: React.FC<WarningModalProps> = ({ setIsModalWarningOpen }) => {

    // Initialize the variables
    const [sessionData, setSessionData] = useState<{ [key: string]: string } | null>(null);

    // Get the session variables and format them for the report
    useEffect(() => {
        const tempSessionData: { [key: string]: string } = {};
        for (let i = 0; i < sessionStorage.length; i++) {
            const key = sessionStorage.key(i);
            if (key) {
                const value = sessionStorage.getItem(key);
                if (value) {
                    if ([
                        "parametre_mesure", "producteur_mesure", "interlocuteur", 
                        "site", "station", "acces_donnees"
                    ].includes(key)) {
                        const jsonValue = JSON.parse(value);
                        if (typeof jsonValue === 'object') {
                            switch (key) {
                                // Special format for the site : CODE - DESCRIPTION
                                case 'site':
                                    tempSessionData[key] = `${jsonValue.value} - ${jsonValue.label}`;
                                    break;
                                
                                // Special format for the parameters
                                case 'parametre_mesure':
                                    const formatted_parameters = jsonValue.map(
                                        (p: { [key: string]: string}) => p.label
                                    ).join("; ");
                                    tempSessionData[key] = formatted_parameters;
                                    break;
    
                                // Other selected parameters
                                default:
                                    tempSessionData[key] = jsonValue.label;
                                    break;
                            }
                        } else {
                            tempSessionData[key] = jsonValue;
                        }
                    } else {
                        tempSessionData[key] = value;
                    }
                }
            }
        }
    
        // Custom the user date
        if ("user_date" in tempSessionData) {
            const userYear = tempSessionData["user_date"].substring(0, 4);
            const userMonth = tempSessionData["user_date"].substring(4, 6);
            const userDay = tempSessionData["user_date"].substring(6, 8);
            tempSessionData["user_date_readable"] = `${userDay}/${userMonth}/${userYear}`
        }

        // Set the sessionData variable
        setSessionData(tempSessionData);
    }, [])

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6">

                {/* Modal Header */}
                <div className="flex flex-col border-b pb-3">
                    <div className="flex justify-between items-center pb-3">
                        <IoIosWarning className="h-8 w-8 mr-2" />
                        <h3 className="text-xl font-semibold">
                            Message d&apos;avertissement
                        </h3>
                        <button
                            className="text-gray-400 text-xl hover:text-gray-600"
                            onClick={() => { if (setIsModalWarningOpen) { setIsModalWarningOpen(false) } }}
                        >
                            ✖
                        </button>
                    </div>

                    {/* Warning message */}
                    <p className="text-gray-700">
                        Êtes-vous sûr de vouloir continuer ? Cette action est définitive.
                    </p>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-center items-center border-t pt-5">
                    <button
                        className="bg-gray-300 text-black text-xl hover:text-white py-3 px-5 rounded-md font-semibold"
                        onClick={async () => {
                            if (sessionData) {
                                await handleGeneratePdf(sessionData);
                                await resetUserSession(sessionData['user_mail'], sessionData['user_date'], sessionData["site"].split(" - ")[0]);
                            };
                            setIsModalWarningOpen(false);
                        }}
                        disabled={sessionData ? false : true}
                    >
                        Valider
                    </button>
                </div>
            </div>
        </div>
    );
}