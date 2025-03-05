// Client Side Rendering
'use client';

// Imports
import { BsArrowLeftCircleFill, BsArrowRightCircleFill } from "react-icons/bs";
import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

/**
 * Pagination component that generates a pagination bar with page numbers, 
 * and navigation arrows for previous and next pages.
 *
 * @param {Object} props - The component props
 * @param {number} props.totalPages - The total number of pages to display
 * 
 * @returns JSX.Element - The pagination UI with page numbers and arrows
 */
export default function Pagination({ totalPages, isPageValid }: { totalPages: number, isPageValid: boolean }) {
  const pathname = usePathname();

  // A mapping of page numbers to URL paths
  const dictPage: { [key: string]: string } = {
    '1': 'accueil',
    '2': 'station',
    '3': 'campagne',
    '4': 'import',
    '5': 'qualification',
    '6': 'validation'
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
              />
            );
          })}
        </div>

        {/* Right arrow (next page) */}
        <PaginationArrow
          direction="right"
          href={dictPage[(parseInt(currentPage) + 1).toString()]}
          isDisabled={parseInt(currentPage) >= totalPages || !isPageValid}
        />
      </div>
    </>
  );
}

/**
 * PaginationNumber component renders an individual page number with styling and functionality.
 *
 * @param {Object} props - The component props
 * @param {number|string} props.page - The page number to display
 * @param {string} props.href - The link for the page
 * @param {boolean} props.isActive - If the page number is currently active
 * @param {('first' | 'last' | 'middle')} [props.position] - Position in the pagination (optional)
 * @param {boolean} [props.isDisabled] - If true, disables the page number
 * 
 * @returns JSX.Element - The page number element
 */
function PaginationNumber({
  page,
  href,
  isActive,
  position,
  isDisabled
}: {
  page: number | string;
  href: string;
  position?: 'first' | 'last' | 'middle';
  isActive: boolean;
  isDisabled: boolean;
}) {
  const className = clsx(
    'flex h-[calc(6vh)] w-[calc(3vw)] items-center justify-center text-sm rounded-md text-black ',
    {
      'z-10 bg-black border-black text-white': isActive,
      'hover:bg-white hover:text-black': !isActive && position !== 'middle',
      'pointer-events-none text-black': isDisabled,
    },
  );

  return isActive || position === 'middle' ? (
    <div className={className}>{page}</div>
  ) : (
    <Link href={href} className={className}>
      {page}
    </Link>
  );
}

/**
 * PaginationArrow component renders a left or right arrow to navigate between pages.
 *
 * @param {Object} props - The component props
 * @param {string} props.href - The link to navigate to
 * @param {('left' | 'right')} props.direction - The direction of the arrow (left or right)
 * @param {boolean} [props.isDisabled] - If true, disables the arrow
 * 
 * @returns JSX.Element - The arrow element
 */
function PaginationArrow({
  href,
  direction,
  isDisabled,
}: {
  href: string;
  direction: 'left' | 'right';
  isDisabled?: boolean;
}) {
  const className = clsx(
    'flex h-[calc(6vh)] w-[calc(10vw)] text-xl font-bold items-center justify-center rounded-md text-black',
    {
      'pointer-events-none text-black': isDisabled,
      'hover:bg-white hover:text-black': !isDisabled,
      'mr-2 md:mr-4': direction === 'left',
      'ml-2 md:ml-4': direction === 'right',
    },
  );

  const icon =
    direction === 'left' ? (
        <>
            <BsArrowLeftCircleFill className="mr-3" size={'calc(2vw)'} />
            <p>Précédent</p>        
        </>
    ) : (
        <>
            <p>Suivant</p>
            <BsArrowRightCircleFill className="ml-3" size={'calc(2vw)'} />
        </>
    );

  return isDisabled ? (
    <div className={className}>{icon}</div>
  ) : (
    <Link className={className} href={href}>
      {icon}
    </Link>
  );
}
