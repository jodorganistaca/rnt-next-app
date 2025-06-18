// Imports
import { NextResponse } from 'next/server';
import { getPool } from '@/app/lib/db';

/**
 * Handles the GET request to retrieve data based on the provided query parameters.
 * The function queries the thermie database retrieving the interlocutors and producers of data.
 * 
 * @returns {NextResponse} - Returns a JSON response with the queried data or an error message.
 */
export async function GET(req: Request): Promise<NextResponse> {
  try {
    // Get the appropriate database pool based on the 'db' parameter
    const pool = getPool("bd_thermie");

    // Extract the 'db' and 'type' parameters from the request URL   
    const url = new URL(req.url);
    const reqType = url.searchParams.get('type') || '';

    // Define the query variable
    let query = '';

    // Adjust query based on the selected type
    switch (reqType) {
      // Request for the interlocutor
      case 'interlocutor':
        query = `SELECT cd_inc, nom_inc
              FROM sandre.tsa_interlocuteur_inc inc
              WHERE st_inc = 'Validé'
              ORDER BY nom_inc`;
        break;

      // Request for the producers
      case 'producer':
        query = `SELECT nom_int, cd_int
              FROM sandre.tsa_intervenant_int
              WHERE st_int ~ '^Valid'
              ORDER BY nom_int asc`;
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
      return NextResponse.json({ error: 'Aucun interlocuteur trouvée' }, { status: 404 });
    }

  } catch (error) {
    console.error('Erreur lors de la récupération des interlocuteurs:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
