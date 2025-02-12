// Imports
import Image from 'next/image';
import { roboto } from '@/app/ui/fonts';
import AccueilInfo from '@/content/tab1_welcomePage.mdx'

/**
 * @file AccueilPage.tsx
 * @description This is the homepage of the application. 
 * It displays a centered welcome text and a footer that contains:
 * - Contact information (left side).
 * - Enterprise logos (right side).
 * 
 * @returns {JSX.Element} The homepage with a footer.
 */
export default function AccueilPage() {
  return (
    <div className={`${roboto.className} antialiased flex flex-col min-h-screen pt-8`}>

      {/* Main Content with Fixed Height & Justified Text */}
      <div className="flex-1 h-[80vh] px-8 overflow-auto">
        <div className="mx-auto text-gray-800 leading-relaxed text-justify">
          <AccueilInfo />
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white p-6 border-t border-gray-300 flex justify-between items-center">

        {/* Left - Contact Information */}
        <div className="text-gray-700">
          <p className="font-medium">Contact :</p>
          <p>Email: thermie-pe-aix@inrae.fr</p>
        </div>

        {/* Right - Enterprise Logos */}
        <div className="flex space-x-6 justify-end items-center">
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
