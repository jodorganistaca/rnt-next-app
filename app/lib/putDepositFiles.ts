'use server'

// Imports
import fs from 'fs';
import path from 'path';
import { loadFromFile, removeFile } from './import/saveImportsLocally';
import { ImportTableRow } from '@/types/import';
import { parameterDict } from './constants';

/**
 * Retrieves the paths of `.txt` files from a specified directory based on the given site, date, and file type.
 * 
 * This function constructs the directory path using the provided `site` name, `date`, and `fileType`,
 * then reads the directory contents, filters for files with a `.txt` extension, and returns an array 
 * of their absolute paths.
 * 
 * ## Workflow:
 * 1. **Path Construction**:
 *    - The `site` name is formatted to replace spaces with underscores.
 *    - The directory path is built using environment variables and the provided parameters.
 * 2. **File Retrieval**:
 *    - Reads all files in the target directory.
 *    - Filters out only `.txt` files.
 *    - Returns an array of absolute file paths.
 * 3. **Error Handling**:
 *    - If the directory does not exist (`ENOENT` error), an empty array is returned.
 *    - Any other errors are logged, and an empty array is returned as a fallback.
 * 
 * @async
 * @function getFiles
 * 
 * @param {string} site - The name of the site, used to construct the directory path.
 * @param {string} date - The date of deposit, which helps locate the correct directory.
 * @param {string} fileType - The type of files to retrieve (e.g., `formatted`, `qualified`).
 * 
 * @returns {Promise<string[]>} A promise that resolves to an array of absolute `.txt` file paths.
 */
export const getFiles = async (site: string, date: string, fileType: string): Promise<string[]> => {
  try {
    // Retrieve the site and the date
    const siteName = site.replace(/\s+/g, '_');

    // Resolve the path for the directory where the formatted file will be stored
    const directoryPath = path.resolve(process.env.DEPOSIT_DIR ?? "", siteName, date, fileType);

    // Create the full file path by joining the directory path with the output filename
    const files = await fs.promises.readdir(directoryPath);

    // Filter the files that have the .txt extension
    const txtFiles = files.filter(file => path.extname(file).toLowerCase() === '.txt').map(file => `${directoryPath}/${file}`);

    return txtFiles;
  } catch (err) {
    const error = err as NodeJS.ErrnoException;
    if (error.code === 'ENOENT') {
      return [];
    } else {
      console.error('Error getting the files:', error);
      return [];
    }
  }
};

/**
* Creates a `File` object from a file located at the specified path.
* 
* This function reads the file content at the given `filePath` as a buffer, creates a `Blob` from the buffer,
* and then constructs a `File` object using the blob. The `File` object is created with the file's base name 
* and a MIME type of `'text/plain'` (assuming it's a text file).
* 
* @async
* @function createFileFromPath
* @param {string} filePath - The path to the file to be read and converted into a `File` object.
* @returns {Promise<File>} A promise that resolves to a `File` object created from the specified file.
*/
export async function createFileFromPath(filePath: string): Promise<File> {
  // Read the file as a Buffer
  const buffer = await fs.promises.readFile(filePath);

  // Create a Blob from the buffer (representing binary data)
  const blob = new Blob([buffer]);

  // Create a File from the Blob (name and MIME type are defined here)
  const file = new File([blob], path.basename(filePath), { type: 'text/plain' });

  return file;
}

/**
 * Converts a base64 string to a `Blob` object.
 * 
 * This function decodes the provided base64 string into binary data and creates a `Blob` object
 * representing the binary content. The `Blob` object is created with the specified MIME type,
 * which is passed as a parameter to the function.
 * 
 * @function base64ToBlob
 * @param {string} base64 - The base64 encoded string to be converted into a `Blob` object.
 * @returns {Promise<Blob>} A `Blob` object containing the decoded binary data from the base64 string.
 */
