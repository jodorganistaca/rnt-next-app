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
    const pool = getPool("bd_" + dbName);

    // Define the query variable
    let query = '';

    // Adjust query based on the selected database
    switch (dbName) {
      // Thermie database
      case "thermie":
        switch (reqType) {
          // Request for the sites
          case 'site':
            query = `SELECT DISTINCT tss.cd_entite_hydro, cd_gen_entite_hydro, nom_entite_hydro
                      FROM t_station_sta tss
                      LEFT JOIN t_entite_hydro_ehy tehe ON tehe.cd_entite_hydro = tss.cd_entite_hydro
                      WHERE cd_milieu = '3'`;
            break;

          // Request for the stations
          case 'station':
            query = `SELECT tss.cd_station, tss.cd_entite_hydro, ST_X(ST_Transform(
                        ST_Point(tss.coord_x::numeric, tss.coord_y::numeric, srid.cd_epsg::int), 4326
                      )) AS long_station, ST_Y(ST_Transform(
                        ST_Point(tss.coord_x::numeric, tss.coord_y::numeric, srid.cd_epsg::int), 4326
                      )) AS lat_station
                      FROM t_station_sta tss
                      LEFT JOIN sandre.v_srid_cdproj_sandre_nsa022 srid ON srid.cd_proj = tss.type_proj`;
            break;

          // Request for the last saved data's date
          case "lastDate":
            query = `WITH q AS MATERIALIZED (
                        SELECT DISTINCT cd_point_eaux_surf, cd_station
                        FROM t_analyse_ana
                      )
                      SELECT s.cd_station, s.cd_entite_hydro, max(e.releve_dt_hr_v_mat_ana)
                      FROM diffusion.vm_evm_pose_releve e
                      INNER JOIN q ON q.cd_point_eaux_surf = e.pose_cd_point_eaux_surf 
                      INNER JOIN thermie.t_station_sta s ON s.cd_station = q.cd_station 
                      GROUP BY s.cd_station`;
            break;
        };
        break;

      // Plando database
      case "plando":
        query = `SELECT pe.code_lac,
                  pe.nom_lac,
                  pe.prof_max_pla,
                  pe.lat_pla,
                  pe.long_pla,
                  pe.prof_max_pla,
                  pe.cd_station,
                  pe.code_gene,
                  poly.geom
                FROM plan_eau pe 
                INNER JOIN geom.lac_topo_wgs84 poly ON poly.code_lac = pe.code_lac
                ORDER BY nom_lac ASC`;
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
      return NextResponse.json({ error: 'Aucune station trouvée' }, { status: 404 });
    }

  } catch (error) {
    console.error('Erreur lors de la récupération des stations:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
