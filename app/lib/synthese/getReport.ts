'use server'

// Imports
import { ImportTableRow } from '@/types/import';
import fs from 'fs';
import { loadFromFile } from '../import/saveImportsLocally';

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
    const imagePaths = [
        'public/logo_LAQ_texte.png',
        'public/logos_ensemble.png'
    ];

    // Convert them to base 64 images
    let base64Images: string[] = []
    imagePaths.forEach((path) => {
        base64Images.push(fs.readFileSync(path).toString('base64'));
    })

    // Get the imported items
    const importedItems = await loadFromFile("temp/importedItems.json");
    const itemTable = generateFileTable(importedItems);

    return `
<div style="display: flex; justify-content: center; align-items: center; text-align: center">   
    <img 
        src="data:logo_LAQ_texte.png;base64,${base64Images[0]}" 
        height="100"
        style="margin-right: 10px"
    />
    <img src="data:logos_ensemble.png;base64,${base64Images[1]}" height="100"/>
</div>

<h2 style="text-align: center; margin: 10px;">Fiche de synthèse de la qualification des données</h2>

<div style="color: darkgray; text-align: center; margin-top: 0">
    <h4> 
        Données qualifiées et formatées selon les codes SANDRE le <b><i>${sessionData["user_date_readable"]}</i></b> sous la version 
        <b><i>1</i></b> de LAQ<br>
        Gestionnaire des données : Pôle ECLA
    </h4>
</div>

<div style="font-size: 12px; margin-bottom: 10px">
    <br>
    <b> Accessibilité des données : </b> ${sessionData["acces_donnees"]}<br>
    Pour visualiser les données déposées, rendez-vous sur 
    <a href="https://dashboard.ecla.inrae.fr/lacs-temperatures-suivi-en-continu">
        https://dashboard.ecla.inrae.fr/lacs-temperatures-suivi-en-continu
    </a> 
    lorsque celles-ci auront été bancarisées.
    Pour nous contacter : <a href="mailto:thermie-pe-aix@inrae.fr">thermie-pe-aix@inrae.fr</a>.
</div>

<h4 style="margin-bottom: 10px; margin-top: 0">
    Informations relatives à la campagne de mesure    
</h4>

<div style="font-size: 12px; line-height: 1.6; margin-top: 0; margin-bottom: 10px">
    <b> Responsable de l'intervention : </b> ${sessionData["responsable_intervention"]}<br>
    <b> Producteur de données : </b> ${sessionData["producteur_mesure"]}<br>
    <b> Adresse mail du responsable de la qualification et de la bancarisation : </b>
    <a href=${sessionData["user_mail"]}>${sessionData["user_mail"]}</a>
</div>
    
<h4 style="margin-bottom: 10px; margin-top: 0">
    Station de mesure  
</h4>

<div style="font-size: 12px; line-height: 1.6; margin-top: 0; margin-bottom: 10px">
    <b> Entité hydrographique / site : </b> ${sessionData["site"]}<br>
    <b> Station :</b> ${sessionData["station"]}<br>
    <b> Coordonnées de la station en degrés décimaux (WGS84) : </b> Latitude ${sessionData["latitude_station"]} ; Longitude ${sessionData["longitude_station"]}<br>
</div>

<h4 style="margin-bottom: 10px; margin-top: 0">
    Paramètres sélectionnés 
</h4>

<div style="font-size: 12px; line-height: 1.6; margin-top: 0; margin-bottom: 10px">
    <b> Période d'acquisition : </b> du ${sessionData["jour_debut_mesure"]} ${sessionData["heure_debut_mesure"]} 
    au ${sessionData["jour_fin_mesure"]} ${sessionData["heure_fin_mesure"]}<br>
    <b> Paramètre(s) mesuré(s) :</b> ${sessionData["parametre_mesure"]}<br>
    <i> Sélectionné(s) parmi les choix possibles suivants : Température, Pression, Oxygène dissous, 
    Taux de saturation en oxygène, Intensité lumineuse et Conductivité. </i><br>
</div>
    
<h4 style="margin-bottom: 10px; margin-top: 0">
    La qualification
</h4>

<div style="font-size: 12px; line-height: 1.6; margin-top: 0; margin-bottom: 10px">
    <b> Type de qualification effectuée sur les données : </b> Qualification automatique seule<br>
</div>
    
<h4 style="margin-bottom: 10px; margin-top: 0">
    Détail des fichiers lus
</h4>

${itemTable}`;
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