'use client'

// Imports
import fetchData from "@/app/lib/campagne/fetchData";
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
const Select = dynamic(() => import('react-select'), { ssr: false });
import { customSelectStyles } from "../ui/customStyles";
import { useLayout } from '../layout';
import { useRouter } from 'next/navigation';

/**
 * CampagnePage Component
 * 
 * This component renders a form with two main sections: one for measurement information 
 * and one for data producer information. It allows users to input campaign-related data, 
 * select measurement parameters, and choose data producers and supervisors from dynamic dropdowns.
 * 
 * Key features:
 * - Period and time inputs for start and end of the acquisition.
 * - Selection of measured parameters (e.g., temperature, pressure).
 * - Dropdowns for selecting a supervisor and producer from dynamically filtered lists based on user input.
 * - Options for data accessibility and a comments section.
 * 
 * @returns JSX.Element - The rendered form page for campaign-related data entry.
 */
export default function CampagnePage() {

  // Retrieve the validation state hook 
  const { setPageValid } = useLayout();

  // Retrieve the current URL
  const router = useRouter();

  // Fetch producers data using the custom hook
  const { producers } = fetchData() || [];

  // Initialize constants for the layout: number of visible producers, dropdown options for parameters and access
  const numberProducers = 20;
  const parameterOptions = [
    { value: 'temperature', label: 'Température' },
    { value: 'pression', label: 'Pression' },
    { value: 'oxygene', label: 'Oxygène dissous' },
    { value: 'saturation', label: 'Taux de saturation en oxygène' },
    { value: 'intensite', label: 'Intensité lumineuse' },
    { value: 'conductivite', label: 'Conductivité' }
  ]
  const accessOptions = [
    { value: 'yes', label: 'Oui, elles sont disponibles pour tous' },
    { value: 'no', label: 'Non, il faut contacter le fournisseur pour les obtenir' },
  ]

  // Get the site & station if existing in the session storage
  const startDate = sessionStorage.getItem("jour_debut_mesure");
  const endDate = sessionStorage.getItem("jour_fin_mesure");
  const startHour = sessionStorage.getItem("heure_debut_mesure");
  const endHour = sessionStorage.getItem("heure_fin_mesure");
  const supervisor = sessionStorage.getItem("responsable_intervention");
  const producer = sessionStorage.getItem("producteur_mesure");
  const parameters = sessionStorage.getItem("parametre_mesure");
  const comments = sessionStorage.getItem("commentaire_station");

  // Dynamic state variables to manage selected values and filtered producers
  const [selectedStartDate, setSelectedStartDate] = useState<string>(startDate ? JSON.parse(startDate) : "2000-01-01");
  const [selectedEndDate, setSelectedEndDate] = useState<string>(endDate ? JSON.parse(endDate) : "2040-12-31");
  const [selectedStartHour, setSelectedStartHour] = useState<string>(startHour ? JSON.parse(startHour) : "00:00");
  const [selectedEndHour, setSelectedEndHour] = useState<string>(endHour ? JSON.parse(endHour) : "00:00");
  const [selectedParameters, setSelectedParameters] = useState<any>(parameters ? JSON.parse(parameters) : parameterOptions[0]);
  const [newDevice, setNewDevice] = useState<any>({value: "no", label: "Non"});
  const [newDeviceCoordinates, setNewDeviceCoordinates] = useState<any>({value: "yes", label: "Oui"});
  const [newDeviceLatitude, setNewDeviceLatitude] = useState<number | null>(null);
  const [newDeviceLongitude, setNewDeviceLongitude] = useState<number | null>(null);
  const [newDeviceDepth, setNewDeviceDepth] = useState<number | null>(null);
  const [selectedSupervisor, setSelectedSupervisor] = useState<any>(supervisor ? JSON.parse(supervisor) : null);
  const [selectedProducer, setSelectedProducer] = useState<any>(producer ? JSON.parse(producer) : null);
  const [availableProducers, setAvailableProducers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [inputComments, setInputComments] = useState<string>(comments ? JSON.parse(comments) : "");

  // Update available producers based on the user's search input
  useEffect(() => {
    // Filter producers by the search term entered by the user
    const filteredProducers = producers.filter((producer) =>
      producer.nom_int.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Map filtered producers to options suitable for the Select component
    setAvailableProducers(filteredProducers.map(producer => ({
      value: producer.cd_int,
      label: `${producer.nom_int} (${producer.cd_int})`
    })));
  }, [searchTerm]);

  // Update the validation boolean
  useEffect(() => {
    const isValid = selectedSupervisor && selectedProducer;

    // Transfer the validation to the main layout
    setPageValid(isValid);
  }, [selectedSupervisor, selectedProducer]);

  // Restrict the access of the page
  useEffect(() => {
    // Condition of access
    const userIsNotAuthenticated = (sessionStorage.getItem("station") === null);

    // Redirect the user to the current page
    if (userIsNotAuthenticated) {
      router.push('/station');
    }
  }, []);

  return (
    <div className="flex items-center justify-center">
      <div className="flex w-full">

        {/* First Column - Measurement Info */}
        <div className="flex-1 flex flex-col items-center border-r border-gray-300 p-6">
          <h2 className="text-2xl font-semibold text-center pb-8">Information de mesures</h2>

          <form className="w-full space-y-4">

            {/* Period of Start & End */}
            <div className="flex space-x-4">
              <div className="w-1/2">
                <label htmlFor="start_date" className="block text-gray-700 font-medium">Début de la période d'acquisiton</label>
                <input 
                  id="start_date"
                  type="date" 
                  className="mt-1 w-full p-2 border rounded-md" 
                  value={selectedStartDate}
                  onChange={(e) => {
                    setSelectedStartDate(e.target.value);
                    sessionStorage.setItem("jour_debut_mesure", JSON.stringify(e.target.value));
                  }}
                />
              </div>
              <div className="w-1/2">
                <label htmlFor="end_date" className="block text-gray-700 font-medium">Fin de la période d'acquisiton</label>
                <input 
                  id="end_date"
                  type="date" 
                  className="mt-1 w-full p-2 border rounded-md" 
                  value={selectedEndDate}
                  onChange={(e) => {
                    setSelectedEndDate(e.target.value);
                    sessionStorage.setItem("jour_fin_mesure", JSON.stringify(e.target.value));
                  }}
                />
              </div>
            </div>

            {/* Start Hour & End Hour */}
            <div className="flex space-x-4">
              <div className="w-1/2">
                <label htmlFor="start_hour" className="block text-gray-700 font-medium">Heure de début (UTC)</label>
                <input 
                  id="start_hour"
                  type="time" 
                  className="mt-1 w-full p-2 border rounded-md" 
                  value={selectedStartHour}
                  onChange={(e) => {
                    setSelectedStartHour(e.target.value);
                    sessionStorage.setItem("heure_debut_mesure", JSON.stringify(e.target.value));
                  }}
                />
              </div>
              <div className="w-1/2">
                <label htmlFor="end_hour" className="block text-gray-700 font-medium">Heure de fin (UTC)</label>
                <input 
                  id="end_hour"
                  type="time" 
                  className="mt-1 w-full p-2 border rounded-md" 
                  value={selectedEndHour}
                  onChange={(e) => {
                    setSelectedEndHour(e.target.value);
                    sessionStorage.setItem("heure_fin_mesure", JSON.stringify(e.target.value));
                  }}
                />
              </div>
            </div>

            {/* Measured Parameter(s) */}
            <div>
              <label htmlFor="select_parameter" className="block text-gray-700 font-medium">Paramètre(s) mesuré(s)</label>
              <label htmlFor="select_parameter" className="text-sm text-gray-400">&#9888; Seules les données de température seront qualifiées.</label>
              <Select 
                id="select_parameter"
                className="mt-1 block w-full"
                isMulti
                options={parameterOptions}
                value={selectedParameters}
                onChange={(e) => {
                  setSelectedParameters(e);
                  sessionStorage.setItem("parametre_mesure", JSON.stringify(e));
                }}
                placeholder="Sélectionner un ou plusieurs paramètre(s)..."
                styles={customSelectStyles}
                isClearable
                isSearchable
              />
            </div>

            {/* New device used */}
            <div>
              <label htmlFor="select_new_device" className="block text-gray-700 font-medium">Un dispositif a-t-il été reposé ?</label>
              <Select 
                id="select_new_device"
                className="mt-1 block w-full"
                value={newDevice}
                styles={customSelectStyles}
                options={[
                  {value: "yes", label: "Oui"},
                  {value: "no", label: "Non"}
                ]}
                onChange={(e) => setNewDevice(e)}
              />
            </div>

            {/* New device used coordinates */}
            {newDevice.value === "yes" && <div>
              <label htmlFor="new_device_coordinates" className="block text-gray-700 font-medium">Le dispositif a-t-il été reposé au même endroit ?</label>
              <Select 
                id="new_device_coordinates"
                className="mt-1 block w-full"
                value={newDeviceCoordinates}
                styles={customSelectStyles}
                options={[
                  {value: "yes", label: "Oui"},
                  {value: "no", label: "Non"}
                ]}
                onChange={(e) => setNewDeviceCoordinates(e)}
              />
            </div>}

            {/* Device Used Coordinates */}
            {(newDevice.value === "yes" && newDeviceCoordinates.value === "no") && <div className="grid grid-cols-3 gap-4">
              
              {/* Latitude of the new device */}
              <div>
                <label htmlFor="new_device_latitude" className="block font-medium text-gray-700">Latitude du point de repose</label>
                <input
                  type="number"
                  id="new_device_latitude"
                  className="mt-1 block w-full p-2 border-gray-300 border-2 rounded-md"
                  value={newDeviceLatitude !== null ? newDeviceLatitude : ''}
                  step={0.00001}
                  min={-90}
                  max={90}
                  onChange={(e) => setNewDeviceLatitude(e.target.value ? Number(e.target.value) : null)}
                />
              </div>

              {/* Longitude of the new device */}
              <div>
                <label htmlFor="new_device_longitude" className="block font-medium text-gray-700">Longitude du point de repose</label>
                <input
                  type="number"
                  id="new_device_longitude"
                  className="mt-1 block w-full p-2 border-gray-300 border-2 rounded-md"
                  value={newDeviceLongitude !== null ? newDeviceLongitude : ''}
                  step={0.00001}
                  min={-180}
                  max={180}
                  onChange={(e) => setNewDeviceLongitude(e.target.value ? Number(e.target.value) : null)}
                />
              </div>

              {/* Depth of the new device */}
              <div>
                <label htmlFor="new_device_depth" className="block font-medium text-gray-700">Profondeur du point de repose</label>
                <input
                  type="number"
                  id="new_device_depth"
                  className="mt-1 block w-full p-2 border-gray-300 border-2 rounded-md"
                  value={newDeviceDepth !== null ? newDeviceDepth : ''}
                  onChange={(e) => setNewDeviceDepth(e.target.value ? Number(e.target.value) : null)}
                />
              </div>
            </div>}

          </form>
        </div>

        {/* Second Column - Data production */}
        <div className="flex-1 flex flex-col p-6">
          <h2 className="text-2xl font-semibold text-center pb-8">Informations du producteur</h2>

          <form className="w-full space-y-4">

            {/* Supervisor */}
            <div>
              <label htmlFor="select_supervisor" className="block text-gray-700 font-medium">Responsable de l'intervention</label>
              <Select
                id="select_supervisor"
                className="mt-1 block w-full"
                value={selectedSupervisor}
                onChange={(selected) => {
                  setSelectedSupervisor(selected);
                  sessionStorage.setItem("responsable_intervention", JSON.stringify(selected));
                }}
                placeholder="Rechercher un responsable..."
                styles={customSelectStyles}
                isSearchable
                isClearable
                onInputChange={(value) => setSearchTerm(value)}
                options={availableProducers.length === 0 ? 
                  producers.map(producer => ({
                    value: producer.cd_int,
                    label: `${producer.nom_int} (${producer.cd_int})`
                  })).slice(0, numberProducers): 
                  availableProducers.slice(0, numberProducers)
                }
              />
            </div>

            {/* Producer*/}
            <div>
              <label htmlFor="select_producer" className="block text-gray-700 font-medium">Producteur des données</label>
              <Select
                id="select_producer"
                className="mt-1 block w-full"
                value={selectedProducer}
                onChange={(selected) => {
                  setSelectedProducer(selected);
                  sessionStorage.setItem("producteur_mesure", JSON.stringify(selected));
                }}
                placeholder="Rechercher un producteur..."
                styles={customSelectStyles}
                isSearchable
                isClearable
                onInputChange={(value) => setSearchTerm(value)}
                options={availableProducers.length === 0 ? 
                  producers.map(producer => ({
                    value: producer.cd_int,
                    label: `${producer.nom_int} (${producer.cd_int})`
                  })).slice(0, numberProducers): 
                  availableProducers.slice(0, numberProducers)
                }
              />
            </div>

            {/* Data Accessibility */}
            <div>
              <label htmlFor="select_access" className="block text-gray-700 font-medium">Les données peuvent-elles être rendues accessibles ?</label>
              <Select 
                id="select_access"
                className="mt-1 block w-full"
                defaultValue={accessOptions[0]}
                options={accessOptions}
                styles={customSelectStyles}
              />
            </div>

            {/* Comment (optional) */}
            <div>
              <label htmlFor="comments_station" className="block text-gray-700 font-medium">Commentaire (optionnel)</label>
              <textarea
                id="comments_station"
                className="mt-1 block w-full p-2 border rounded-md h-24 resize-none"
                placeholder="Saisissez vos éventuelles remarques ici..."
                value={inputComments}
                onChange={(e) => {
                  setInputComments(e.target.value);
                  sessionStorage.setItem("commentaire_station", JSON.stringify(e.target.value));
                }}
              ></textarea>
            </div>

          </form>
        </div>


      </div>
    </div>
  );
}