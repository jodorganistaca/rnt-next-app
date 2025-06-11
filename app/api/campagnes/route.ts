// Imports
import { NextResponse } from 'next/server';
import { getPool } from '@/app/lib/db';

/**
 * Handles the GET request to retrieve interlocutors data into the thermie database.
 * 
 * @returns {NextResponse} - Returns a JSON response with the queried data or an error message.
 */
export async function GET(req: Request): Promise<NextResponse> {
  try {
    // Get the appropriate database pool based on the 'db' parameter
    const pool = getPool("bd_thermie");

    // Define the query
    const query = `SELECT cd_inc, nom_inc
          FROM sandre.tsa_interlocuteur_inc inc
          WHERE st_inc = 'Validé'
          ORDER BY nom_inc`;

    // Execute the query and fetch the results
    const result = await pool.query(query);
    
    // Check the results
    if (result && result.rows) {
      console.log("Données récupérées");
      return NextResponse.json(result.rows, { status: 200 });
    } else {
      console.error('Aucune donnée trouvée');
      return NextResponse.json({ error: 'Aucune station trouvée' }, { status: 404 });
    }

  } catch (error) {
    console.error('Erreur lors de la récupération des stations:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
