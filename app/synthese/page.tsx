'use client'

// Imports
import { FaDownload } from "react-icons/fa";
import { IoIosSend } from "react-icons/io";
import { WarningModal } from "../ui/synthese/warningModal";
import { useEffect, useState } from 'react';
import { downloadFiles } from "../lib/synthese/utils";
import { redirectUser } from "../lib/redirect";
import { useRouter, usePathname } from "next/navigation";
import CircularProgress from '@mui/material/CircularProgress';

/**
 * SynthesePageComponent
 * 
 * This component renders a page with two main sections:
 * 1. A download section where the user can download a report.
 * 2. A button section where the user can send the data for bancarization.
 * 
 * @returns JSX.Element - A React component rendering the page layout.
 */
export default function SynthesePage() {

  // Initialize the state hooks
  const [isModalWarningOpen, setIsModalWarningOpen] = useState<boolean>(false);
  const [site, setSite] = useState<string | null>(null);
  const [loadPage, setLoadPage] = useState(true);

  // Retrieve the current URL
  const router = useRouter();
  const pathname = usePathname();

  // Initialize session data
  useEffect(() => {
    // Retrieve the site name
    if (typeof window !== "undefined") {
      const siteData = sessionStorage.getItem("site");
      setSite(siteData);
    }
  }, []);

  // Restrict the access of the page
  useEffect(() => {
    async function checkAccess() {
      await redirectUser(router, pathname);
      setLoadPage(false);
    }
    checkAccess();
  }, [router, isModalWarningOpen, pathname]);

  const handleDownload = (fileType: string) => {
    if (site) {
      // Ensure the selected site is parsed properly
      const siteSelected = JSON.parse(site).value;
      downloadFiles(siteSelected, fileType);
    }
  };

  return (
    <div>
      {loadPage ?
        <div className="flex justify-center mt-6"><CircularProgress color="inherit" /></div> :
        <div className="flex flex-col h-[calc(50vh)] pt-6">
          {/* Download section */}
          <div className="flex flex-col justify-center items-center flex-grow mb-8 text-center space-x-6">
            <h3 className="text-xl font-semibold mb-6">Téléchargement des résultats</h3>
            <div className="flex justify-center space-x-6">
    
              {/* Validated file(s) */}
              <button
                onClick={() => handleDownload('validated')}
                className="inline-flex items-center bg-gray-200 text-black py-3 px-6 rounded-md font-medium text-lg cursor-pointer hover:bg-gray-300 hover:text-white"
              >
                <FaDownload className="h-5 w-5 mr-2" /> Fichier(s) validé(s)
              </button>
            </div>
          </div>
    
          {/* Send button section */}
          <div className="flex justify-center mt-auto mb-6">
            <button
              className="flex items-center px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-700 z-10"
              onClick={() => { if (setIsModalWarningOpen) { setIsModalWarningOpen(true) } }}
            >
              <IoIosSend className="h-5 w-5 mr-2" /> Envoyer pour bancarisation
            </button>
          </div>
    
          {/* Warning modal */}
          {isModalWarningOpen && <WarningModal setIsModalWarningOpen={setIsModalWarningOpen} />}
        </div>
      }
    </div>
  );
}