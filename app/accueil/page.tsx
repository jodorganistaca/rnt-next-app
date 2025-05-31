'use client'

// Imports
import Image from 'next/image';
import { EnvelopeIcon, PhoneIcon } from '@heroicons/react/24/solid';
import { oswald } from '@/app/ui/fonts';
import WelcomePage1 from '@/content/welcomePage1.mdx'
import WelcomePage2 from '@/content/welcomePage2.mdx'
import { useLayout } from '../layout';
import { useEffect, useState } from 'react';
import { UserModal } from '../ui/header/userModal';
import { loadFromFile, removeFile } from '../lib/import/saveImportsLocally';
import { removeComputedFiles } from '../lib/putDepositFiles';

/**
 * @file AccueilPage.tsx
 * @description 
 * This is the homepage of the application. It displays a welcome section with two main content areas:
 * - "Présentation" (Presentation) which is fetched from the `WelcomePage1.mdx` file.
 * - "Avant de démarrer" (Before you start) which is fetched from the `WelcomePage2.mdx` file.
 * 
 * The page also includes a footer that contains:
 * - Contact information (left side) including email.
 * - Logos of various partner organizations (right side).
 * 
 * The page is designed to be responsive and is structured with Tailwind CSS for styling.
 * 
 * @returns {JSX.Element} 
 * The homepage component consisting of a welcome text section, a footer with contact information and partner logos.
 */
export default function AccueilPage() {

  // Retrieve the validation state hook and validate the page
  const { setPageValid } = useLayout();
  const [userMail, setUserMail] = useState<string | null>(null);
  const [isUserInfoCompleted, setIsUserInfoCompleted] = useState<boolean>(false);

  // Get the user informations if existing in the session storage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const sessionData = {
        "user_mail": setUserMail
      };

      Object.entries(sessionData).forEach(([key, setter]) => {
        const value = sessionStorage.getItem(key);
        setter(value);
      });
    }

    // Get the session date
    const userDate = sessionStorage.getItem("user_date") ?? "";

    // Check for previously imported items if the user went back from the import step
    const resetImportedItems = async () => {
      const existingData = await loadFromFile(userMail+"_"+userDate+"_"+"importedItems.json");

      // Remove the different files if existing
      if (existingData.length !== 0) {
        // Iterate over each file
        existingData.forEach(item => {
          // Remove the qualified computed files
          removeComputedFiles(item.fileName, userDate, "qualified");

          // Remove the validated computed files
          removeComputedFiles(item.fileName, userDate, "validated");
        })

        // Remove the local file afterwards
        await removeFile(userMail+"_"+userDate+"_"+"importedItems.json");
      }
    };
    resetImportedItems();

    // Update the validation boolean
    const isValid = true;

    // Transfer the validation to the main layout
    setPageValid(isValid);
  }, [userMail, setPageValid]); 

  // Update the user informations validation
  useEffect(() => {
    if (userMail) {
      setIsUserInfoCompleted(true);
    }
  }, [userMail]);

  return (
    <div className="flex flex-col">

      {/* User modal */}
      {!isUserInfoCompleted &&
        <UserModal exitHidden={true} setIsUserInfoCompleted={setIsUserInfoCompleted} />}

      {/* Welcome text section */}
      <div className="flex flex-col pb-4 space-x-8 md:flex-row w-full h-auto md:h-[50vh]">

        {/* Welcome text Presentation 1st column */}
        <div className="flex-1 flex flex-col w-1/2">
          <h2 className={`${oswald.className} antialiased text-2xl font-semibold text-center pb-8`}>Présentation</h2>
          <div className="overflow-auto">
            <WelcomePage1 />
          </div>
        </div>

        {/* Welcome text Instructions 2nd column */}
        <div className="flex-1 flex flex-col w-1/2">
          <h2 className={`${oswald.className} antialiased text-2xl font-semibold text-center pb-8`}>Avant de démarrer</h2>
          <div className="overflow-auto">
            <WelcomePage2 />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white pt-4 border-t border-gray-300 flex flex-col sm:flex-row justify-between items-center space-y-6 sm:space-y-0">

        {/* Left - Contact Information */}
        <div className="text-gray-700 flex flex-col sm:flex-row space-x-0 sm:space-x-3 items-center sm:items-start">
          <EnvelopeIcon className="h-5 w-5 text-gray-700" /> {/* Email icon */}
          <p className="font-medium">Email: thermie-pe-aix@inrae.fr</p>
        </div>
        <div className="text-gray-700 flex flex-col sm:flex-row space-x-0 sm:space-x-3 items-center sm:items-start">
          <PhoneIcon className="h-5 w-5 text-gray-700" /> {/* Phone icon */}
          <p className="font-medium">Phone: +33 04 42 66 99 10</p>
        </div>

        {/* Right - Enterprise Logos */}
        <div className="flex flex-wrap sm:space-x-6 justify-center sm:justify-end items-center">
          <Image
            src="/logo_LAQ_texte.png"
            alt="Logo LAQ"
            width={150}
            height={150}
            className="mb-4 sm:mb-0"
          />
          <Image
            src="/ecla.png"
            alt="ECLA"
            height={60}
            width={Math.round((985 / 1024) * 60)} // Auto width based on aspect ratio
            style={{ objectFit: "contain" }}
            priority
            className="mb-4 sm:mb-0"
          />
          <Image
            src="/ofb.png"
            alt="OFB"
            height={60}
            width={Math.round((800 / 600) * 60)}
            style={{ objectFit: "contain" }}
            priority
            className="mb-4 sm:mb-0"
          />
          <Image
            src="/inrae.png"
            alt="INRAE"
            height={60}
            width={Math.round((2560 / 677) * 60)}
            style={{ objectFit: "contain" }}
            priority
            className="mb-4 sm:mb-0"
          />
          <Image
            src="/usmb.png"
            alt="USMB"
            height={60}
            width={Math.round((800 / 296) * 60)}
            style={{ objectFit: "contain" }}
            priority
            className="mb-4 sm:mb-0"
          />
        </div>
      </footer>
    </div>
  );
}
