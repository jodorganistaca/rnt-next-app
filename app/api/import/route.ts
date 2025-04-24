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
