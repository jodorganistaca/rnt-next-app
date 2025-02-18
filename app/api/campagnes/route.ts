// Imports
import { NextResponse } from 'next/server';
import { getPool } from '@/app/lib/db';

/**
 * Handles the GET request to retrieve data based on the provided query parameters.
 * The function queries the thermie database retrieving the producers of data.
 * 
 * @param {Request} req - The incoming request object.
 * @returns {NextResponse} - Returns a JSON response with the queried data or an error message.
 */
export async function GET(req: Request): Promise<NextResponse> {
  try {
    // Get the appropriate database pool based on the 'db' parameter
    const pool = getPool("bd_thermie");

    // Define the query variable
    let query = `SELECT nom_int, cd_int
                FROM sandre.tsa_intervenant_int
                WHERE st_int ~ '^Valid'
                ORDER BY nom_int asc`;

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