export async function base64ToBlob(base64: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      // Decode the base64 string into a binary string
      const byteCharacters = atob(base64);

      // Create a Uint8Array to store the byte values
      const byteArrays = new Uint8Array(byteCharacters.length);

      // Populate the array with byte values from the decoded string
      for (let i = 0; i < byteCharacters.length; i++) {
        byteArrays[i] = byteCharacters.charCodeAt(i);
      }

      // Create a Blob from the byte array and the provided MIME type
      const blob = new Blob([byteArrays], { type: 'text/plain' });

      // Resolve the promise with the created Blob
      resolve(blob);
    } catch (err) {
      if (err instanceof Error) {
        console.error('base64ToBlob error:', err.message);
      } else {
        console.error('base64ToBlob error: Unknown error occurred');
      }
      // Reject the promise if any error occurs
      reject(new Error('Invalid base64 string'));
    }
  });
}

/**
 * Saves the computed file to the server and returns the file path.
 * This function handles saving the qualified and synthesis files on the server, 
 * ensuring the target directory exists and writing the file after decoding it from Base64 or Blob.
 * 
 * @param {string} filename - The name of the file to be saved.
 * @param {string} content - The content of the file.
 * @param {string} site - The site name used to determine the directory structure.
 * @param {date} date - The date of the deposit.
 * @param {string} [type] - The type of file to be saved.
 * @param {boolean} [isBase64=true] - Set to false if `content` is a plain UTF-8 string (e.g. CSV).
 * @returns {Promise<string>} - A promise that resolves to the file path of the saved computed file.
 */
export const saveComputedFile = async (
  filename: string,
  content: string | ArrayBuffer,
  site: string,
  date: string,
  type?: string,
  isBase64: boolean = true, 
): Promise<string> => {

  // Replace spaces in the site name with underscores to ensure valid directory names
  const siteName = site.replace(/\s+/g, '_');

  // Resolve the path for the directory where the computed file will be stored
  let computedDirectoryPath;
  let computedFilePath;
  if (type) {
    computedDirectoryPath = path.resolve(process.env.DEPOSIT_DIR ?? "", siteName, date, type);
    computedFilePath = path.join(computedDirectoryPath, `${date}_${type}_${filename}`);
  } else {
    computedDirectoryPath = path.resolve(process.env.DEPOSIT_DIR ?? "", siteName, date);
    computedFilePath = path.join(computedDirectoryPath, `${date}_${filename}`);
  }

  try {
    // Ensure the computed directory exists
    await fs.promises.mkdir(computedDirectoryPath, { recursive: true });

    // Decode the Base64 or ArrayBuffer content and save to the file
    let buffer;
    if (typeof content === 'string') {
      buffer = isBase64 ? Buffer.from(content, 'base64') : Buffer.from(content, 'utf8');
    } else {
      buffer = Buffer.from(content);
    }
    await fs.promises.writeFile(computedFilePath, buffer);

    // Return the file path or any other relevant data
    return computedFilePath;

  } catch (error) {
    console.error('Error creating directory or writing file:', error);
    throw new Error('File saving failed');
  }
};

/**
 * Removes the computed files associated with a given item and date.
 * 
 * This function performs the following tasks:
 * - Extracts the item file name and site name from the provided `item` object.
 * - Constructs the paths for the files based on the extracted information and the given date.
 * - Deletes the corresponding file if it exists by loading it and checking if it contains data.
 * 
 * @param {string} fileName - The file name to be removed.
 * @param {string} date - The date string used to locate the associated files and directories.
 * @param {string} type - The type of file (qualified or validated).
 * @param {string} param - The type of parameter in the computed file.
 * 
 * @returns {Promise<void>} A promise that resolves when the files are successfully removed.
 */
