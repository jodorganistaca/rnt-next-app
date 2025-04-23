'use server'

// Imports
import { ImportTableRow } from '@/types/import';
import fs from 'fs';
import { loadFromFile } from '../import/saveImportsLocally';
import path from 'path';

/**
 * Generates a report by processing session data and generating necessary assets.
 * 
 * This function retrieves logo images, converts them to base64, loads imported items 
 * from a JSON file, and generates a table for the imported items. It is part of the process 
 * of compiling data for the report.
 * 
 * @param {Object} sessionData - A key-value pair object containing session data to be used 
 *                               in generating the report.
 * 
 * @returns {Promise<string>} A promise that resolves to a string, which will likely represent 
 *                            the content of the report.
 */
export const computeReport = async (sessionData: { [key: string]: string }) => {

    // Get the logo images for the report
    const imagePaths = {
        'laq': 'public/logo_LAQ_texte.png',
        'logos': 'public/logos_ensemble.png'
    };

    // Convert them to base 64 images
    const base64Images: { [key: string]: string } = {}
    Object.entries(imagePaths).forEach(([name, path]) => {
        base64Images[name] = fs.readFileSync(path).toString('base64');
    })

    // Get the imported items
    const importedItems = await loadFromFile(sessionData['user_mail']+"_"+sessionData['user_date']+"_"+"importedItems.json");
    const itemTable = generateFileTable(importedItems);
    
    // Read the MDX file for the report 
    const reportPath = path.resolve(process.cwd(), "content", "report.mdx");
    let mdxContent = fs.readFileSync(reportPath, "utf-8");

    // Dynamic variables to replace in the MDX content
    const reportValues: Record<string, string | number | Record<string, string | number>> = {
        base64Images,
        sessionData,
        itemTable,
    };

    // Replace the variables with the content in the markdown
    Object.entries(reportValues).forEach(([key, value]) => {
        if (typeof value === "object" && value !== null && !Array.isArray(value)) {
            Object.entries(value).forEach(([arg, content]) => {
                if (typeof content === "string" || typeof content === "number") {
                    mdxContent = mdxContent.replace(new RegExp(`\\{${key}\\.${arg}\\}`, "g"), String(content));
                }
            });
        } else if (typeof value === "string" || typeof value === "number") {
            mdxContent = mdxContent.replace(new RegExp(`\\{${key}\\}`, "g"), String(value));
        }
    });

    return mdxContent;
}

/**
 * Generates an HTML table representing a list of imported data items.
 * 
 * This function takes an array of `ImportTableRow` objects and generates an HTML table with 
 * headers such as "File Name", "Start Date", "End Date", "Time Zone", "Parameter(s)", 
 * "Sensor Serial Number", and "Sensor Model". Each row in the table corresponds to one item 
 * in the provided data, and it fills in the values accordingly.
 * 
 * @param {ImportTableRow[]} data - An array of objects containing the data to be displayed in the table. 
 *                                 Each object should include keys corresponding to the table columns.
 * 
 * @returns {string} The generated HTML string representing the table, which can be embedded into a report or webpage.
 */
function generateFileTable(data: ImportTableRow[]) {
    // Initialize the html variable
    let html = '<div><table style="width: 100%; border-collapse: collapse;">';

    // Add the header
    html += '<tr>';
    const headers = ['Nom du fichier', 'Date de début', 'Date de fin', 'Fuseau Horaire', 'Paramètre(s)', 'Numéro de série du capteur', 'Modèle du capteur'];
    headers.forEach(header => {
        html += `<th style="border: 1px solid black; padding: 6px; text-align: center; font-size: 12px">${header}</th>`;
    });
    html += '</tr>';

    // Add the data rows
    data.forEach(item => {
        html += '<tr>';
        Object.entries(item).forEach(([key, value]) => {
            if (["fileName", "startDate", "endDate", "timezone", "parametre", "sensorSerialNumber", "sensorModel"].includes(key)) {
                html += `<td style="border: 1px solid black; padding: 6px; text-align: center; font-size: 12px">${value}</td>`;
            }
        });
        html += '</tr>';
    });

    // Complete the html string
    html += '</table></div>';

    return html;
}