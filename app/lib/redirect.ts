// Imports
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

/**
 * Tests the existence of the required parameters of each page in the session storage
 * and redirects the user to the right page if needed.
 * 
 * @param {AppRouterInstance} router - The router of the page.
 *
 * This function does not return any value. It redirects the user with the router.
 */
export function redirectUser(router: AppRouterInstance) {
    // Test the required parameters of the station page
    const authStation = (
        sessionStorage.getItem("user_first_name") === null ||
        sessionStorage.getItem("user_last_name") === null ||
        sessionStorage.getItem("user_structure") === null ||
        sessionStorage.getItem("user_mail") === null
    );

    // Test the required parameters of the campagne page
    const authCampagne = (sessionStorage.getItem("station") === null);

    // Test the required parameters of the import page
    const authImport = (
        sessionStorage.getItem("jour_debut_mesure") === null ||
        sessionStorage.getItem("jour_fin_mesure") === null ||
        sessionStorage.getItem("heure_debut_mesure") === null ||
        sessionStorage.getItem("heure_fin_mesure") === null ||
        sessionStorage.getItem("responsable_intervention") === null ||
        sessionStorage.getItem("producteur_mesure") === null
    );

    // Redirect the user to the specific page
    switch(true) {
        case authStation:
            router.push('/accueil');
            break;
        case authCampagne:
            router.push('/station');
            break;
        case authImport:
            router.push('/campagne')
    }
}