export const removeComputedFiles = async (fileName: string, date: string, type: string, param: string) => {
  // Get the deleted item file and site name
  const deletedItemSite = fileName.split(/[_-]/)[0];

  // Get the parameter label 
  const paramLabel = parameterDict[param];

  // Get the path
  const computedDirectoryPath = path.resolve(process.env.DEPOSIT_DIR ?? "", deletedItemSite, date, type);
  const computedFilePath = path.join(computedDirectoryPath, `${date}_${type}_${paramLabel}_${fileName}`);

  // Delete the linked file
  const deleteItemFiles = async () => {

    // Test the file path
    const validPath = await testPath(computedFilePath);

    if (validPath) {
      const existingData = await fs.promises.readFile(computedFilePath, 'utf-8');
  
      // Delete the file if existing
      if (existingData.length !== 0) {
        await removeFile(computedFilePath);
      }
    }
  };
  deleteItemFiles();
}

/**
 * Asynchronously checks if a given path exists.
 *
 * This function uses `fs.promises.access()` to test if the path is accessible.
 * It returns `true` if the path (file or directory) exists, and `false` otherwise.
 *
 * @param {string} path - The path to check (file or directory).
 * @returns {Promise<boolean>} `true` if the path exists, `false` otherwise.
 */
export const testPath = async (path: string) => {
  try {
    await fs.promises.access(path);
    return true;
  } catch {
    return false;
  }
}

/**
 * Saves cleaned version of imported items metadata and session metadata.
 * 
 * This function performs the following actions:
 * - Loads a temporary JSON file that contains imported items for a specific user and date.
 * - Removes the `fileContent` and `fileErrors` properties from each item to exclude large data blobs.
 * - Saves the cleaned imported items metadata to the appropriate site/date directory as a new JSON file.
 * - Removes the `import_valid` attribute from the session metadata.
 * - Saves the cleaned session metadata to the appropriate site/date directory as a new JSON file.
 * - Deletes the original temporary file used during the import phase.
 * 
 * This is typically used to persist only the necessary metadata while freeing up disk space
 * and preparing for the session reset.
 * 
 * @param {{ [key: string]: string }} sessionData - All the session storage data 
 * 
 * @returns {Promise<void>} A promise that resolves once the cleaned file is saved and the temp file is deleted.
 */
export const saveMetadataWithoutFileContent = async (
  sessionData: { [key: string]: string }
): Promise<void> => {
  // Retrieve the file path of the imported items
  const fileName = `${sessionData['user_mail']}_${sessionData['user_date']}_importedItems.json`;
  const tempFilePath = path.resolve(process.env.DEPOSIT_DIR ?? "", fileName);
  
  // Load imported data
  const importedData: ImportTableRow[] = await loadFromFile(tempFilePath);
  
  // Remove fileContent from each item
  const cleanedImportedData = importedData.map(({ fileContent: _fc, fileErrors: _fe, ...rest }) => rest);
  
  // Define the destination path for cleaned imported items metadata
  const cleanedImportedFilePath = path.resolve(
    process.env.DEPOSIT_DIR ?? "",
    sessionData["site"].split(" - ")[0].replace(/\s+/g, "_"),
    sessionData['user_date'],
    `${sessionData['user_date']}_import_metadata.json`
  );

  // Ensure target directory exists and write the cleaned imported items metadata file
  await fs.promises.mkdir(path.dirname(cleanedImportedFilePath), { recursive: true });
  await fs.promises.writeFile(cleanedImportedFilePath, JSON.stringify(cleanedImportedData, null, 2), 'utf-8');

  // Remove import validation from session data
  delete sessionData.import_valid;

  // Define the destination path for session metadata
  const metadataFilePath = path.resolve(
    process.env.DEPOSIT_DIR ?? "",
    sessionData["site"].split(" - ")[0].replace(/\s+/g, "_"),
    sessionData['user_date'],
    `${sessionData['user_date']}_metadata.json`
  );

  // Ensure target directory exists and write the cleaned session metadata file
  await fs.promises.mkdir(path.dirname(metadataFilePath), { recursive: true });
  await fs.promises.writeFile(metadataFilePath, JSON.stringify(sessionData, null, 2), 'utf-8');

  // Remove temporary file
  await removeFile(tempFilePath);
};