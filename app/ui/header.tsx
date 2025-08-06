'use client';

// Imports
import { useState, useEffect } from 'react';
import { InformationCircleIcon } from '@heroicons/react/24/solid';
import { BiSolidUserCircle } from "react-icons/bi";
import { usePathname } from 'next/navigation';
import { oswald } from '@/app/ui/fonts';
import { UserModal } from './header/userModal';
import AccueilInfo from '@/content/accueil.mdx';
import StationInfo from '@/content/station.mdx';
import CampagneInfo from '@/content/campagne.mdx';
import ImportInfo from '@/content/import.mdx';
import QualificationInfo from '@/content/qualification.mdx';
import ValidationInfo from '@/content/validation.mdx';
import SyntheseInfo from '@/content/synthese.mdx';

/**
 * Header component used at the top of each page in the application.
 *
 * Features:
 * - Displays a dynamic title based on the current route pathname.
 * - Contains two buttons: one for opening a modal with contextual MDX help content,
 *   and one for opening a user information modal.
 * - Conditionally enables or disables edit functionality depending on the route.
 *
 * Behavior:
 * - Extracts the last segment of the current pathname as a slug to determine the context.
 * - Fetches and displays corresponding MDX help content when the info modal is opened.
 * - Uses `mdxContentMap` to associate routes with specific MDX components.
 *
 * State:
 * - `isModalInfoOpen`: Controls visibility of the info modal.
 * - `isModalUserOpen`: Controls visibility of the user modal.
 * - `isEditable`: Determines if the current page supports editing.
 * - `ModalContent`: Stores the MDX component to render in the info modal.
 *
 * Dependencies:
 * - Next.js `usePathname` hook for routing.
 * - React icons `InformationCircleIcon` and `BiSolidUserCircle`.
 * - Tailwind CSS for layout and styling.
 *
 * @returns {JSX.Element} Header bar component with dynamic title and modals.
 */
export default function Header() {

  // Get the current pathname
  const pathname = usePathname() || 'Title';

  // Initialize the state hooks
  const [isModalInfoOpen, setIsModalInfoOpen] = useState<boolean>(false);
  const [isModalUserOpen, setIsModalUserOpen] = useState<boolean>(false);
  const [isEditable, setIsEditable] = useState<boolean>(true);

  // Store the MDX component to render
  const [ModalContent, setModalContent] = useState<React.ElementType | null>(null);

  // Define a type for the valid slugs (pathnames)
  type Slug = 'accueil' | 'station' | 'campagne' | 'import' | 'qualification' | 'validation' | 'synthese';

  // Update the information modal
  useEffect(() => {

    // Map of slugs to their corresponding MDX content components
    const mdxContentMap: Record<Slug, React.ElementType> = {
      accueil: AccueilInfo,
      station: StationInfo,
      campagne: CampagneInfo,
      import: ImportInfo,
      qualification: QualificationInfo,
      validation: ValidationInfo,
      synthese: SyntheseInfo
    };

    // Get pathname (slug part)
    const slug = pathname.split('/').pop() as Slug;

    // Set isEditable conditionally based on pathname
    const nonEditablePaths: Slug[] = ['import', 'qualification', 'validation', 'synthese'];
    setIsEditable(!nonEditablePaths.includes(slug));

    // When the modal opens, fetch the MDX content based on the pathname
    const fetchContent = () => {
      // Dynamically set the correct MDX component based on the slugs
      const ContentComponent = mdxContentMap[slug] || mdxContentMap.accueil; // Fallback to 'accueil' if no match
      setModalContent(() => ContentComponent);
    };

    if (isModalInfoOpen) {
      fetchContent(); // Fetch content only when the modal is open
    }
  }, [isModalInfoOpen, pathname]);

  return (
    <>
      {/* Header */}
      <div className='flex items-center'>

        {/* Icon Button to Open Modal */}
        <button onClick={() => setIsModalInfoOpen(true)} className="mr-auto focus:outline-none">
          <InformationCircleIcon className="w-8 h-8 hover:text-gray-300" />
        </button>

        {/* Title of the step */}
        <h2 className={`${oswald.className} antialiased text-2xl font-semibold absolute left-1/2 transform -translate-x-1/2`}>
          {pathname.toUpperCase().split('/').pop()}
        </h2>

        {/* Icon Button to Open Modal */}
        <button onClick={() => setIsModalUserOpen(true)} className="ml-auto focus:outline-none">
          <BiSolidUserCircle className="w-8 h-8 hover:text-teal-400 text-teal-600" />
        </button>
      </div>

      {/* Information modal */}
      {isModalInfoOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full p-6">

            {/* Modal Header */}
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-xl font-semibold">{pathname.toUpperCase().split('/').pop()}</h3>
              <button onClick={() => setIsModalInfoOpen(false)} className="text-gray-400 text-xl hover:text-gray-600">
                ✖
              </button>
            </div>

            {/* Modal Body */}
            <div className="mt-4">
              <div>
                {/* Render the MDX content */}
                {ModalContent ? <ModalContent /> : <p>Chargement...</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User modal */}
      {isModalUserOpen && <UserModal setIsModalUserOpen={setIsModalUserOpen} exitHidden={false} isEditable={isEditable} />}
    </>
  );
}