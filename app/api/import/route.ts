// Imports
import { NextResponse } from 'next/server';
import { getPool } from '@/app/lib/db';

/**
 * Handles the GET request to retrieve data based on the provided query parameters.
 * The function queries the thermie database retrieving the sensors data.
 * 
 * @param {Request} req - The incoming request object.
 * @returns {NextResponse} - Returns a JSON response with the queried data or an error message.
 */
export async function GET(req: Request): Promise<NextResponse> {
  try {
    // Extract the 'type' parameter from the request URL   
    const url = new URL(req.url);
    const reqType = url.searchParams.get('type') || '';

    // Get the appropriate database pool
    const pool = getPool("bd_thermie");

    // Define the query variable
    let query = '';

    // Define the query variable
    switch (reqType) {
        case "sensor":
            query = `SELECT DISTINCT mod_mat_ana_temp as name
                            FROM t_mat_ana_mat`;
            break;

        case "unit":
            query = `SELECT cd_urf, lb_urf, sym_urf
                        FROM sandre.tsa_unite_mesure_urf
                        WHERE st_urf = 'Validé'`;
            break;

        case "method":
            query = `SELECT cd_met, nom_met
                        FROM sandre.tsa_methode_met
                        WHERE st_met = 'Validé'`;
            break;
    }

    // Execute the query and fetch the results
    const result = await pool.query(query);
    
    // Check the results
    if (result && result.rows) {
      console.log("Données récupérées");
      return NextResponse.json(result.rows, { status: 200 });
    } else {
      console.error('Aucune donnée trouvée');
      return NextResponse.json({ error: 'Aucun capteur trouvé' }, { status: 404 });
    }

  } catch (error) {
    console.error('Erreur lors de la récupération des données capteurs:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

/**
 * Handles the POST request to retrieve the model of a sensor based on its serial number.
 * The function queries the `bd_thermie` database to find the corresponding sensor model.
 * 
 * @param {Request} req - The incoming request object containing the sensor serial number in the body.
 * @returns {NextResponse} - Returns a JSON response with the sensor model if found, null if not found,
 *                           or an error message if the request is invalid or a server error occurs.
 */
export async function POST(req: Request): Promise<NextResponse> {
  try {
    // Parse the JSON body and extract the serial number
    const { serialNumber } = await req.json();

    // Check if the serial number was provided
    if (!serialNumber) {
      return NextResponse.json({ error: 'Missing serial number' }, { status: 400 });
    }

    // Get a database connection from the pool
    const pool = getPool("bd_thermie");

    // SQL query to retrieve the sensor model for the given serial number
    const query = `
      SELECT mod_mat_ana_temp AS sensorModel
      FROM t_mat_ana_mat
      WHERE ref_mat_ana_temp = $1
        AND ref_mat_ana_temp NOT LIKE 'inconnue'
        AND id_typ_mat IS NOT NULL
    `;

    // Execute the query with the provided serial number
    const result = await pool.query(query, [serialNumber]);

    // Return the sensor model if found, otherwise return null
    if (result.rows.length > 0) {
      return NextResponse.json({ sensorModel: result.rows[0].sensormodel }, { status: 200 });
    } else {
      return NextResponse.json({ sensorModel: null }, { status: 200 }); // No match is OK
    }

  } catch (error) {
    console.error('Erreur lors de la recherche du modèle de capteur:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
