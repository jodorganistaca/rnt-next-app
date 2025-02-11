import { NextResponse } from 'next/server';

// export async function GET(req: Request) {
//   try {
//     // Récupérer le paramètre 'db' depuis l'URL de la requête
//     const url = new URL(req.url);
//     const db = url.searchParams.get('db') || 'plando';

//     // Vérification du paramètre 'db' et ajustement de la logique SQL en conséquence
//     let query = '';
//     let pool;
//     if (db === 'thermie_station') {
//       // Requête SQL spécifique pour 'thermie'
//       query = `SELECT *
//                 FROM thermie.t_station_sta`;
//       pool = pool_thermie
//     } else if (db === "thermie_pts") {
//       // Requête par défaut ou gestion de la base de données "plando"
//       query = `WITH q AS MATERIALIZED (
//                 SELECT DISTINCT cd_point_eaux_surf, cd_station, cd_param_ana
//                 FROM t_analyse_ana
//                 WHERE cd_param_ana = '1301')
//               SELECT q.cd_station, pp.cd_point_eaux_surf, pp.coord_x, pp.coord_y, pp.dt_mise_en_serv, pp.dt_mise_hs, q.cd_param_ana
//               FROM thermie.t_point_prelev_pnt pp
//               INNER JOIN q ON q.cd_point_eaux_surf = pp.cd_point_eaux_surf
//               ORDER BY cd_station ASC`;
//       pool = pool_thermie
//     } else {
//       // Requête par défaut ou gestion de la base de données "plando"
//       query = `SELECT pe.code_lac,
//                       pe.nom_lac,
//                       pe.prof_max_pla,
//                       pe.lat_pla,
//                       pe.long_pla,
//                       pe.cd_station,
//                       pe.code_gene,
//                       poly.geom
//                 FROM plan_eau pe 
//                 INNER JOIN geom.lac_topo_wgs84 poly ON poly.code_lac = pe.code_lac`;
//       pool = pool_plando
//     }

//     // Effectuer la requête pour récupérer les options depuis la base de données
//     const result = await pool.query(query);
    
//     // Vérification du résultat
//     if (result && result.rows) {
//       console.log("Données récupérées");
//       return NextResponse.json(result.rows, { status: 200 });
//     } else {
//       console.error('Aucune donnée trouvée');
//       return NextResponse.json({ error: 'Aucune station trouvée' }, { status: 404 });
//     }

//   } catch (error) {
//     console.error('Erreur lors de la récupération des stations:', error);
//     return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
//   }
// }
