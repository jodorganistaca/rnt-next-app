// Imports
import postgres from 'postgres';
import { NextResponse } from 'next/server';
import { Site } from './definitions';

// Database configuration
const sql_plando = postgres(process.env.POSTGRES_URL_PLANDO!, { ssl: 'require' });
const sql_thermie = postgres(process.env.POSTGRES_URL_THERMIE!, { ssl: 'require' });

export async function fetchSites(){
  try{
    const data = await sql_plando<Site[]>
      `SELECT pe.code_lac,
              pe.nom_lac,
              pe.prof_max_pla,
              pe.lat_pla,
              pe.long_pla,
              pe.cd_station,
              pe.code_gene,
              poly.geom
        FROM plan_eau pe 
        INNER JOIN geom.lac_topo_wgs84 poly ON poly.code_lac = pe.code_lac
        ORDER BY pe.nom_lac asc`;
    
    return data;

  }catch(error){
    console.error('Database Error:', error);
    throw new Error('Failed to fetch stations data.');
  }
}

export async function fetchStations(station: string | ""){
  try{
    const data = await sql_thermie<Site[]>
      `SELECT *
      FROM thermie.t_station_sta
      WHERE cd_station = ${station}`;
    
    return data;

  }catch(error){
    console.error('Database Error:', error);
    throw new Error('Failed to fetch stations data.');
  }
}