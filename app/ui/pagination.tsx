// Client Side Rendering
'use client';

// Imports
import { BsArrowLeftCircleFill, BsArrowRightCircleFill } from "react-icons/bs";
import clsx from 'clsx';
import { useRouter, usePathname } from 'next/navigation';
import { useState } from "react";
import { NavigationConfirmModal } from "./navigationConfirmModal";

/**
 * Pagination component that renders a navigational interface for stepping through pages.
 *
 * It includes:
 * - Page numbers with styling to indicate the current page.
 * - Left and right arrow buttons for navigation.
 * - Conditional navigation logic that prevents advancing to future pages
 *   unless `isPageValid` is true.
 * - A confirmation modal (`NavigationConfirmModal`) that appears when
 *   navigating away from the "import" page to earlier steps like "accueil",
 *   "station", or "campagne", warning the user about potential data loss.
 *
 * @param {Object} props - The component props
 * @param {number} props.totalPages - The total number of pages available
 * @param {boolean} props.isPageValid - Whether the current page has passed validation
 * @param {React.Dispatch<React.SetStateAction<boolean>>} props.setLoading - The state setter of the loader
 * 
 * @returns {JSX.Element} The full pagination UI
 */
export default function Pagination(
  { totalPages, isPageValid, setLoading }: 
  { totalPages: number, isPageValid: boolean, setLoading: React.Dispatch<React.SetStateAction<boolean>> }
) {
  const pathname = usePathname();

  // A mapping of page numbers to URL paths
  const dictPage: { [key: string]: string } = {
    '1': 'accueil',
    '2': 'station',
    '3': 'campagne',
    '4': 'import',
    '5': 'qualification',
    '6': 'validation',
    '7': 'synthese'
  };

  // Find the current page based on the URL path
  const currentPage = Object.keys(dictPage).find(key => dictPage[key] === pathname.split('/').pop()) || 'accueil';
  
  // Generate an array of page numbers for pagination
  const allPages = Array.from({length: totalPages}, (_, i) => i + 1);

  return (
    <>
      <div className="inline-flex">
        {/* Left arrow (previous page) */}
        <PaginationArrow
          direction="left"
          href={dictPage[(parseInt(currentPage) - 1).toString()]}
          isDisabled={parseInt(currentPage) <= 1}
          setLoading={setLoading}
        />

        {/* Page numbers */}
        <div className="flex -space-x-px">
          {allPages.map((page, index) => {
            let position: 'first' | 'last' | 'middle' | undefined;
            if (index === 0) position = 'first';
            if (index === allPages.length - 1) position = 'last';

            return (
              <PaginationNumber
                key={page}
                href={`/${dictPage[page.toString()]}`}
                page={page}
                position={position}
                isActive={dictPage[currentPage] === dictPage[page.toString()]}
                isDisabled={
                  page > parseInt(currentPage) + 1 || 
                  page === parseInt(currentPage) + 1 && !isPageValid
                }
                setLoading={setLoading}
              />
            );
          })}
        </div>

        {/* Right arrow (next page) */}
        <PaginationArrow
          direction="right"
          href={dictPage[(parseInt(currentPage) + 1).toString()]}
          isDisabled={parseInt(currentPage) >= totalPages || !isPageValid}
          setLoading={setLoading}
        />
      </div>
    </>
  );
}

/**
 * PaginationNumber component renders an individual page number with styling and functionality.
 * If the user is on the "import" page and tries to go back to "campagne", "station" or "accueil",
 * a confirmation modal will appear to warn about possible data loss.
 *
 * @param {Object} props - The component props
 * @param {number|string} props.page - The page number to display
 * @param {string} props.href - The link to navigate to when the page number is clicked
 * @param {boolean} props.isActive - Whether the page number is currently active
 * @param {('first' | 'last' | 'middle')} [props.position] - The position of the page number in the pagination
 * @param {boolean} props.isDisabled - If true, disables navigation and visual interaction
 * @param {React.Dispatch<React.SetStateAction<boolean>>} props.setLoading - The state setter of the loader
 * 
 * @returns JSX.Element - The rendered pagination number with appropriate behavior
 */
