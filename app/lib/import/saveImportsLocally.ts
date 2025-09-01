'use server'

// Imports 
import fs from 'fs/promises';
import { ImportTableRow } from '@/types/import';
import path from 'path';

/**
 * Custom error type for errors with a code property (typically for file system errors in Node.js).
 * 
 * @class FileError
 * @extends {Error}
 * 
 * @param {string} message - The error message to describe the error.
 * @param {string} [code] - Optional error code (e.g., 'ENOENT') related to file system errors.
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
        const filePath = path.resolve(process.env.DEPOSIT_DIR ?? "", filename);

        console.log(`[saveToFile] Writing to: ${filePath}`);
        console.log(`[saveToFile] Data length: ${Array.isArray(data) ? data.length : 'Not array'}`);
        // Attempt to write the file
        await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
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
 * Type guard function that checks whether the provided error object
 * includes a `code` and `message` property, typically seen in Node.js errors
 * such as those thrown by the `fs` module (e.g., ENOENT).
 *
 * This function ensures type safety when accessing error properties by
 * narrowing the type from `unknown` to a more specific structure.
 *
 * @param {unknown} error - The error object to be checked.
 * @returns {error is { code: string; message: string }} - Returns `true` if the error
 * object includes a `code` and `message` property; otherwise, returns `false`.
 */
function hasErrorCode(error: unknown): error is { code: string; message: string } {
    if (typeof error === 'object' && error !== null) {
      const maybeError = error as Record<string, unknown>;
      return typeof maybeError.code === 'string' && typeof maybeError.message === 'string';
    }
    return false;
  }

/**
 * Loads an array of `ImportTableRow` objects from a JSON file.
 * 
 * @param {string} filename - The name of the file to read data from.
 * @returns {Promise<ImportTableRow[]>} - A promise that resolves with the parsed array from the file, or returns an empty array if an error occurs.
 */
export const loadFromFile = async (filename: string): Promise<ImportTableRow[]> => {
    try {
        const filePath = path.resolve(process.env.DEPOSIT_DIR ?? "", filename);
        // Attempt to read the file
        const fileData = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(fileData) as ImportTableRow[];
    } catch (err: unknown) {
        // Type narrowing to check if it's a Node.js FileError
        if (hasErrorCode(err) && err.code === 'ENOENT') {
            return [];
        }  else if (err instanceof Error) {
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
        const filePath = path.resolve(process.env.DEPOSIT_DIR ?? "", filename);
        // Attempt to delete the file
        await fs.unlink(filePath);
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