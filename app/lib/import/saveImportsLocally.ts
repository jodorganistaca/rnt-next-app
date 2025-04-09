'use server'

// Imports 
import fs from 'fs/promises';
import { ImportTableRow } from '@/types/import';

/**
 * Saves an array of `ImportTableRow` objects to a JSON file.
 * 
 * @param {ImportTableRow[]} data - The array of data to be saved in the file.
 * @param {string} filename - The name of the file where the data will be saved.
 * @returns {Promise<void>} - A promise that resolves once the data is successfully saved, 
 * or returns an empty array if the file doesn't exist (ENOENT error).
 */
export const saveToFile = async (data: ImportTableRow[], filename: string) => {
    try {
        // Attempt to write the file
        await fs.writeFile(filename, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
        console.error('Error saving data to temp session file:', err);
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
    } catch (err: any) {
        if (err.code === 'ENOENT') {
            return [];
        } else {
            console.error('Error deleting the temp session file:', err);
            return [];
        }
    }
};

/**
 * Asynchronously removes a file from the file system.
 * 
 * @param {string} filename - The name or path of the file to be deleted.
 * @returns {Promise<void>} - A promise that resolves once the file is successfully removed,
 * or returns null if the file doesn't exist (ENOENT error).
 */
export const removeFile = async (filename: string) => {
    try {
        // Attempt to delete the file
        await fs.unlink(filename);
    } catch (err: any) {
        if (err.code === 'ENOENT') {
            console.error('No such file:', err);
            return null;
        } else {
            console.error('Error deleting the temp session file:', err);
        }
    }
}