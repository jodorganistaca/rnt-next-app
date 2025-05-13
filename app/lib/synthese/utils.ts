// Imports 
import JSZip from 'jszip';
import path from 'path';
import { createFileFromPath, getFiles, saveComputedFile, saveMetadataWithoutFileContent } from '../putDepositFiles';
import { computeReport } from './getReport';
import { loadFromFile, removeFile } from '../import/saveImportsLocally';
import { ImportTableRow } from '@/types/import';

/**
 * Downloads all `.txt` files as a zip file.
 * 
 * @param {string} site - The name of the site to retrieve files for.
 * @param {string} fileType - The type of files (formatted or qualified).
 */
export const downloadFiles = async (site: string, fileType: string) => {
  try {
    // Get the files paths
    const txtFiles = await getFiles(site, sessionStorage.getItem("user_date") ?? "", fileType);

    // Create a new JSZip instance
    const zip = new JSZip();

    for (let i = 0; i < txtFiles.length; i++) {
      try {
        // Extract the file name from the path
        const fileName = txtFiles[i].split('/').pop();

        // Create the file 
        const file = await createFileFromPath(txtFiles[i]);

        // Add the file to the zip, with its path in the zip structure
        zip.file(`./${fileName}`, file);
      }
      catch (error) {
        console.error("Error processing file:", error);
        return;
      }
    }

    // Generate the zip file as a Blob
    const zipBlob = await zip.generateAsync({ type: 'blob' });

    // Create a download link
    const link = document.createElement('a');
    link.href = URL.createObjectURL(zipBlob);

    // Name the download folder
    const date = sessionStorage.getItem("user_date");
    link.download = `${date}_${site}_output.zip`;

    // Trigger the download
    link.click();
  } catch (error) {
    console.error("Download error: ", error);
  }
};

/**
 * Generates a PDF report based on the provided session data.
 * 
 * This function creates a markdown report using the `computeReport` function, sends it to 
 * the backend API for PDF rendering, and handles the resulting PDF file. The PDF is then 
 * saved locally and a download link is triggered for the user to download the report.
 * 
 * @param {Object} sessionData - A key-value pair object containing session data to be included in the report.
 * 
 * @returns {Promise<void>} A promise that resolves when the PDF has been generated and the download is triggered.
 */
export const handleGeneratePdf = async (sessionData: { [key: string]: string }) => {

  try {
    // Create the report in markdown format
    const markdown = await computeReport(sessionData);

    // POST the markdown report to the PDF rendering API
    const response = await fetch('/api/synthese', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ markdown }),
    });

    // Get the API response and link the download
    if (response.ok) {
      // Transform the response into blob and url
      const pdfBlob = await response.blob();
      const pdfUrl = window.URL.createObjectURL(pdfBlob);

      // Save the PDF
      const siteName = sessionData["site"].split(" - ")[0];
      const pdfBuffer = await pdfBlob.arrayBuffer();
      await saveComputedFile("synthese.pdf", pdfBuffer, siteName, sessionData['user_date']);

      // Create the link object and trigger it
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = `${sessionData["user_date_readable"]}_${sessionData["station"]}_report.pdf`;
      link.click();
    } else {
      throw new Error('Erreur lors de la génération du PDF');
    }
  } catch (err) {
    if (err instanceof Error) {
      console.error("Une erreur est survenue lors de l'export de la synthèse:", err.message);
    } else {
      console.error("Une erreur inconnue est survenue lors de l'export de la synthèse.");
    }
  }
};

/**
 * Resets the user session by saving cleaned metadata and clearing session storage.
 * 
 * This function performs the following actions:
 * - Calls `saveMetadataWithoutFileContent` to persist metadata (excluding file contents)
 *   into the appropriate directory structure based on the user's email, selected date, and site.
 * - Clears all data from `sessionStorage` if running in a browser environment.
 * 
 * This is typically triggered at the end of a user workflow to clean up temporary files
 * and ensure a fresh session for future use.
 * 
 * @async
 * @function resetUserSession
 * 
 * @param {string} userMail - The user's email address used to locate the temporary import file.
 * @param {string} userDate - The session date string in format YYYYMMDD.
 * @param {string} siteName - The name of the site, used to define where the final metadata is stored.
 * 
 * @returns {Promise<void>} A promise that resolves once the session is reset and metadata is saved.
 */
export const resetUserSession = async (userMail: string, userDate: string, siteName: string) => {
  // Store the imported items file into the right folder without files content
  try {

    await saveMetadataWithoutFileContent(userMail, userDate, siteName);

    if (typeof window !== 'undefined') {
      sessionStorage.clear();
    }
    
  } catch (error) {
    console.error("Error resetting user session:", error);
    throw new Error("resetUserSession failed");
  }
}


