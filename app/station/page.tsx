'use client'

// Imports
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
const MapComponent = dynamic(() => import('@/app/ui/station/mapComponent'), { ssr: false });
import { LatLngExpression } from 'leaflet';
import ReactDOMServer from 'react-dom/server';
import fetchData from '@/app/lib/station/fetchData';
const Select = dynamic(() => import('react-select'), { ssr: false });
import { customSelectStyles } from '../ui/customStyles';
import { useLayout } from '../layout';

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

  // Retrieve the validation state hook 
  const { setPageValid } = useLayout();

  // Fetch data using the custom hook
  const { sites, stations, dates, isLoading } = fetchData();

  // Get the site & station if existing in the session storage
  const site = sessionStorage.getItem("site");
  const station = sessionStorage.getItem("station");
  const latitudeStation = sessionStorage.getItem("latitude_station");
  const longitudeStation = sessionStorage.getItem("longitude_station");

  // Initialize the variables
  const [inputLatitude, setInputLatitude] = useState<number | null>(latitudeStation ? JSON.parse(latitudeStation) : null);
  const [inputLongitude, setInputLongitude] = useState<number | null>(longitudeStation ? JSON.parse(longitudeStation) : null);
  const [checkboxChecked, setCheckboxChecked] = useState<boolean>(false);
  const [selectedSite, setSelectedSite] = useState<any>(site ? JSON.parse(site) : null);
  const [selectedStation, setSelectedStation] = useState<any>(station ? JSON.parse(station) : null);
  const [position, setPosition] = useState<LatLngExpression>(latitudeStation && longitudeStation 
    ? [JSON.parse(latitudeStation), JSON.parse(longitudeStation)] 
    : [46.227638, 2.213749]);
  const [popupContent, setPopupContent] = useState<string>("");

  // Filter stations based on selected site
  const filteredStations = selectedSite 
    ? stations.filter(station => station.cd_station === selectedSite.value) 
    : [];
  const filteredDates = selectedSite
    ? dates.filter(date => date.cd_station === selectedSite.value)
    : dates;
  const lastDate = filteredDates.length > 0 
    ? new Date(filteredDates[0].max).toLocaleDateString("fr-FR") 
    : "Aucune donnée";

  // Update latitude and longitude when the selected site changes
  useEffect(() => {
    if (selectedSite) {

      // Find the selected site by its code_lac
      const site = sites.find((site) => site.code_lac === selectedSite.value);

      // Update the latitude and longitude values and position of the marker
      if (site) {
        setInputLatitude(site.lat_pla);
        setInputLongitude(site.long_pla);
        setPosition([site.lat_pla, site.long_pla]);
        sessionStorage.setItem("latitude_station", JSON.stringify(site.lat_pla));
        sessionStorage.setItem("longitude_station", JSON.stringify(site.long_pla));
      }
    } else {
      // Reset latitude and longitude
      setInputLatitude(null);
      setInputLongitude(null);
      setPosition([46.227638, 2.213749]);
      sessionStorage.removeItem("latitude_station");
      sessionStorage.removeItem("longitude_station");
    }
  }, [selectedSite]);

  // Update the popup content whenever any value changes
  useEffect(() => {
    const htmlContent = ReactDOMServer.renderToString(
      <table className="table-auto w-full border-collapse">
        <tbody>
          <tr>
            <td className="border px-4 py-2 font-bold">Nom du site</td>
            <td className="border px-4 py-2 text-gray-600">{selectedSite ? selectedSite.value : 'Non sélectionné'}</td>
          </tr>
          <tr>
            <td className="border px-4 py-2 font-bold">Code de la station</td>
            <td className="border px-4 py-2 text-gray-600">{selectedStation ? selectedStation.value : 'Non sélectionné'}</td>
          </tr>
          <tr>
            <td className="border px-4 py-2 font-bold">Date de la dernière donnée bancarisée</td>
            <td className="border px-4 py-2 text-gray-600">{selectedStation ? lastDate : 'Aucune donnée'}</td>
          </tr>
        </tbody>
      </table>
    );
    setPopupContent(htmlContent);
  }, [selectedSite, selectedStation, lastDate]);

  // Update the validation boolean
  useEffect(() => {
    const isValid = selectedStation ? true : false;

    // Transfer the validation to the main layout
    setPageValid(isValid);
  }, [selectedStation]);

  return (
    <div className="flex space-x-8">

      {/* Information Section */}
      <div className="w-1/2">
        <h2 className="text-xl font-bold mb-4 text-center">Informations</h2>

        {/* Site & Station selection */}
        <div className="grid grid-cols-2 gap-4 mb-6">

          {/* Site Selection */}
          <div>
            <label htmlFor="select_site" className="block font-medium text-gray-700">Site</label>
            <Select 
              inputId="select_site"
              className="mt-1 block w-full"
              placeholder="Sélectionner un site..."
              styles={customSelectStyles}
              isClearable
              isSearchable
              value={selectedSite}
              isLoading={isLoading}
              onChange={(selected) => {
                setSelectedSite(selected);
                setSelectedStation("");
                setPosition(position);
                sessionStorage.setItem("site", JSON.stringify(selected))
              }}
              options={sites.map(site => ({
                  value: site.code_lac,
                  label: site.nom_lac
                }))
              }
            />
          </div>

          {/* Station Selection */}
          <div>
            <label htmlFor="select_station" className="block font-medium text-gray-700">Station théorique</label>
            <Select 
              inputId="select_station"
              className="mt-1 block w-full"
              placeholder="Sélectionner une station..."
              styles={customSelectStyles}
              isClearable
              isSearchable
              value={selectedStation}
              onChange={(e) => {
                setSelectedStation(e);
                sessionStorage.setItem("station", JSON.stringify(e))
              }}
              options={filteredStations.length > 0 ? (
                filteredStations.map((station) => ({
                  value: station.nom_station,
                  label: station.nom_station
                }))
              ) : ([{
                value: "none",
                label: "Aucune station disponible",
                isDisabled: true
              }])}
            />
          </div>
        </div>

        {/* Geographical coordinates of the station */}
        <div className="grid grid-cols-2 gap-4 mb-2">

          {/* Latitude */}
          <div>
            <label htmlFor="latitude_station" className="block font-medium text-gray-700">Latitude du point de relève</label>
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
                sessionStorage.setItem("latitude_station", JSON.stringify(newLatitude));

                // Update the latitude position of the marker
                if (Array.isArray(position)) {
                  setPosition([newLatitude !== null ? newLatitude : position[0], position[1]]);
                }
              }}
            />
          </div>

          {/* Longitude */}
          <div>
            <label htmlFor="longitude_station" className="block font-medium text-gray-700">Longitude du point de relève</label>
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
                sessionStorage.setItem("longitude_station", JSON.stringify(newLongitude));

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
          <label htmlFor="select_functionality" className="block font-medium text-gray-700">Le matériel était-il fonctionnel au moment de la relève ?</label>
          <Select 
            inputId="select_functionality"
            className="mt-1 block w-full"
            defaultValue={{value: "yes", label: "Oui"}}
            styles={customSelectStyles}
            options={[
              {value: "yes", label: "Oui"},
              {value: "no", label: "Non"}
            ]}
          />
        </div>

        {/* Depth of the measures */}
        <div className="mb-6">
          <div>
            <label htmlFor="depth_station" className="block font-medium text-gray-700">Côte/profondeur à la relève, en mètres (optionnel)</label>
            <input
              type="text"
              id="depth_station"
              className="mt-1 block w-full p-1 border-gray-300 border-2 rounded-md"
              onChange={(e) => sessionStorage.setItem("z_station", JSON.stringify(e.target.value))}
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

