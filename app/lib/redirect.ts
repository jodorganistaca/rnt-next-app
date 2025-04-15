// Imports
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

/**
 * Tests the existence of the required parameters of each page in the session storage
 * and redirects the user to the right page if needed.
 *
 * @param {AppRouterInstance} router - The router of the page.
 * @param {string} pathname - The current pathname.
 *
 * This function does not return any value. It redirects the user with the router.
 */
export async function redirectUser(router: AppRouterInstance, pathname: string) {
  // Check if we are running on the client-side
  if (typeof window !== 'undefined') {
    // Test the required parameters of the station page
    const authStation = (
      sessionStorage.getItem("user_mail") === null &&
      pathname !== "/accueil"
    );

    // Test the required parameters of the campagne page
    const authCampagne = (
      sessionStorage.getItem("station") === null &&
      !["/accueil", "/station"].includes(pathname)
    );

    // Test the required parameters of the import page
    const authImport = (
      (sessionStorage.getItem("jour_debut_mesure") === null ||
        sessionStorage.getItem("jour_fin_mesure") === null ||
        sessionStorage.getItem("heure_debut_mesure") === null ||
        sessionStorage.getItem("heure_fin_mesure") === null ||
        sessionStorage.getItem("responsable_intervention") === null ||
        sessionStorage.getItem("producteur_mesure") === null) &&
      !["/accueil", "/station", "/campagne"].includes(pathname)
    );

    // Test the validity of the import page
    const isValidImport = sessionStorage.getItem("import_valid");
    const authQualification = (
      (isValidImport
        ? JSON.parse(isValidImport)
          ? false : true : false) &&
      ["/qualification", "/validation", "/synthese"].includes(pathname)
    );

    // Test the validity of the qualification page
    const isValidQualification = sessionStorage.getItem("qualification_valid");
    const authValidation = (
      (isValidQualification
        ? JSON.parse(isValidQualification)
          ? false : true : false) &&
      ["/validation", "/synthese"].includes(pathname)
    );

    // Redirect the user to the specific page
    switch (true) {
      case authStation:
        router.push('/accueil');
        break;
      case authCampagne:
        router.push('/station');
        break;
      case authImport:
        router.push('/campagne');
        break;
      case authQualification:
        router.push('/import');
        break;
      case authValidation:
        router.push('/qualification');
        break;
    }
  }
}