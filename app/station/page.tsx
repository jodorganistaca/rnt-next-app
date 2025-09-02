'use client'

// Imports
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
const MapComponent = dynamic(() => import('@/app/ui/station/mapComponent'), { ssr: false });
import { LatLngExpression } from 'leaflet';
import ReactDOMServer from 'react-dom/server';
import useFetchData from '@/app/lib/station/fetchData';
const Select = dynamic(() => import('react-select'), { ssr: false });
import { customSelectStyles } from '../ui/customStyles';
import { useLayout } from '../layout';
import { AddSiteModal } from '../ui/station/addSiteModal';
import { AddStationModal } from '../ui/station/addStationModal';
import { useRouter, usePathname } from 'next/navigation';
import { redirectUser } from '../lib/redirect';
import { loadFromFile, removeFile } from '../lib/import/saveImportsLocally';
import { removeComputedFiles } from '../lib/putDepositFiles';
import CircularProgress from '@mui/material/CircularProgress';
import { SelectOption } from '@/types/globals';
import { UserModal } from '../ui/header/userModal';
import { Station } from '@/types/station';
import { showToast } from '../lib/campagne/utilsClient';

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

  // Retrieve the current URL
  const router = useRouter();
  const pathname = usePathname();

  // Fetch data using the custom hook
  const { sites, stations, dates, isLoading } = useFetchData();

  // Initialize the session parameters
  const [, setSite] = useState<string | null>(null);
  const [, setStation] = useState<string | null>(null);
  const [latitudeStation, setLatitudeStation] = useState<string | null>(null);
  const [longitudeStation, setLongitudeStation] = useState<string | null>(null);
  const [newPointDate, setNewPointDate] = useState<string | null>(null);
  const [oldPointDate, setOldPointDate] = useState<string | null>(null);

  // Initialize the variables
  const [filteredStations, setFilteredStations] = useState<Station[]>([]);
  const [inputLatitude, setInputLatitude] = useState<number | null>(latitudeStation ? Number(latitudeStation) : null);
  const [inputLongitude, setInputLongitude] = useState<number | null>(longitudeStation ? Number(longitudeStation) : null);
  const [checkboxChecked, setCheckboxChecked] = useState<boolean>(false);
  const [selectedSite, setSelectedSite] = useState<SelectOption | null>(null);
  const [selectedStation, setSelectedStation] = useState<SelectOption | null>(null);
  const [selectedStartDatePoint, setSelectedStartDatePoint] = useState<string>(newPointDate ? newPointDate : (new Date()).toISOString().split('T')[0]);
  const [selectedEndDatePoint, setSelectedEndDatePoint] = useState<string>(oldPointDate ? oldPointDate : (new Date()).toISOString().split('T')[0]);
  const [selectedDepth, setSelectedDepth] = useState<number | null>(null);
  const [selectedTypeDepth, setSelectedTypeDepth] = useState<string>("profondeur");
  const [position, setPosition] = useState<LatLngExpression>(latitudeStation && longitudeStation
    ? [Number(latitudeStation), Number(longitudeStation)]
    : [46.227638, 2.213749]);
  const [popupContent, setPopupContent] = useState<string>("");
  const [isModalSiteOpen, setIsModalSiteOpen] = useState<boolean>(false);
  const [isModalStationOpen, setIsModalStationOpen] = useState<boolean>(false);
  const [loadPage, setLoadPage] = useState(true);
  const [userMail, setUserMail] = useState<string | null>(null);
  const [isUserInfoCompleted, setIsUserInfoCompleted] = useState<boolean>(false);
  const [validMessage, setValidMessage] = useState<string | null>(null);
  const [invalidMessage, setInvalidMessage] = useState<string | null>(null);

  // Initialize the page
  useEffect(() => {
    // Restrict the access of the page
    async function checkAccess() {
      await redirectUser(router, pathname);
      setLoadPage(false);
    }
    checkAccess();

    // Retrieve the session parameters otherwise
    if (typeof window !== "undefined") {
      const sessionData = {
        "site": setSite,
        "station": setStation,
        "latitude_station": setLatitudeStation,
        "longitude_station": setLongitudeStation,
        "start_date_new_point": setNewPointDate,
        "end_date_old_point": setOldPointDate,
        "user_mail": setUserMail
      };

      Object.entries(sessionData).forEach(([key, setter]) => {
        const value = sessionStorage.getItem(key);
        setter(value);
      });
    }

    // Get the session date and mail
    const userMail = sessionStorage.getItem("user_mail") ?? "";
    const userDate = sessionStorage.getItem("user_date") ?? "";

    // Check for previously imported items if the user went back from the import step
    const resetImportedItems = async () => {
      const existingData = await loadFromFile(userMail + "_" + userDate + "_" + "importedItems.json");

      // Remove the different files if existing
      if (existingData.length !== 0) {

        // Iterate over each file
        existingData.forEach(item => {
          // Remove the qualified computed files
          removeComputedFiles(item.fileName, userDate, "qualified", item.parametre);

          // Remove the validated computed files
          removeComputedFiles(item.fileName, userDate, "validated", item.parametre);
        })

        // Remove the local file afterwards
        await removeFile(userMail + "_" + userDate + "_" + "importedItems.json");
      }
    };
    resetImportedItems();
  }, [router, pathname]);

  // Retrieves session data for selected site and station when sites and stations are loaded.
  useEffect(() => {
    // Check if sites and stations are available, and session is not loading
    if (!isLoading && sites.length > 0 && stations.length > 0) {
      // Retrieve site from session storage
      const siteStr = sessionStorage.getItem("site");
      if (siteStr) {
        try {
          const storedSite = JSON.parse(siteStr);
          const matchSite = sites.find(site => site.code_lac === storedSite.value);
          if (matchSite) {
            setSelectedSite({ value: matchSite.code_lac, label: matchSite.nom_lac });
          }
        } catch (err) {
          console.error("Invalid stored site:", err);
        }
      }

      // Retrieve station from session storage
      const stationStr = sessionStorage.getItem("station");
      if (stationStr) {
        try {
          const storedStation = JSON.parse(stationStr);
          const matchStation = stations.find(station => station.cd_station === storedStation.value);
          if (matchStation) {
            setSelectedStation({ value: matchStation.cd_station, label: matchStation.cd_station });
          }
        } catch (err) {
          console.error("Invalid stored station:", err);
        }
      }
    }
  }, [isLoading, sites, stations]);

  // Update the site value or add a new site
  const handleSiteChange = (selected: SelectOption | null) => {

    // Set the constants values
    setSelectedSite(selected);
    setSelectedStation(null);
    sessionStorage.setItem("site", selected ? JSON.stringify(selected) : "");
    sessionStorage.setItem("station", "");

    if (selected && selected.value === "") {
      setPosition([46.227638, 2.213749]);
      setIsModalSiteOpen(true);
    } else {
      setPosition(position);
    }
  }

  // Update the station value or add a new station
  const handleStationChange = (selected: SelectOption | null) => {

    // Set the constants values
    setSelectedStation(selected);
    sessionStorage.setItem("station", selected ? JSON.stringify(selected) : "");

    if (selected && selected.value === "") {
      setIsModalStationOpen(true);
    }
  }

  // Filter stations based on selected site
  useEffect(() => {
    const newFilteredStations = selectedSite
      ? stations.filter(station => station.cd_entite_hydro === selectedSite.value)
      : [];
    setFilteredStations(newFilteredStations);
  }, [selectedSite, stations]);

  // Update latitude and longitude when the selected site changes
  useEffect(() => {
    if (selectedSite && selectedSite.value !== "") {

      // Find the selected site by its code_lac
      const site = sites.find((site) => site.code_lac === selectedSite.value);

      if (site) {
        // Update the position of the marker
        if (site.lat_pla && site.long_pla) {
          setPosition([site.lat_pla, site.long_pla]);
          setInputLatitude(site.lat_pla);
          setInputLongitude(site.long_pla);
          sessionStorage.setItem("latitude_station", site.lat_pla.toString());
          sessionStorage.setItem("longitude_station", site.long_pla.toString());
        } else {
          // Default position
          setPosition([46.227638, 2.213749]);

          // Reset latitude and longitude
          setInputLatitude(null);
          setInputLongitude(null);
          sessionStorage.removeItem("latitude_station");
          sessionStorage.removeItem("longitude_station");
        }

        // Update the maximum depth of the lake if existing
        if (site.prof_max_pla) {
          sessionStorage.setItem("site_max_depth", site.prof_max_pla.toString());
        }
      }
    } else {
      // Default position
      setPosition([46.227638, 2.213749]);

      // Reset latitude, longitude and maximum depth
      setInputLatitude(null);
      setInputLongitude(null);
      sessionStorage.removeItem("latitude_station");
      sessionStorage.removeItem("longitude_station");
      sessionStorage.removeItem("site_max_depth");
    }
  }, [selectedSite, sites]);

  // Update latitude and longitude when the selected station changes
  useEffect(() => {
    if (selectedStation && selectedStation.value !== "") {

      // Find the selected station by its code
      const station = stations.find((station) => station.cd_station === selectedStation.value);

      if (station) {
        // Update the position of the marker if the latitude and longitude exist
        if (station.lat_station && station.long_station) {
          setPosition([station.lat_station, station.long_station]);
          setInputLatitude(station.lat_station);
          setInputLongitude(station.long_station);
          sessionStorage.setItem("latitude_station", station.lat_station.toString());
          sessionStorage.setItem("longitude_station", station.long_station.toString());
        }
      }
    } else {

      if (selectedSite && selectedSite.value !== "") {
        // Find the selected site by its code_lac
        const site = sites.find((site) => site.code_lac === selectedSite.value);

        if (site) {
          // Update the position of the marker
          if (site.lat_pla && site.long_pla) {
            setPosition([site.lat_pla, site.long_pla]);
            setInputLatitude(site.lat_pla);
            setInputLongitude(site.long_pla);
            sessionStorage.setItem("latitude_station", site.lat_pla.toString());
            sessionStorage.setItem("longitude_station", site.long_pla.toString());
          } else {
            // Default position
            setPosition([46.227638, 2.213749]);

            // Reset latitude and longitude
            setInputLatitude(null);
            setInputLongitude(null);
            sessionStorage.removeItem("latitude_station");
            sessionStorage.removeItem("longitude_station");
          }
        }
      } else {
        // Default position
        setPosition([46.227638, 2.213749]);

        // Reset latitude and longitude
        setInputLatitude(null);
        setInputLongitude(null);
        sessionStorage.removeItem("latitude_station");
        sessionStorage.removeItem("longitude_station");
      }
    }
  }, [selectedStation, selectedSite, sites, stations]);

  // Update the popup content whenever any value changes
  useEffect(() => {

    // Retrieve the most recent bancarized data date
    const filteredDates = (selectedSite && selectedStation)
      ? dates.filter(date => (date.cd_entite_hydro === selectedSite.value && date.cd_station == selectedStation.value))
      : dates;
    const lastDate = filteredDates.length > 0
      ? new Date(filteredDates[0].max).toLocaleDateString("fr-FR")
      : "Aucune donnée";

    // Create the popup content
    const htmlContent = ReactDOMServer.renderToString(
      <table className="table-auto w-full border-collapse">
        <tbody>
          <tr>
            <td className="border px-4 py-2 font-bold">Code du site</td>
            <td className="border px-4 py-2 text-gray-600">{selectedSite ? selectedSite.value : 'Non sélectionné'}</td>
          </tr>
          <tr>
            <td className="border px-4 py-2 font-bold">Code de la station</td>
            <td className="border px-4 py-2 text-gray-600">{(selectedStation && selectedStation.value !== "") ? selectedStation.value : 'Aucune station sélectionnée'}</td>
          </tr>
          <tr>
            <td className="border px-4 py-2 font-bold">Date de la dernière donnée bancarisée</td>
            <td className="border px-4 py-2 text-gray-600">{selectedStation ? lastDate : 'Aucune donnée'}</td>
          </tr>
        </tbody>
      </table>
    );
    setPopupContent(htmlContent);
  }, [selectedSite, selectedStation, dates]);

  // Update the validation boolean
  useEffect(() => {
    const isValid = (selectedStation && selectedStation.value !== "") &&
      inputLatitude && inputLongitude && isUserInfoCompleted;

    // Transfer the validation to the main layout
    setPageValid(Boolean(isValid));
  }, [isUserInfoCompleted, selectedStation, inputLatitude, inputLongitude, setPageValid]);

  // Update the user informations validation
  useEffect(() => {
    if (userMail) {
      setIsUserInfoCompleted(true);
    }
  }, [userMail]);

  // Show toast when validMessage changes
  useEffect(() => {
    if (validMessage) {
      showToast(validMessage, setValidMessage, 'success');
    }
  }, [validMessage]);

  // Show toast when invalidMessage changes
  useEffect(() => {
    if (invalidMessage) {
      showToast(invalidMessage, setInvalidMessage, 'error');
    }
  }, [invalidMessage]);

  return (
    <div>
      {loadPage ?
        <div className="flex justify-center mt-6"><CircularProgress color="inherit" /></div> :
        <div className="flex space-x-8">

          {/* User modal */}
          {!isUserInfoCompleted &&
            <UserModal exitHidden={true} setIsUserInfoCompleted={setIsUserInfoCompleted} />}

          {/* Information Section */}
          <div className="w-1/2">
            <h2 className="text-xl font-bold mb-4 text-center">Informations</h2>

            {/* Site & Station selection */}
            <div className="grid grid-cols-2 gap-4 mb-6">

              {/* Site Selection */}
              <div>
                <label htmlFor="select_site" className="block font-medium text-gray-700">
                  Site <span className="text-red-500">*</span>
                </label>
                <Select
                  id="select_site"
                  className="mt-1 block w-full"
                  placeholder="Sélectionner un site..."
                  styles={(selectedSite && selectedSite.value !== "") ? customSelectStyles : {
                    ...customSelectStyles,
                    control: (provided) => ({
                      ...provided,
                      borderColor: 'red',
                      borderWidth: 2
                    }),
                  }}
                  isClearable
                  value={(selectedSite && selectedSite.value === '') ? null : selectedSite}
                  isLoading={isLoading}
                  onChange={(newValue: unknown) => {
                    const selected = newValue as SelectOption;
                    handleSiteChange(selected);
                  }}
                  options={[
                    { value: '', label: 'Ajouter un site' },
                    ...sites.map(site => ({
                      value: site.code_lac,
                      label: site.nom_lac
                    }))
                  ]}
                />
              </div>

              {/* Site addition modal */}
              {isModalSiteOpen && <AddSiteModal setIsModalSiteOpen={setIsModalSiteOpen} setValidMessage={setValidMessage} setInvalidMessage={setInvalidMessage} />}

              {/* Station Selection */}
              <div>
                <label htmlFor="select_station" className="block font-medium text-gray-700">
                  Station théorique <span className="text-red-500">*</span>
                </label>
                <Select
                  id="select_station"
                  className="mt-1 block w-full"
                  isLoading={isLoading}
                  placeholder="Sélectionner une station..."
                  styles={(selectedStation && selectedStation.value !== '') ? customSelectStyles : {
                    ...customSelectStyles,
                    control: (provided) => ({
                      ...provided,
                      borderColor: 'red',
                      borderWidth: 2
                    }),
                  }}
                  isClearable
                  isSearchable
                  value={(selectedStation && selectedStation.value !== '') ? selectedStation : null}
                  onChange={(newValue: unknown) => {
                    const selected = newValue as SelectOption;
                    handleStationChange(selected);
                  }}
                  options={filteredStations.length > 0 ? (
                    [{ value: '', label: 'Ajouter une station' },
                    ...filteredStations.map((station) => ({
                      value: station.cd_station,
                      label: station.cd_station
                    }))]
                  ) : (selectedSite && selectedSite.value !== "") ? ([
                    { value: '', label: 'Ajouter une station' }
                  ]) : ([
                    { value: "none", label: "Aucune station disponible", isDisabled: true }
                  ])}
                />
              </div>
            </div>

            {/* Station addition modal */}
            {isModalStationOpen && selectedSite && 
            <AddStationModal 
              siteCode={selectedSite.value} 
              sitePosition={position} 
              setIsModalStationOpen={setIsModalStationOpen} 
              setValidMessage={setValidMessage} 
              setInvalidMessage={setInvalidMessage}
            />}

            {/* Geographical coordinates of the station */}
            <div className="grid grid-cols-2 gap-4 mb-2">

              {/* Latitude */}
              <div>
                <label htmlFor="latitude_station" className="block font-medium text-gray-700">
                  Latitude du point de relève <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  type="number"
                  id="latitude_station"
                  className={`mt-1 block w-full p-2 border-gray-300 border-2 rounded-md ${inputLatitude ? `border-gray-300` : `border-red-500`}`}
                  value={inputLatitude !== null && selectedStation ? inputLatitude : ''}
                  step={0.00001}
                  min={-90}
                  max={90}
                  disabled={!(checkboxChecked && selectedStation)}
                  onChange={(e) => {
                    // Retrieve the new latitude value
                    const newLatitude = e.target.value ? Number(e.target.value) : null;

                    // Update the displayed latitude
                    setInputLatitude(newLatitude);
                    sessionStorage.setItem("latitude_station", newLatitude ? newLatitude.toString() : "");

                    // Update the latitude position of the marker
                    if (Array.isArray(position)) {
                      setPosition([newLatitude ? newLatitude : position[0], position[1]]);
                    }
                  }}
                />
              </div>

              {/* Longitude */}
              <div>
                <label htmlFor="longitude_station" className="block font-medium text-gray-700">
                  Longitude du point de relève <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  type="number"
                  id="longitude_station"
                  className={`mt-1 block w-full p-2 border-gray-300 border-2 rounded-md ${inputLongitude ? `border-gray-300` : `border-red-500`}`}
                  value={inputLongitude !== null && selectedStation ? inputLongitude : ''}
                  step={0.00001}
                  min={-180}
                  max={180}
                  disabled={!(checkboxChecked && selectedStation)}
                  onChange={(e) => {
                    // Retrieve the new longitude value
                    const newLongitude = e.target.value ? Number(e.target.value) : null;

                    // Update the displayed longitude
                    setInputLongitude(newLongitude);
                    sessionStorage.setItem("longitude_station", newLongitude ? newLongitude.toString() : "");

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
              <input
                required
                type="checkbox"
                id="checkbox_coordinates"
                className="mt-1"
                checked={checkboxChecked}
                disabled={selectedStation ? false : true}
                onChange={(e) => {
                  setCheckboxChecked(e.target.checked);
                  sessionStorage.setItem("is_point_changed", String(e.target.checked));
                }}
              />
              <label htmlFor="checkbox_coordinates" className="text-sm font-medium text-gray-700 ml-2">Le point de relève a changé ?</label>
              <br></br>
              <label className="text-sm text-gray-400">Cochez cette case puis saisissez les nouvelles coordonnées.</label>
            </div>

            {/* Start and end dates respectively of the new and old points */}
            {(checkboxChecked && selectedStation) && <div className="flex space-x-4 mb-6">
              <div className="w-1/2">
                <label htmlFor='start_new_point' className="block text-gray-700 font-medium">Date de mise en service du nouveau point</label>
                <input
                  id="start_new_point"
                  type="date"
                  className="mt-1 w-full p-2 border rounded-md"
                  value={selectedStartDatePoint}
                  onChange={(e) => {
                    setSelectedStartDatePoint(e.target.value);
                    sessionStorage.setItem("start_date_new_point", e.target.value);
                  }}
                />
              </div>
              <div className="w-1/2">
                <label htmlFor='end_old_point' className="block text-gray-700 font-medium">Date de mise hors service du point précédent</label>
                <input
                  id="end_old_point"
                  type="date"
                  className="mt-1 w-full p-2 border rounded-md"
                  value={selectedEndDatePoint}
                  onChange={(e) => {
                    setSelectedEndDatePoint(e.target.value);
                    sessionStorage.setItem("end_date_old_point", e.target.value);
                  }}
                />
              </div>
            </div>}

            {/* Comments on the new point */}
            {(checkboxChecked && selectedStation) && <div className="mb-6">
              <div>
                <label htmlFor="comments_new_point" className="block font-medium text-gray-700">Commentaire sur le nouveau point (optionnel)</label>
                <input
                  type="text"
                  id="comments_new_point"
                  className="mt-1 block w-full p-2 border-gray-300 border-2 rounded-md"
                  hidden={!checkboxChecked || !selectedStation}
                  onChange={(e) => sessionStorage.setItem("comments_new_point", e.target.value)}
                />
              </div>
            </div>}

            {/* Depth of the measures */}
            <div className="mb-6">
              <div>
                <label htmlFor="depth_station" className="block font-medium text-gray-700">Côte/profondeur à la relève, en mètres (optionnel)</label>
                <input
                  type="number"
                  id="depth_station"
                  className="mt-1 block w-full p-2 border-gray-300 border-2 rounded-md"
                  value={selectedDepth === null ? "" : selectedDepth}
                  onChange={(e) => {
                    setSelectedDepth(e.target.value ? Number(e.target.value) : null);
                    sessionStorage.setItem("z_station", e.target.value ? e.target.value.toString() : "")
                  }}
                />
              </div>
            </div>

            {/* Type of depth */}
            {(selectedDepth !== null && selectedDepth !== 0) && <div className="mb-6">
              <div>
                <label htmlFor="cote_measure_type" className="block mb-1 font-medium text-gray-700">S&apos;agit-il d&apos;une côte ou d&apos;une profondeur ?</label>
                <div className="flex">
                  <label className="flex mr-5">
                    <input
                      type="radio"
                      value="cote"
                      checked={selectedTypeDepth === 'cote'}
                      onChange={(e) => setSelectedTypeDepth(e.target.value)}
                      className="mr-2"
                    />
                    Côte
                  </label>

                  <label>
                    <input
                      type="radio"
                      value="profondeur"
                      checked={selectedTypeDepth === 'profondeur'}
                      onChange={(e) => setSelectedTypeDepth(e.target.value)}
                      className="mr-2"
                    />
                    Profondeur
                  </label>
                </div>
              </div>
            </div>}
          </div>

          {/* Station visualization */}
          <div className="w-1/2">
            <h2 className="text-xl font-bold mb-4 text-center">Plan d&apos;eau</h2>

            <div className="h-[calc(60vh)] sticky">
              {isLoading ?
                <div className="flex justify-center items-center h-full"><CircularProgress color="inherit" /></div> :
                <MapComponent
                  selectedStation={selectedStation ? selectedStation : null}
                  latitude={inputLatitude}
                  longitude={inputLongitude}
                  mapLatitude={Array.isArray(position) ? position[0] : 46.227638}
                  mapLongitude={Array.isArray(position) ? position[1] : 2.213749}
                  popupContent={popupContent}
                />
              }
            </div>
          </div>
        </div>
      }
    </div>
  );
}

