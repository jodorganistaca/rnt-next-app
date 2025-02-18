'use client'

// Imports
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
const MapComponent = dynamic(() => import('@/app/ui/station/mapComponent'), { ssr: false });
import { LatLngExpression } from 'leaflet';
import ReactDOMServer from 'react-dom/server';
import fetchData from '@/app/lib/station/fetchData';

/**
 * Page component that renders a user interface for selecting a site and station,
 * and displaying geographical and station-related data.
 *
 * It includes:
 * - A dropdown to select a site and station.
 * - Inputs for geographical coordinates (latitude, longitude) of the selected station.
 * - A checkbox to toggle the update of geographical coordinates.
 * - A dropdown to select the functionality of the system at the time of the station reading.
 * - An input field for entering the depth or level at the station.
 * - A dynamic map displaying the selected site's geographical location with a popup containing site and station information.
 *
 * The component fetches data for sites, stations, and dates using the `fetchData` custom hook.
 * It also manages state for user inputs, selected site, and station, as well as updates the map position and popup content based on the user's selection.
 *
 * @returns JSX.Element - The rendered Page component containing the forms for selecting data and the map visualization.
 */
export default function StationPage() {

  // Fetch data using the custom hook
  const { sites, stations, dates } = fetchData();

  // Initialize the variables
  const [inputLatitude, setInputLatitude] = useState<number | null>(null);
  const [inputLongitude, setInputLongitude] = useState<number | null>(null);
  const [inputDepth, setInputDepth] = useState<string>('');
  const [checkboxChecked, setCheckboxChecked] = useState<boolean>(false);
  const [selectFunctionality, setSelectFunctionality] = useState<string>('');
  const [selectedSite, setSelectedSite] = useState<string>('');
  const [selectedStation, setSelectedStation] = useState<string>('');
  const [position, setPosition] = useState<LatLngExpression>([46.227638, 2.213749]);
  const [popupContent, setPopupContent] = useState<string>("")

  // Filter stations based on selected site
  const filteredStations = stations.filter(station => station.cd_station === selectedSite);
  const filteredDates = dates.filter(date => date.cd_station === selectedSite);
  const lastDate = filteredDates.length > 0 ? new Date(filteredDates[0].max).toLocaleDateString("fr-FR") : "Aucune donnée";

  // Update latitude and longitude when the selected site changes
  useEffect(() => {
    if (selectedSite) {

      // Find the selected site by its code_lac
      const site = sites.find((site) => site.code_lac === selectedSite);

      // Update the latitude and longitude values and position of the marker
      if (site) {
        setInputLatitude(site.lat_pla);
        setInputLongitude(site.long_pla);
        setPosition([site.lat_pla, site.long_pla]);
      }
    }
  }, [selectedSite]);

  // Update the popup content whenever any value changes
  useEffect(() => {
    const htmlContent = ReactDOMServer.renderToString(
      <table className="table-auto w-full border-collapse">
        <tbody>
          <tr>
            <td className="border px-4 py-2 font-bold">Nom du site</td>
            <td className="border px-4 py-2 text-gray-600">{selectedSite || 'Non sélectionné'}</td>
          </tr>
          <tr>
            <td className="border px-4 py-2 font-bold">Code de la station</td>
            <td className="border px-4 py-2 text-gray-600">{selectedStation || 'Non sélectionné'}</td>
          </tr>
          <tr>
            <td className="border px-4 py-2 font-bold">Date de la dernière donnée bancarisée</td>
            <td className="border px-4 py-2 text-gray-600">{lastDate}</td>
          </tr>
        </tbody>
      </table>
    );
    setPopupContent(htmlContent);
  }, [selectedSite, selectedStation]);

  return (
    <div className="flex space-x-8">

      {/* Information Section */}
      <div className="w-1/2">
        <h2 className="text-xl font-bold mb-4 text-center">Informations</h2>

        {/* Site & Station selection */}
        <div className="grid grid-cols-2 gap-4 mb-6">

          {/* Site Selection */}
          <div>
            <label htmlFor="select_site" className="block text-md font-medium text-gray-700">Site</label>
            <select
                id="select_site"
                className="mt-1 block w-full p-2 rounded-lg"
                value={selectedSite}
                onChange={(e) => {
                  setSelectedSite(e.target.value);
                  setSelectedStation("");
                  setPosition(position)
                }
              }
            >
              {/* Placeholder */}
              <option value="" disabled hidden>
                Sélectionner un site...
              </option>

              {/* Available sites */}
              {sites.map((site) => {
              return (
                  <option key={site.code_lac} value={site.code_lac}>
                      {site.nom_lac}
                  </option>
              );
              })}
            </select>
          </div>

          {/* Station Selection */}
          <div>
            <label htmlFor="select_station" className="block text-md font-medium text-gray-700">Station théorique</label>
            <select
              id="select_station"
              className="mt-1 block w-full p-2 rounded-lg"
              value={selectedStation}
              onChange={(e) => setSelectedStation(e.target.value)}
            >
              {/* Placeholder */}
              <option value="" disabled hidden>
                Sélectionner une station...
              </option>

              {/* Available stations */}
              {filteredStations.length > 0 ? (
                filteredStations.map((station) => (
                  <option key={station.nom_station} value={station.nom_station}>
                    {station.nom_station}
                  </option>
                ))
              ) : (
                <option value="none" disabled>
                  Aucune station disponible
                </option>
              )}
            </select>
          </div>
        </div>

        {/* Geographical coordinates of the station */}
        <div className="grid grid-cols-2 gap-4 mb-2">

          {/* Latitude */}
          <div>
            <label htmlFor="latitude_station" className="block text-sm font-medium text-gray-700">Latitude du point de relève</label>
            <input
              type="number"
              id="latitude_station"
              className="mt-1 block w-full p-1 border-gray-300 border-2 rounded-md"
              value={inputLatitude !== null ? inputLatitude : ''}
              disabled={!checkboxChecked || !selectedStation}
              onChange={(e) => {
                // Retrieve the new latitude value if updated
                const newLatitude = e.target.value ? Number(e.target.value) : null;

                // Update the displayed latitude
                setInputLatitude(newLatitude);

                // Update the latitude position of the marker
                if (Array.isArray(position)) {
                  setPosition([newLatitude !== null ? newLatitude : position[0], position[1]]);
                }
              }}
            />
          </div>

          {/* Longitude */}
          <div>
            <label htmlFor="longitude_station" className="block text-sm font-medium text-gray-700">Longitude du point de relève</label>
            <input
              type="number"
              id="longitude_station"
              className="mt-1 block w-full p-1 border-gray-300 border-2 rounded-md"
              value={inputLongitude !== null ? inputLongitude : ''}
              disabled={!checkboxChecked || !selectedStation}
              onChange={(e) => {
                // Retrieve the new longitude value if updated
                const newLongitude = e.target.value ? Number(e.target.value) : null;

                // Update the displayed longitude
                setInputLongitude(newLongitude);

                // Update the longitude position of the marker
                if (Array.isArray(position)) {
                  setPosition([position[0], newLongitude !== null ? newLongitude : position[1]]);
                }
              }}
            />
          </div>
        </div>

        {/* Checkbox for the update of the coordinates */}
        <div className="mb-6">
          <input required
            type="checkbox"
            id="checkbox_coordinates"
            className="mt-1"
            checked={checkboxChecked}
            onChange={(e) => setCheckboxChecked(e.target.checked)}
          />
          <label htmlFor="checkbox_coordinates" className="text-sm font-medium text-gray-700 ml-2">Le point de relève a changé ?</label>
          <br></br>
          <label className="text-sm text-gray-400">Cochez cette case puis saisissez les nouvelles coordonnées.</label>
        </div>

        {/* Functionality of the system */}
        <div className="mb-6">
          <label htmlFor="select_functionality" className="block text-sm font-medium text-gray-700">Le matériel était-il fonctionnel au moment de la relève ?</label>
          <select
            id="select_functionality"
            className="mt-1 block w-full p-2 rounded-lg"
            value={selectFunctionality}
            onChange={(e) => setSelectFunctionality(e.target.value)}
          >
            <option value="yes">Oui</option>
            <option value="no">Non</option>
          </select>
        </div>

        {/* Depth of the measures */}
        <div className="mb-6">
          <div>
            <label htmlFor="depth_station" className="block text-sm font-medium text-gray-700">Côte/profondeur à la relève, en mètres (optionnel)</label>
            <input
              type="text"
              id="depth_station"
              className="mt-1 block w-full p-1 border-gray-300 border-2 rounded-md"
              value={inputDepth}
              onChange={(e) => setInputDepth(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Station visualization */}
      <div className="w-1/2">
        <h2 className="text-xl font-bold mb-4 text-center">Plan d'eau</h2>

        <div className="h-[calc(60vh)] sticky">
          <MapComponent selectedSite={selectedSite} position={position} popupContent={popupContent} />
        </div>
      </div>
    </div>
  );
}

