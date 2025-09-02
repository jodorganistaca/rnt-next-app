'use client'

// Imports
import useFetchData from "@/app/lib/campagne/fetchData";
import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
const Select = dynamic(() => import('react-select'), { ssr: false });
import { customSelectStyles } from "../ui/customStyles";
import { useLayout } from '../layout';
import { useRouter, usePathname } from 'next/navigation';
import { AddDeviceModal } from '../ui/campagne/addDeviceModal';
import { showToast } from '../lib/campagne/utilsClient';
import { Bounce, ToastContainer } from 'react-toastify';
import { redirectUser } from "../lib/redirect";
import { MultiValue } from 'react-select';
import { loadFromFile, removeFile } from "../lib/import/saveImportsLocally";
import { removeComputedFiles } from "../lib/putDepositFiles";
import CircularProgress from '@mui/material/CircularProgress';
import { SelectOption } from "@/types/globals";

/**
 * CampagnePage Component
 * 
 * This component renders a form with two main sections: one for measurement information 
 * and one for data producer information. It allows users to input campaign-related data, 
 * select measurement parameters, and choose data producers and interlocutors from dynamic dropdowns.
 * 
 * Key features:
 * - Period and time inputs for start and end of the acquisition.
 * - Selection of measured parameters (e.g., temperature, pressure).
 * - Dropdowns for selecting a interlocutor and producer from dynamically filtered lists based on user input.
 * - Options for data accessibility and a comments section.
 * 
 * @returns JSX.Element - The rendered form page for campaign-related data entry.
 */
