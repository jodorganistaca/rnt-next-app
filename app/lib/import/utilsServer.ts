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
  const formattedDirectoryPath = path.join('temp', siteName, 'formatted'); // Use __dirname for absolute path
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




