'use client'

// Imports
import { useEffect, useState } from "react";
import { redirectUser } from "../lib/redirect";
import { useRouter, usePathname } from 'next/navigation';
import CircularProgress from '@mui/material/CircularProgress';
import { useLayout } from "../layout";

/**
 * ValidationPage Component
 *
 * @returns {JSX.Element} A placeholder message indicating that the page is under development.
 */
export default function ValidationPage() {

    // Retrieve the current URL
    const router = useRouter();
    const pathname = usePathname();
    const [loadPage, setLoadPage] = useState(true);

    // Verification of the workflow
    const { setPageValid } = useLayout();

    // Restrict the access of the page
    useEffect(() => {
        async function checkAccess() {
            await redirectUser(router, pathname);
            setLoadPage(false);
        }
        checkAccess();

        // Set the validity of the page
        setPageValid(true);
    }, [router, pathname, setPageValid]);

    return (
        <div>
            {loadPage ?
                <div className="flex justify-center mt-6"><CircularProgress color="inherit" /></div> :
                <div className="flex pt-6">
                    En cours de développement, veuillez passer à l&apos;étape suivante...
                </div>
            }
        </div>
    );
}