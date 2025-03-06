'use server'

// Imports
import fs from 'fs';
import path from 'path';

/**
 * Retrieves the paths of `.txt` files in the `temp` directory.
 * 
 * This function reads the contents of the `temp` directory, filters the files that have a `.txt` extension,
 * and returns an array containing the absolute paths of these files.
 * 
 * @async
 * @function getFiles
 * @returns {Promise<string[]>} A promise that resolves to an array of file paths with the `.txt` extension.
 */
export const getFiles = async (): Promise<string[]> => {

    // Read all files in the 'temp' directory
    const files = await fs.promises.readdir('temp');

    // Filter the files that have the .txt extension
    const txtFiles = files.filter(file => path.extname(file).toLowerCase() === '.txt').map(file => `temp/${file}`);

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