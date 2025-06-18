'use client'

// Imports
import '@/app/ui/globals.css';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { roboto } from '@/app/ui/fonts';
import Stepper from './ui/stepper';
import Pagination from './ui/pagination';
import Header from './ui/header';
import { createContext, useContext } from 'react';
import { LayoutContextType } from '@/types/globals';
import { CircularProgress } from '@mui/material';

// Default value for the context (fallback value)
const defaultLayoutContext: LayoutContextType = {
  setPageValid: () => { },
};

// Context creation with the default value
const LayoutContext = createContext<LayoutContextType>(defaultLayoutContext);

/**
 * RootLayout component that defines the general layout structure for the app.
 * It includes a header with a Stepper, the main content area for children, 
 * and a footer with pagination and copyright.
 * 
 * @param {Object} props - Component properties
 * @param {React.ReactNode} props.children - The children (content) to be rendered inside the main section.
 * 
 * @returns JSX.Element - The layout structure of the page.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  // Check the state of the fields of the current page
  const [isPageValid, setIsPageValid] = useState(false);
  const [loading, setLoading] = useState(false);
  const pathname = usePathname();

  // Function to modify the validation state of the page
  const setPageValid = (isValid: boolean) => {
    setIsPageValid(isValid);
  };

  // Stop the loader when the page has changed 
  useEffect(() => {
    setLoading(false);
  }, [pathname]);

  return (
    <LayoutContext.Provider value={{ setPageValid }}>
      <html lang="en">

        {/* Font awesome icons CSS stylesheet */}
        <head>
          <link
            rel="stylesheet"
            href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          />
        </head>

        {/* Body of the layout */}
        <body className={`${roboto.className} antialiased`}>
          <main className="flex min-h-screen flex-col px-10 py-6 bg-gray-300">

            {/* Stepper navigation container */}
            <div className='flex justify-center items-center pb-2'>
              <Stepper />
            </div>

            {/* Main content area */}
            <div className="flex-1 p-8 bg-white rounded-lg shadow-lg">
              {loading ? 
                <div className="flex justify-center mt-6"><CircularProgress color="inherit" /></div> : 
                <div>
                  <Header />
                  {children}
                </div>
              }
            </div>

            {/*Pagination */}
            <div className="flex justify-center align-center w-full p-4 text-white text-center">
              <Pagination totalPages={7} isPageValid={isPageValid} setLoading={setLoading} />
            </div>

            {/* Copyright */}
            <div className='flex justify-center text-white'>
              &copy; 2025 PÔLE ÉCLA (INRAE-OFB-USMB)
            </div>
          </main>
        </body>
      </html>
    </LayoutContext.Provider>
  );
}

/**
 * useLayout - A custom hook that provides access to the LayoutContext.
 *
 * This hook allows components to interact with the layout state, such as updating page validity.
 * If the hook is used outside of the LayoutContext provider (e.g., in pages like /_not-found),
 * it returns a fallback with a no-op setPageValid function to prevent runtime errors.
 *
 * @returns {object} The layout context object, or a fallback object with a no-op function.
 */
export const useLayout = () => {

  // Context of the page
  const context = useContext(LayoutContext);

  // Add fallback to prevent breaking in pages like /_not-found
  if (!context) {
    return { setPageValid: () => {} };
  }

  return context;
};