function PaginationNumber({
  page,
  href,
  isActive,
  position,
  isDisabled,
  setLoading
}: {
  page: number | string;
  href: string;
  position?: 'first' | 'last' | 'middle';
  isActive: boolean;
  isDisabled: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [showModal, setShowModal] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  /**
   * Handles click on a page number.
   * Shows a modal if navigating from 'import', 'qualification' , 'validation' or 'synthese'
   * to an earlier step to confirm potential data loss.
   */
  const handleClick = (e: React.MouseEvent) => {
    
    // Prevent the default behaviour
    e.preventDefault();

    // Set the loading state
    setLoading(true);

    // Extract the current and target page names from the URLs
    const current = pathname.split('/').pop();
    const target = href.split('/').pop();

    // Show a warning if the user tries to leave "import" and go to a previous step
    const backNavigationPages = ['accueil', 'station', 'campagne'];
    const warningBackNavigationPages = ['import', 'qualification', 'validation', 'synthese'];

    // If navigating from 'import' to an earlier step, show confirmation modal
    if (warningBackNavigationPages.includes(current || "") && backNavigationPages.includes(target || '')) {
      setPendingHref(href);
      setShowModal(true);
      return;
    }

    // Otherwise, navigate directly
    router.push(href);
  };

  // Confirms navigation after modal.
  const confirmNavigation = () => {
    if (pendingHref) {
      router.push(pendingHref);
      setPendingHref(null);
    }
    setShowModal(false);
  };

  // Cancels modal and resets state.
  const cancelNavigation = () => {
    setPendingHref(null);
    setShowModal(false);
    setLoading(false);
  };

  // Dynamic styles for pagination number
  const className = clsx(
    'flex h-12 w-12 items-center justify-center text-sm rounded-md text-black ',
    {
      'z-10 bg-black border-black text-white': isActive,
      'hover:bg-white hover:text-black': !isActive && position !== 'middle',
      'pointer-events-none text-black': isDisabled,
    },
  );

  return (
    <>
      {/* Render as div if active or placeholder, otherwise as button */}
      {isActive || position === 'middle' ? (
        <div className={className}>{page}</div>
      ) : (
        <button onClick={handleClick} className={className}>
          {page}
        </button>
      )}

      {/* Confirmation modal on backward navigation */}
      {showModal && (
        <NavigationConfirmModal onConfirm={confirmNavigation} onCancel={cancelNavigation} />
      )}
    </>
  );
}

/**
 * PaginationArrow component renders a left or right arrow to navigate between pages.
 * If the user is on the "import", "qualification", "validation" or "synthese" page 
 * and tries to go back to "campagne", "station" or "accueil",
 * a confirmation modal will appear to warn about possible data loss.
 *
 * @param {Object} props - The component props
 * @param {string} props.href - The path to navigate to on click
 * @param {('left' | 'right')} props.direction - The direction of the arrow (left or right)
 * @param {boolean} [props.isDisabled] - If true, disables the arrow (optional)
 * @param {React.Dispatch<React.SetStateAction<boolean>>} props.setLoading - The state setter of the loader
 * 
 * @returns JSX.Element - The arrow navigation element
 */
function PaginationArrow({
  href,
  direction,
  isDisabled,
  setLoading
}: {
  href: string;
  direction: 'left' | 'right';
  isDisabled?: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [showModal, setShowModal] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  /**
   * Handles click on the arrow button.
   * Shows confirmation if leaving 'import' and going to an earlier step.
   */
  const handleClick = (e: React.MouseEvent) => {

    // Prevent the default behaviour
    e.preventDefault();

    // Set the loading state
    setLoading(true);

    // Define pages that are considered "back navigation" from 'import'
    const current = pathname.split('/').pop();
    const target = href.split('/').pop();

    // Show a warning if the user tries to leave "import" and go to a previous step
    const backNavigationPages = ['accueil', 'station', 'campagne'];
    const warningBackNavigationPages = ['import', 'qualification', 'validation', 'synthese'];

    // If navigating back from a page after campagne, show modal
    if (warningBackNavigationPages.includes(current || '') && backNavigationPages.includes(target || '')) {
      setPendingHref(href);
      setShowModal(true);
      return;
    }

    // Navigate directly
    router.push(href);
  };

  // Confirms navigation via modal.
  const confirmNavigation = () => {
    if (pendingHref) {
      router.push(pendingHref);
      setPendingHref(null);
    }
    setShowModal(false);
  };

  // Cancels modal and resets state.
  const cancelNavigation = () => {
    setPendingHref(null);
    setShowModal(false);
    setLoading(false);
  };

  // Conditional styles
  const className = clsx(
    'flex h-12 w-36 text-lg font-bold items-center justify-center rounded-md text-black',
    {
      'pointer-events-none text-black': isDisabled,
      'hover:bg-white hover:text-black': !isDisabled,
      'mr-2 md:mr-4': direction === 'left',
      'ml-2 md:ml-4': direction === 'right',
    },
  );

  // Icon content depending on direction
  const icon = direction === 'left' ? (
    <>
      <BsArrowLeftCircleFill className="mr-3" size={20} />
      <p>Précédent</p>        
    </>
  ) : (
    <>
      <p>Suivant</p>
      <BsArrowRightCircleFill className="ml-3" size={20} />
    </>
  );

  return (
    <>
      {/* Render disabled div or interactive button */}
      {isDisabled ? (
        <div className={className}>{icon}</div>
      ) : (
        <button className={className} onClick={handleClick}>
          {icon}
        </button>
      )}

      {/* Show modal if needed */}
      {showModal && (
        <NavigationConfirmModal onConfirm={confirmNavigation} onCancel={cancelNavigation} />
      )}
    </>
  );
}
