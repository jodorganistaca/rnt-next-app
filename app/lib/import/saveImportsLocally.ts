'use server'

// Imports 
import fs from 'fs/promises';
import { ImportTableRow } from '@/types/import';

/**
 * Custom error type for errors with a code property (typically for file system errors in Node.js).
 */
class FileError extends Error {
    code?: string;
    constructor(message: string, code?: string) {
      super(message);
      this.name = 'FileError';
      this.code = code;
    }
}

/**
 * Saves an array of `ImportTableRow` objects to a JSON file.
 * 
 * @param {ImportTableRow[]} data - The array of data to be saved in the file.
 * @param {string} filename - The name of the file where the data will be saved.
 * @returns {Promise<void>} - A promise that resolves once the data is successfully saved, 
 * or returns an empty array if the file doesn't exist (ENOENT error).
 */
export const saveToFile = async (data: ImportTableRow[], filename: string): Promise<void> => {
    try {
        // Attempt to write the file
        await fs.writeFile(filename, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err: unknown) {
        // Type narrowing to check if it's a Node.js FileError
        if (err instanceof FileError) {
            console.error('Error saving data to temp session file:', err.message, err.code);
        } else if (err instanceof Error) {
            console.error('General error saving data to file:', err.message);
        } else {
            console.error('Unknown error occurred:', err);
        }
    }
};

/**
 * Loads an array of `ImportTableRow` objects from a JSON file.
 * 
 * @param {string} filename - The name of the file to read data from.
 * @returns {Promise<ImportTableRow[]>} - A promise that resolves with the parsed array from the file, or returns an empty array if an error occurs.
 */
export const loadFromFile = async (filename: string): Promise<ImportTableRow[]> => {
    try {
        // Attempt to read the file
        const fileData = await fs.readFile(filename, 'utf-8');
        return JSON.parse(fileData) as ImportTableRow[];
    } catch (err: unknown) {
        // Type narrowing to check if it's a Node.js FileError
        if (err instanceof FileError && err.code === 'ENOENT') {
            return [];
        } else if (err instanceof Error) {
            console.error('Error reading the temp session file:', err.message);
        } else {
            console.error('Unknown error occurred while reading the file:', err);
        }
        return [];
    }
};

/**
 * Asynchronously removes a file from the file system.
 * 
 * @param {string} filename - The name or path of the file to be deleted.
 * @returns {Promise<void>} - A promise that resolves once the file is successfully removed,
 * or returns null if the file doesn't exist (ENOENT error).
 */
export const removeFile = async (filename: string): Promise<void | null> => {
    try {
        // Attempt to delete the file
        await fs.unlink(filename);
    } catch (err: unknown) {
        // Type narrowing to check if it's a Node.js Error
        if (err instanceof FileError && err.code === 'ENOENT') {
            console.error('No such file:', err.message);
            return null;
        } else if (err instanceof Error) {
            console.error('Error deleting the temp session file:', err.message);
        } else {
            console.error('Unknown error occurred while deleting the file:', err);
        }
    }
}