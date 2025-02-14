// Imports
import Image from 'next/image';
import { EnvelopeIcon, PhoneIcon } from '@heroicons/react/24/solid';
import { oswald } from '@/app/ui/fonts';
import WelcomePage1 from '@/content/welcomePage1.mdx'
import WelcomePage2 from '@/content/welcomePage2.mdx'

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
  return (
    <div className="flex flex-col pt-8">
      {/* Welcome text section */}
      <div className="flex w-full h-[50vh]">
        {/* Welcome text Presentation 1st column */}
        <div className="flex-1 flex flex-col p-6">
          <h2 className={`${oswald.className} antialiased text-2xl font-semibold text-center pb-8`}>Présentation</h2>
          <div className='overflow-auto'>
            <WelcomePage1 />
          </div>
        </div>
        {/* Welcome text Before you start 2nd column */}
        <div className="flex-1 flex flex-col p-6">
          <h2 className={`${oswald.className} antialiased text-2xl font-semibold text-center pb-8`}>Avant de démarrer</h2>
          <div className='overflow-auto'>
            <WelcomePage2 />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white p-6 border-t border-gray-300 flex justify-between items-center">

        {/* Left - Contact Information */}
        <div className="text-gray-700 flex space-x-3">
          <EnvelopeIcon className="h-5 w-5 text-gray-700" /> {/* Email icon */}
          <p className="font-medium">Email: thermie-pe-aix@inrae.fr</p>
        </div>
        <div className="text-gray-700 flex items-center space-x-3">
          <PhoneIcon className="h-5 w-5 text-gray-700" /> {/* Phone icon */}
          <p className="font-medium">Phone: +33 04 42 66 99 10</p>
        </div>

        {/* Right - Enterprise Logos */}
        <div className="flex space-x-6 justify-end items-center">
          <Image
            src="/logo_LAQ_texte.png"
            alt="Logo LAQ"
            width={150}
            height={150}
            className="float-right"
          />
          <Image 
            src="/ecla.png" 
            alt="ECLA"
            height={60} 
            width={Math.round((985 / 1024) * 60)} // Auto width based on aspect ratio
            style={{ objectFit: "contain" }}
            priority 
          />
          <Image 
            src="/ofb.png" 
            alt="OFB"
            height={60} 
            width={Math.round((800 / 600) * 60)}
            style={{ objectFit: "contain" }}
            priority 
          />
          <Image 
            src="/inrae.png" 
            alt="INRAE"
            height={60} 
            width={Math.round((2560 / 677) * 60)}
            style={{ objectFit: "contain" }}
            priority 
          />
          <Image 
            src="/usmb.png" 
            alt="USMB"
            height={60} 
            width={Math.round((800 / 296) * 60)}
            style={{ objectFit: "contain" }}
            priority 
          />
        </div>
      </footer>
    </div>
  );
}