export default function CampagnePage() {

  // Retrieve the validation state hook 
  const { setPageValid } = useLayout();

  // Retrieve the current URL
  const router = useRouter();
  const pathname = usePathname();

  // Initialize the session parameters
  const [selectedStartDate, setSelectedStartDate] = useState<string | null>(null);
  const [selectedEndDate, setSelectedEndDate] = useState<string | null>(null);
  const [selectedStartHour, setSelectedStartHour] = useState<string | null>(null);
  const [selectedEndHour, setSelectedEndHour] = useState<string | null>(null);
  const [selectedInterlocutor, setSelectedInterlocutor] = useState<string | null>(null);
  const [selectedProducer, setSelectedProducer] = useState<string | null>(null);
  const [selectedParameters, setSelectedParameters] = useState<string | null>(null);
  const [inputComments, setInputComments] = useState<string | null>(null);

  // Fetch producers data using the custom hook
  const { interlocutors, producers, isLoading } = useFetchData() || [];

  // Initialize constants for the layout: number of visible interlocutors and producers
  const numberInterlocutors = 20;
  const numberProducers = 20;

  // Dropdown options for parameters and access
  const parameterOptions = useMemo(() => [
    { value: '1301', label: 'Température' },
    { value: '7520', label: 'Pression' },
    { value: '1311', label: 'Oxygène dissous' },
    { value: '1312', label: 'Taux de saturation en oxygène' },
    { value: '9079', label: 'Intensité lumineuse' },
    { value: '0000', label: 'Conductivité' }
  ], []);
  const accessOptions = useMemo(() => [
    { value: 'yes', label: 'Oui, elles sont disponibles pour tous' },
    { value: 'no', label: 'Non, il faut contacter le fournisseur pour les obtenir' },
  ], []);
  
  // Dynamic state variables to manage selected values and filtered interlocutors and producers
  const [newDevice, setNewDevice] = useState<SelectOption>({ value: "no", label: "Non" });
  const [newDeviceCoordinates, setNewDeviceCoordinates] = useState<SelectOption>({ value: "yes", label: "Oui" });
  const [availableInterlocutors, setAvailableInterlocutors] = useState<SelectOption[]>([]);
  const [availableProducers, setAvailableProducers] = useState<SelectOption[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedAccess, setSelectedAccess] = useState<string | null>(null);
  const [loadPage, setLoadPage] = useState(true);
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
        "start_day_measure": setSelectedStartDate,
        "end_day_measure": setSelectedEndDate,
        "start_hour_measure": setSelectedStartHour,
        "end_hour_measure": setSelectedEndHour,
        "comments_station": setInputComments,
        "data_interlocutor": setSelectedInterlocutor,
        "data_producer": setSelectedProducer,
        "measured_parameters": setSelectedParameters,
        "data_access": setSelectedAccess
      };

      Object.entries(sessionData).forEach(([key, setter]) => {

        // Retrieve the value in the session storage
        const value = sessionStorage.getItem(key);

        // Set the default data access value
        if (!value && key === "data_access") {
          sessionStorage.setItem("data_access", JSON.stringify(accessOptions[0]));
          setSelectedAccess(JSON.stringify(accessOptions[0]));

        // Set the default measured parameters
        } else if (!value && key === "measured_parameters") {
          sessionStorage.setItem("measured_parameters", JSON.stringify([parameterOptions[0]]));
          setSelectedParameters(JSON.stringify([parameterOptions[0]]));

        // Other values
        } else {
          setter(value);
        }
      });
    };

    // Get the session date and mail
    const userMail = sessionStorage.getItem("user_mail") ?? "";
    const userDate = sessionStorage.getItem("user_date") ?? "";

    // Check for previously imported items if the user went back from the import step
    const resetImportedItems = async () => {
      const existingData = await loadFromFile(userMail+"_"+userDate+"_"+"importedItems.json");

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
        await removeFile(userMail+"_"+userDate+"_"+"importedItems.json");
      }
    };
    resetImportedItems();
  }, [router, accessOptions, parameterOptions, pathname]);

  // Update available producers based on the user's search input
  useEffect(() => {
    // Filter producers by the search term entered by the user
    const filteredProducers = producers.filter((producer) =>
      `${producer.nom_inc} (${producer.cd_inc})`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Map filtered producers to options suitable for the Select component
    setAvailableProducers(filteredProducers.map(producer => ({
      value: producer.cd_inc,
      label: `${producer.nom_inc} (${producer.cd_inc})`
    })));
  }, [searchTerm, producers]);

  // Update available interlocutors based on the user's search input
  useEffect(() => {
    // Filter interlocutors by the search term entered by the user
    const filteredInterlocutors = interlocutors.filter((interlocutor) =>
      `${interlocutor.nom_inc} (${interlocutor.cd_inc})`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Map filtered interlocutors to options suitable for the Select component
    setAvailableInterlocutors(filteredInterlocutors.map(interlocutor => ({
      value: interlocutor.cd_inc,
      label: `${interlocutor.nom_inc} (${interlocutor.cd_inc})`
    })));
  }, [searchTerm, interlocutors]);

  // Update the validation boolean
  useEffect(() => {
    const isValid = (selectedStartDate && selectedStartDate !== "") &&
      (selectedEndDate && selectedEndDate !== "") &&
      (selectedStartHour && selectedStartHour !== "") &&
      (selectedEndHour && selectedEndHour !== "") &&
      (selectedParameters && JSON.parse(selectedParameters).length !== 0) &&
      (selectedInterlocutor && JSON.parse(selectedInterlocutor)) &&
      (selectedProducer && JSON.parse(selectedProducer));

    // Transfer the validation to the main layout
    setPageValid(Boolean(isValid));
  }, [
    selectedStartDate, selectedEndDate, selectedStartHour, selectedEndHour, selectedParameters, selectedInterlocutor, selectedProducer, setPageValid,
  ]);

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
        <div className="flex items-center justify-center">
          {/* Toast message for the new sensor added */}
          <ToastContainer
            containerId={"campagne_toast"}
            position="top-right"
            autoClose={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss={false}
            draggable
            theme="colored"
            transition={Bounce}
          />
          <div className="flex w-full">

            {/* First Column - Measurement Info */}
            <div className="flex-1 flex flex-col items-center border-r border-gray-300 p-6">
              <h2 className="text-2xl font-semibold text-center pb-8">Information de mesures</h2>

              <div className="w-full space-y-4">

                {/* Period of Start & End */}
                <div className="flex space-x-4">
                  <div className="w-1/2">
                    <label htmlFor="start_date" className="block text-gray-700 font-medium">Début de la période d&apos;acquisiton <span className="text-red-500">*</span></label>
                    <input
                      required
                      id="start_date"
                      type="date"
                      className={`mt-1 w-full p-2 border-2 rounded-md ${selectedStartDate ? `border-gray-300` : `border-red-500`}`}
                      value={selectedStartDate ? selectedStartDate : ""}
                      onChange={(e) => {
                        setSelectedStartDate(e.target.value);
                        sessionStorage.setItem("start_day_measure", e.target.value);
                      }}
                    />
                  </div>
                  <div className="w-1/2">
                    <label htmlFor="end_date" className="block text-gray-700 font-medium">Fin de la période d&apos;acquisiton <span className="text-red-500">*</span></label>
                    <input
                      required
                      id="end_date"
                      type="date"
                      className={`mt-1 w-full p-2 border-2 rounded-md ${selectedEndDate ? `border-gray-300` : `border-red-500`}`}
                      value={selectedEndDate ? selectedEndDate : ""}
                      onChange={(e) => {
                        setSelectedEndDate(e.target.value);
                        sessionStorage.setItem("end_day_measure", e.target.value);
                      }}
                    />
                  </div>
                </div>

                {/* Start Hour & End Hour */}
                <div className="flex space-x-4">
                  <div className="w-1/2">
                    <label htmlFor="start_hour" className="block text-gray-700 font-medium">Heure de début (UTC) <span className="text-red-500">*</span></label>
                    <input
                      required
                      id="start_hour"
                      type="time"
                      className={`mt-1 w-full p-2 border-2 rounded-md ${selectedStartHour ? `border-gray-300` : `border-red-500`}`}
                      value={selectedStartHour ? selectedStartHour : ""}
                      onChange={(e) => {
                        setSelectedStartHour(e.target.value);
                        sessionStorage.setItem("start_hour_measure", e.target.value);
                      }}
                    />
                  </div>
                  <div className="w-1/2">
                    <label htmlFor="end_hour" className="block text-gray-700 font-medium">Heure de fin (UTC) <span className="text-red-500">*</span></label>
                    <input
                      required
                      id="end_hour"
                      type="time"
                      className={`mt-1 w-full p-2 border-2 rounded-md ${selectedEndHour ? `border-gray-300` : `border-red-500`}`}
                      value={selectedEndHour ? selectedEndHour : ""}
                      onChange={(e) => {
                        setSelectedEndHour(e.target.value);
                        sessionStorage.setItem("end_hour_measure", e.target.value);
                      }}
                    />
                  </div>
                </div>

                {/* Measured Parameter(s) */}
                <div>
                  <label htmlFor="select_parameter" className="block text-gray-700 font-medium">
                    Paramètre(s) mesuré(s) <span className="text-red-500">*</span>
                  </label>
                  <label htmlFor="select_parameter" className="text-sm text-gray-400">&#9888; Seules les données de température seront qualifiées.</label>
                  <Select
                    id="select_parameter"
                    className="mt-1 block w-full"
                    isMulti
                    options={parameterOptions}
                    value={selectedParameters ? JSON.parse(selectedParameters) : null}
                    styles={selectedParameters && JSON.parse(selectedParameters) && JSON.parse(selectedParameters).length !== 0 ? customSelectStyles : {
                      ...customSelectStyles,
                      control: (provided) => ({
                        ...provided,
                        borderColor: 'red',
                        borderWidth: 2
                      }),
                    }}
                    onChange={(newValue: unknown) => {
                      const selected = newValue as MultiValue<SelectOption>;
                      setSelectedParameters(JSON.stringify(selected));
                      sessionStorage.setItem("measured_parameters", JSON.stringify(selected));
                    }}     
                    placeholder="Sélectionner un ou plusieurs paramètre(s)..."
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
                      { value: "yes", label: "Oui" },
                      { value: "no", label: "Non" }
                    ]}
                    onChange={(newValue: unknown) => {
                      const selected = newValue as SelectOption;
                      setNewDevice(selected);
                      sessionStorage.setItem("new_device_used", selected.label);
                    }}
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
                      { value: "yes", label: "Oui" },
                      { value: "no", label: "Non" }
                    ]}
                    onChange={(newValue: unknown) => {
                      const selected = newValue as SelectOption;
                      setNewDeviceCoordinates(selected);
                      sessionStorage.setItem("is_new_device_elsewhere", selected.label);
                    }}    
                  />
                </div>}
              </div>
            </div>

            {/* Device Used Coordinates */}
            {(newDevice.value === "yes" && newDeviceCoordinates.value === "no") &&
              <AddDeviceModal setNewDeviceCoordinates={setNewDeviceCoordinates} setValidMessage={setValidMessage} setInvalidMessage={setInvalidMessage}/>
            }

            {/* Second Column - Data production */}
            <div className="flex-1 flex flex-col p-6">
              <h2 className="text-2xl font-semibold text-center pb-8">Informations du producteur</h2>

              <div className="w-full space-y-4">

                {/* Interlocutor */}
                <div>
                  <label htmlFor="select_interlocutor" className="block text-gray-700 font-medium">Gestionnaire <span className="text-red-500">*</span></label>
                  <Select
                    id="select_interlocutor"
                    className="mt-1 block w-full"
                    value={selectedInterlocutor ? JSON.parse(selectedInterlocutor) : null}
                    onChange={(newValue: unknown) => {
                      const selected = newValue as SelectOption | null;
                      setSelectedInterlocutor(JSON.stringify(selected));
                      sessionStorage.setItem("data_interlocutor", JSON.stringify(selected));
                    }}    
                    isLoading={isLoading}
                    placeholder="Rechercher un responsable..."
                    styles={selectedInterlocutor && JSON.parse(selectedInterlocutor) ? customSelectStyles : {
                      ...customSelectStyles,
                      control: (provided) => ({
                        ...provided,
                        borderColor: 'red',
                        borderWidth: 2
                      }),
                    }}
                    isSearchable
                    isClearable
                    onInputChange={(value) => setSearchTerm(value)}
                    options={availableInterlocutors.length === 0 ?
                      interlocutors.map(producer => ({
                        value: producer.cd_inc,
                        label: `${producer.nom_inc} (${producer.cd_inc})`
                      })).slice(0, numberInterlocutors) :
                      availableInterlocutors.slice(0, numberInterlocutors)
                    }
                  />
                </div>

                {/* Producer*/}
                <div>
                  <label htmlFor="select_producer" className="block text-gray-700 font-medium">Producteur des données <span className="text-red-500">*</span></label>
                  <Select
                    id="select_producer"
                    className="mt-1 block w-full"
                    value={selectedProducer ? JSON.parse(selectedProducer) : null}
                    onChange={(newValue: unknown) => {
                      const selected = newValue as SelectOption;
                      setSelectedProducer(JSON.stringify(selected));
                      sessionStorage.setItem("data_producer", JSON.stringify(selected));
                    }}
                    isLoading={isLoading}
                    placeholder="Rechercher un producteur..."
                    styles={selectedProducer && JSON.parse(selectedProducer) ? customSelectStyles : {
                      ...customSelectStyles,
                      control: (provided) => ({
                        ...provided,
                        borderColor: 'red',
                        borderWidth: 2
                      }),
                    }}
                    isSearchable
                    isClearable
                    onInputChange={(value) => setSearchTerm(value)}
                    options={availableProducers.length === 0 ?
                      producers.map(producer => ({
                        value: producer.cd_inc,
                        label: `${producer.nom_inc} (${producer.cd_inc})`
                      })).slice(0, numberProducers) :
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
                    value={selectedAccess ? JSON.parse(selectedAccess) : null}
                    placeholder="Sélectionner un accès aux données..."
                    options={accessOptions}
                    styles={customSelectStyles}
                    onChange={(newValue: unknown) => {
                      const selected = newValue as SelectOption;
                      setSelectedAccess(JSON.stringify(selected));
                      sessionStorage.setItem("data_access", JSON.stringify(selected));
                    }}
                  />
                </div>

                {/* Comment (optional) */}
                <div>
                  <label htmlFor="comments_station" className="block text-gray-700 font-medium">Commentaire (optionnel)</label>
                  <textarea
                    id="comments_station"
                    className="mt-1 block w-full p-2 border rounded-md h-24 resize-none"
                    placeholder="Saisissez vos éventuelles remarques ici..."
                    value={inputComments ? inputComments : ""}
                    onChange={(e) => {
                      setInputComments(e.target.value);
                      sessionStorage.setItem("comments_station", e.target.value);
                    }}
                  ></textarea>
                </div>

              </div>
            </div>
          </div>
        </div>
      }
    </div>
  );
}