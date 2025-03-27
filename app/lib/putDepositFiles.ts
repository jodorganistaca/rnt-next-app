'use server'
import { ReadTemperatureFileResponse } from '@/types/import';
import fs from 'fs';
import path from 'path';

/**
 * Saves the formatted file to the server and returns the file path.
 * This is a server-side function that handles the file-saving operation.
 */
export const saveFormattedFile = async (
  result: ReadTemperatureFileResponse,
  site: string
): Promise<string> => {
  const siteName = site.replace(/\s+/g, '_'); // Ensure no spaces in site name
  const formattedDirectoryPath = path.resolve(process.env.DEPOSIT_DIR ?? "", siteName, 'formatted'); // Use __dirname for absolute path
  const formattedFilePath = path.join(formattedDirectoryPath, `${result.output_filename[0]}`);

  try {
    // Ensure the formatted directory exists
    await fs.promises.mkdir(formattedDirectoryPath, { recursive: true });

    // Decode the Base64 content and save to the file
    const buffer = Buffer.from(result.content_formated[0], 'base64');
    await fs.promises.writeFile(formattedFilePath, buffer);

    console.log(`Formatted file saved to: ${formattedFilePath}`);

    // Return the file path or any other relevant data
    return formattedFilePath;

  } catch (error) {
    console.error('Error creating directory or writing file:', error);
    throw new Error('File saving failed');
  }
};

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
 * @param {string} fileType - The type of the files (e.g., `formatted` or `qualified`) to look for within the `temp/{site}` directory.
 * 
 * @returns {Promise<string[]>} A promise that resolves to an array of file paths that have the `.txt` extension.
 */
export const getFiles = async (site: string, fileType: string): Promise<string[]> => {
    // Read all files in the 'temp/site' directory
    const siteName = site.replace(/\s+/g, '_'); // Ensure no spaces in site name
    const directoryPath = path.resolve(process.env.DEPOSIT_DIR ?? "", siteName, fileType);
    console.log('directoryPath ', directoryPath);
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