'use server'

// Imports
import { ReadTemperatureFileResponse } from '@/types/import';
import fs from 'fs';
import path from 'path';

/**
 * Retrieves the paths of `.txt` files in a specified directory for a given site and type.
 * 
 * This function reads the contents of a directory based on the provided site name and type,
 * filters for files with a `.txt` extension, and returns an array of their absolute file paths.
 * 
 * @async
 * @function getFiles
 * 
 * @param {string} site - The name of the site to retrieve files for. This will be used to construct the directory path.
 * @param {string} date - The date of the deposit.
 * @param {string} fileType - The type of the files (e.g., `formatted` or `qualified`) to look for within the `temp/{site}` directory.
 * 
 * @returns {Promise<string[]>} A promise that resolves to an array of file paths that have the `.txt` extension.
 */
export const getFiles = async (site: string, date: string, fileType: string): Promise<string[]> => {
  // Retrieve the site and the date
  const siteName = site.replace(/\s+/g, '_');

  // Resolve the path for the directory where the formatted file will be stored
  const directoryPath = path.resolve(process.env.DEPOSIT_DIR ?? "", siteName, date, fileType);

  // Create the full file path by joining the directory path with the output filename
  const files = await fs.promises.readdir(directoryPath);

  // Filter the files that have the .txt extension
  const txtFiles = files.filter(file => path.extname(file).toLowerCase() === '.txt').map(file => `${directoryPath}/${file}`);

  return txtFiles;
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
 * Saves the formatted file to the server and returns the file path.
 * This function handles saving the formatted file on the server, ensuring the target directory exists
 * and writing the file after decoding it from Base64.
 * 
 * @param {ReadTemperatureFileResponse} result - The response object containing the formatted file content and filename.
 * @param {string} site - The site name used to determine the directory structure.
 * @param {date} date - The date of the deposit.
 * @returns {Promise<string>} - A promise that resolves to the file path of the saved formatted file.
 */
export const saveFormattedFile = async (
  result: ReadTemperatureFileResponse,
  site: string,
  date: string
): Promise<string> => {

  // Replace spaces in the site name with underscores to ensure valid directory names
  const siteName = site.replace(/\s+/g, '_');

  // Resolve the path for the directory where the formatted file will be stored
  const formattedDirectoryPath = path.resolve(process.env.DEPOSIT_DIR ?? "", siteName, date, 'formatted');

  // Create the full file path by joining the directory path with the output filename
  const formattedFilePath = path.join(formattedDirectoryPath, `${date}_${result.output_filename[0]}`);

  try {
    // Ensure the formatted directory exists
    await fs.promises.mkdir(formattedDirectoryPath, { recursive: true });

    // Decode the Base64 content and save to the file
    const buffer = Buffer.from(result.content_formated[0], 'base64');
    await fs.promises.writeFile(formattedFilePath, buffer);

    // Return the file path or any other relevant data
    return formattedFilePath;

  } catch (error) {
    console.error('Error creating directory or writing file:', error);
    throw new Error('File saving failed');
  }
};

/**
 * Saves a qualified file to the server and returns its file path.
 * 
 * This function processes the response from a server that includes a Base64-encoded file content.
 * It creates a directory for saving the qualified file (if it doesn't already exist), decodes the 
 * Base64 content, writes it to the file system, and returns the absolute path to the saved file.
 * 
 * @async
 * @function saveQualifiedFile
 * 
 * @param {QualifiedTemperatureFileResponse} result - The server response that contains the qualified file's content 
 * and output filename. The content is expected to be Base64-encoded.
 * @param {string} site - The site name used to determine the directory structure where the file will be saved.
 * @param {string} date - The date of the deposit.
 * 
 * @returns {Promise<string>} A promise that resolves to the absolute file path of the saved qualified file.
 * 
 * @throws {Error} Throws an error if there is an issue with creating the directory or writing the file.
 */
export const saveQualifiedFile = async (
  result: QualifiedTemperatureFileResponse,
  site: string,
  date: string
): Promise<string> => {

  // Retrieve the site and the date
  const siteName = site.replace(/\s+/g, '_');

  // Create the file path
  const qualifiedDirectoryPath = path.resolve(process.env.DEPOSIT_DIR ?? "", siteName, date, 'qualified');
  const qualifiedFilePath = path.join(qualifiedDirectoryPath, `${date}_${result.output_filename[0]}`);

  try {
      // Ensure the qualified directory exists
      await fs.promises.mkdir(qualifiedDirectoryPath, { recursive: true });

      // Decode the Base64 content and save to the file
      const buffer = Buffer.from(result.content_qualified[0], 'base64');
      await fs.promises.writeFile(qualifiedFilePath, buffer);

      // Return the file path
      return qualifiedFilePath;

  } catch (error) {
      console.error('Error creating directory or writing file:', error);
      throw new Error('File saving failed');
  }
};