// Imports
import React from 'react';
import { MapComponent } from '@/app/ui/station/map';
import { SelectComponentSite, SelectComponentStation } from '@/app/ui/station/select';
import { fetchSites, fetchStations } from '../lib/data';

export default async function Page(props: {
    searchParams?: Promise<{
      site?: string;
      station?: string;
    }>;
  }) {

  // Initialize the user inputs
  // const [inputLatitude, setInputLatitude] = useState<number>(51.5074);
  // const [inputLongitude, setInputLongitude] = useState<number>(-0.1278);
  // const [inputDepth, setInputDepth] = useState<string>('');
  // const [checkboxChecked, setCheckboxChecked] = useState<boolean>(false);
  // const [selectFunctionality, setSelectFunctionality] = useState<string>('');

  const searchParams = await props.searchParams;
  const query_site = searchParams?.site || '';
  const query_station = searchParams?.station || '';
  console.log('query', query_station)

  // Fetch sites and stations from the server API
  const sites = await fetchSites();
  const stations = await fetchStations(query_site);

  return (
    <div className="flex space-x-8">

      {/* Information section */}
      <div className="w-1/2">
        <h2 className="text-xl font-bold mb-4 text-center">Informations</h2>

        {/* Site & Station selection */}
        <div className="grid grid-cols-2 gap-4 mb-6">

          {/* Site selection */}
          <div>
            <label htmlFor="select_site" className="block text-md font-medium text-gray-700">Site</label>
            <SelectComponentSite
              items = {sites}
              displayKey = {"nom_lac"}
              valueKey = {"code_lac"}
            />
          </div>

          {/* Station selection */}
          <div>
            <label htmlFor="select_station" className="block text-md font-medium text-gray-700">Station théorique</label>
            <SelectComponentStation
              items = {stations}
              displayKey = {"nom_station"}
              valueKey = {"nom_station"}
            />
          </div>
        </div>

        {/* Geographical coordinates of the station */}
        <div className="grid grid-cols-2 gap-4 mb-2">

          {/* Latitude */}
          <div>
            <label htmlFor="latitude_station" className="block text-sm font-medium text-gray-700">Latitude du point de relève</label>
            {/* <input
              type="number"
              id="latitude_station"
              className="mt-1 block w-full p-1 border-gray-300 border-2 rounded-md"
              value={inputLatitude}
              onChange={(e) => setInputLatitude(Number(e.target.value))}
            /> */}
          </div>

          {/* Longitude */}
          <div>
            <label htmlFor="longitude_station" className="block text-sm font-medium text-gray-700">Longitude du point de relève</label>
            {/* <input
              type="number"
              id="longitude_station"
              className="mt-1 block w-full p-1 border-gray-300 border-2 rounded-md"
              value={inputLongitude}
              onChange={(e) => setInputLongitude(Number(e.target.value))}
            /> */}
          </div>
        </div>

        {/* Checkbox for the update of the coordinates */}
        <div className="mb-6">
          {/* <input required
            type="checkbox"
            id="checkbox_coordinates"
            className="mt-1"
            checked={checkboxChecked}
            onChange={(e) => setCheckboxChecked(e.target.checked)}
          /> */}
          <label htmlFor="checkbox_coordinates" className="text-sm font-medium text-gray-700 ml-2">Le point de relève a changé ?</label>
          <br></br>
          <label className="text-sm text-gray-400">Cochez cette case puis saisissez les nouvelles coordonnées.</label>
        </div>

        {/* Functionality of the system */}
        <div className="mb-6">
          <label htmlFor="select_functionality" className="block text-sm font-medium text-gray-700">Le matériel était-il fonctionnel au moment de la relève ?</label>
          {/* <select
            id="select_functionality"
            className="mt-1 block w-full p-2 rounded-lg"
            value={selectFunctionality}
            onChange={(e) => setSelectFunctionality(e.target.value)}
          >
            <option value="yes">Oui</option>
            <option value="no">Non</option>
          </select> */}
        </div>

        {/* Depth of the measures */}
        <div className="mb-6">
          <div>
            <label htmlFor="depth_station" className="block text-sm font-medium text-gray-700">Côte/profondeur à la relève, en mètres (optionnel)</label>
            {/* <input
              type="text"
              id="depth_station"
              className="mt-1 block w-full p-1 border-gray-300 border-2 rounded-md"
              value={inputDepth}
              onChange={(e) => setInputDepth(e.target.value)}
            /> */}
          </div>
        </div>
      </div>

      {/* Station visualization */}
      <div className="w-1/2">
        <h2 className="text-xl font-bold mb-4 text-center">Plan d'eau</h2>

        <div>
          {/* Map Visualization */}
          <div className="h-[calc(60vh)] sticky">
            <MapComponent 
              latitude = {50.483333}
              longitude = {3.283333}
              selectedSite= {query_site}
              selectedStation= {query_station}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

