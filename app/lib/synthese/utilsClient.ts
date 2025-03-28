import JSZip from 'jszip';
import { createFileFromPath, getFiles } from '../putDepositFiles';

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
        zip.file(`./${fileType}/${fileName}`, file);
      }
      catch (error) {
        console.error("Error processing file:", error);
        return;
      }
    }

    // Generate the zip file as a Blob
    const zipBlob = await zip.generateAsync({ type: 'blob' });

    // Create a download link and trigger the download
    const link = document.createElement('a');
    link.href = URL.createObjectURL(zipBlob);
    link.download = `${fileType}.zip`; // Name the zip file
    link.click(); // Trigger the download
  } catch (error) {
    console.error("Download error: ", error);
  }
};