// Client Side Rendering
'use client';

// Imports
import { oswald } from '@/app/ui/fonts';
import clsx from 'clsx';
import { usePathname } from 'next/navigation';

/**
 * Stepper component renders a horizontal stepper (progress indicator)
 * with clickable steps. It highlights the current step based on the URL path.
 * 
 * @returns JSX.Element - The stepper UI with page numbers and names.
 */
export default function Stepper() {
  const pathname = usePathname();

  // Mapping of page numbers to page names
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

  return (
    <ol className={`${oswald.className} flex justify-between w-full px-[calc(10vw)] items-center pb-[calc(1vh)]`}>
      {
        Object.entries(dictPage).map(([pageNumber, pageName]) => {
          return (
            <StepperNumber 
              key={pageNumber}
              pageNumber={pageNumber}
              pageName={pageName}
              isActive={dictPage[currentPage] === dictPage[pageNumber.toString()]}
            />
          );

        })
      }
    </ol>
  );
}

/**
 * StepperNumber component renders an individual step in the stepper.
 * 
 * @param {Object} props - The component props
 * @param {string} props.pageNumber - The number for the current step
 * @param {string} props.pageName - The name of the page/step
 * @param {boolean} props.isActive - If the current step is active
 * 
 * @returns JSX.Element - The individual step UI with a number and name
 */
function StepperNumber({
  pageNumber,
  pageName,
  isActive,
}: {
  pageNumber: string;
  pageName: string;
  isActive: boolean;
}) {
  // Class name for the step number (circle) based on active state
  const classNameNum = clsx(
    'flex items-center justify-center w-12 h-12 border',
    {
      'border-black bg-black rounded-full shrink-0 text-white': isActive,
      'border-gray-500 rounded-full shrink-0': !isActive,
    },
  );

  // Class name for the step name (text) based on active state
  const classNameName = clsx(
    'font-medium leading-loose',
    {
      'text-black': isActive,
    },
  );


  return (
    <li className="flex flex-col items-center justify-center">
      {/* Render the step number */}
      <span className={classNameNum}>
        {pageNumber}
      </span>
      {/* Render the step name */}
      <span>
        <h3 className={classNameName}>{pageName.toUpperCase()}</h3>
      </span>
    </li>
  );
}
