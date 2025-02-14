// Imports
import { NextResponse } from 'next/server';
import { getPool } from '@/app/lib/db';

/**
 * Handles the GET request to retrieve data based on the provided query parameters.
 * The function queries a database based on the value of the 'db' and 'type' parameters in the request URL.
 * If no specific 'db' or 'type' is provided, defaults are used.
 * 
 * The function supports two databases: "thermie" and "plando". The logic varies depending on the selected database and the type of request.
 * - For the "thermie" database, it can retrieve either station data or the last data date for a specific station.
 * - For the "plando" database, it retrieves lake-related data including geographical information.
 * 
 * @param {Request} req - The incoming request object.
 * @returns {NextResponse} - Returns a JSON response with the queried data or an error message.
 */
export async function GET(req: Request): Promise<NextResponse> {
  try {
    // Extract the 'db' and 'type' parameters from the request URL   
    const url = new URL(req.url);
    const dbName = url.searchParams.get('db') || 'plando';
    const reqType = url.searchParams.get('type') || '';

    // Get the appropriate database pool based on the 'db' parameter
    const pool = getPool("bd_"+dbName);

    // Define the query variable
    let query = '';

    // Adjust query based on the selected database ('dbName')
    if (dbName === "thermie") {

        // Request for the stations
        if (reqType === 'station') {
            query = `SELECT *
                      FROM thermie.t_station_sta`;
        
        // Request for the last saved data's date
        } else if (reqType === "lastDate") {
            query = `WITH q AS MATERIALIZED (
                          SELECT DISTINCT cd_point_eaux_surf, cd_station
                          FROM t_analyse_ana)
                      SELECT s.cd_station, max(e.releve_dt_hr_v_mat_ana)
                      FROM diffusion.vm_evm_pose_releve e
                      INNER JOIN q ON q.cd_point_eaux_surf = e.pose_cd_point_eaux_surf 
                      INNER JOIN thermie.t_station_sta s ON s.cd_station = q.cd_station 
                      GROUP BY s.cd_station`;
        }

    // Request for the sites
    } else if (dbName === "plando") {
      query = `SELECT pe.code_lac,
                      pe.nom_lac,
                      pe.prof_max_pla,
                      pe.lat_pla,
                      pe.long_pla,
                      pe.cd_station,
                      pe.code_gene,
                      poly.geom
                FROM plan_eau pe 
                INNER JOIN geom.lac_topo_wgs84 poly ON poly.code_lac = pe.code_lac
                ORDER BY nom_lac ASC`;
    }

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
