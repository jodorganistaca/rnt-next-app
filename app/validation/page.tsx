'use client'

// Imports
import { BiSolidZoomIn, BiSolidZoomOut } from "react-icons/bi";
import { IoIosAddCircle } from "react-icons/io";
import { PencilIcon, CheckIcon } from '@heroicons/react/24/solid';
import { useState, useMemo, useEffect, useTransition } from 'react';
import { redirectUser } from "../lib/redirect";
import { useRouter, usePathname } from 'next/navigation';
import CircularProgress from '@mui/material/CircularProgress';
import { useLayout } from "../layout";
import dynamic from 'next/dynamic';
const PlotComponent = dynamic(() => import('@/app/ui/validation/plotComponent'), { ssr: false });
import { getQualifyContent } from '../lib/validation/utilsServer';
import { dictToCSV, formatGraphData, handleGroupChange, handleZoomClick } from '../lib/validation/utilsClient';
const Select = dynamic(() => import('react-select'), { ssr: false });
import { customSelectStyles } from "../ui/customStyles";
import { SelectOption } from "@/types/globals";
import { QualificationFileGroup } from '@/types/validation';
import Alert from '@mui/material/Alert';
import { AnomalySelectModal } from "../ui/validation/anomalySelectModal";
import { NewAnomalyModal } from "../ui/validation/newAnomalyModal";
import { saveComputedFile } from "../lib/putDepositFiles";
import { parameterDict } from "../lib/constants";

/**
 * ValidationPage Component
 *
 * This React component provides an interface for validating anomalies in temperature measurement data
 * based on pre-qualified input. It fetches and displays anomaly data for a specified site and date,
 * enabling users to inspect, edit, and validate anomalies interactively.
 *
 * ## Features:
 * - **Session-Based Data Loading**: Automatically loads site and date from sessionStorage.
 * - **Anomaly Table**: Lists all detected anomalies, including start/end timestamps, depth, type, quality, and comments.
 * - **Interactive Editing**:
 *   - Allows manual updates to anomaly quality and comments.
 *   - Highlights unverified anomalies.
 * - **Time-Series Visualization**:
 *   - Displays raw temperature data in a graph.
 *   - Provides zoom-in/out controls for anomaly-focused navigation.
 * - **Validation Tracking**: Continuously checks and updates the overall validation status of the page.
 * - **Modal Interfaces**:
 *   - Supports selection of anomalies via modal interaction.
 *   - Allows creation of new anomalies manually.
 *
 * ## Hooks & State:
 * - Uses `useEffect` for lifecycle data loading and validation tracking.
 * - Tracks numerous UI and data states: site, date, qualified files, zoom state, anomaly verification, comment editing, etc.
 *
 * @returns {JSX.Element} The rendered `ValidationPage` component including:
 * - A dynamic anomaly table with editable fields.
 * - A raw data plot with anomaly highlighting.
 * - Optional modals for user interactions (selecting/creating anomalies).
 */
export default function ValidationPage() {

    // Retrieve the current URL and set page state
    const router = useRouter();
    const pathname = usePathname();
    const [loadPage, setLoadPage] = useState(true);

    // Verification of the workflow
    const { setPageValid } = useLayout();

    // Initialize the session parameters
    const [site, setSite] = useState<string | null>(null);
    const [userDate, setUserDate] = useState<string | null>(null);
    const [files, setFiles] = useState<{ [key: string]: { [key: number]: QualificationFileGroup } }>({});
    const [filesOtherParam, setFilesOtherParam] = useState<{ [key: string]: { [key: number]: QualificationFileGroup } }>({});
    const [fileNames, setFileNames] = useState<{ [key: string]: string }>({});
    const [data, setData] = useState<{ [key: string]: [number, number][] } | null>(null);
    const [anomalyChecked, setAnomalyChecked] = useState<{ [key: string]: boolean }>({});
    const [zoomIn, setZoomIn] = useState<{ [key: string]: boolean }>({});
    const [minZoom, setMinZoom] = useState<number | null>(null);
    const [maxZoom, setMaxZoom] = useState<number | null>(null);
    const [graphLoad, setGraphLoad] = useState<boolean>(true);
    const [isPending, startTransition] = useTransition();
    const [editingComments, setEditingComments] = useState<{ [key: string]: boolean }>({});
    const [tempComments, setTempComments] = useState<string>("");
    const [selectedAnomalies, setSelectedAnomalies] = useState<[number, number][]>([]);
    const [isAnomalySelectModalOpen, setIsAnomalySelectModalOpen] = useState<boolean>(false);
    const [isNewAnomalyModalOpen, setIsNewAnomalyModalOpen] = useState<boolean>(false);
    const [validate, setValidate] = useState<boolean>(false);
    const [savingFiles, startSavingFiles] = useTransition();

    // State to track whether session data is loaded
    const [isSessionLoaded, setIsSessionLoaded] = useState<boolean>(false);

    // Quality options
    const qualityOptions = useMemo(() => [
        { value: '1', label: '1 - Correcte' },
        { value: '2', label: '2 - Incorrecte' },
        { value: '3', label: '3 - Incertaine' },
    ], []);

    // Restrict the access of the page
    useEffect(() => {
        // Function to check the access
        async function checkAccess() {
            await redirectUser(router, pathname);
        }
        checkAccess();

        // Set the validity of the page
        setPageValid(true);

        // Get the variables if existing in the session storage
        if (typeof window !== "undefined") {
            const sessionData = {
                "site": setSite,
                "user_date": setUserDate
            };

            Object.entries(sessionData).forEach(([key, setter]) => {
                const value = sessionStorage.getItem(key);
                setter(value);
            });
        }

        // Once session data is loaded, set isSessionLoaded to true
        setIsSessionLoaded(true);

    }, [router, pathname, setPageValid]);

    // Set the files and the graph data
    useEffect(() => {
        // Ensure that the session data is loaded before calling qualify
        if (site && isSessionLoaded) {
            // Get the selected site
            const siteSelected = site ? JSON.parse(site).value : '';

            // Get the session date
            const folderDate = userDate ?? '';

            // Fetch the qualified data
            const fetchData = async () => {

                // Get and set the files
                const qualifiedFiles = await getQualifyContent(siteSelected, folderDate);
                setFiles(qualifiedFiles[0] as { [key: string]: { [key: number]: QualificationFileGroup } });
                setFilesOtherParam(qualifiedFiles[1] as { [key: string]: { [key: number]: QualificationFileGroup } });
                setFileNames(qualifiedFiles[2] as { [key: string]: string });
            };

            // Call the fetchData function to load data asynchronously
            fetchData();
        }

        // End the page loading state
        setLoadPage(false);

    }, [isSessionLoaded, site, userDate]);

    // Set the graph and tab data
    useEffect(() => {
        if (files && Object.keys(files).length !== 0) {

            // Set the validation to false
            setValidate(false);

            // Format the graph data
            const formatData = async () => {
                // Set the graph data and the anomaly check status
                const formattedData = await formatGraphData(files);
                setData(formattedData);
            };
            formatData();

            // Initialize the zoom status, the edition states and the anomalies status
            if (Object.keys(zoomIn).length === 0) {

                // Initialize the dictionaries
                const newAnomalyChecked: Record<string, boolean> = {};
                const newEditingComments: Record<string, boolean> = {};
                const newZoomIn: Record<string, boolean> = {};

                // Add data to the dictionaries
                Object.entries(files).map(([fileIndex, file]) => (
                    Object.entries(file).map(([key, value]) => {
                        if (value.quality_auto[0] !== '1') {
                            const compositeKey = `${fileIndex}-${key}`;
                            newAnomalyChecked[compositeKey] = false;
                            newEditingComments[compositeKey] = false;
                            newZoomIn[compositeKey] = true;
                        }
                    })))

                // Update the states
                setAnomalyChecked(newAnomalyChecked);
                setEditingComments(newEditingComments);
                setZoomIn(newZoomIn);
            }

            // End the graph loading state
            setGraphLoad(false);
        }
    }, [files, zoomIn]);

    // Update the validation boolean
    useEffect(() => {
        const isValid = (validate && !savingFiles);

        // Transfer the validation to the main layout
        setPageValid(Boolean(isValid));

    }, [validate, savingFiles, setPageValid]);

    return (
        <div>
            {loadPage ?
                <div className="flex justify-center mt-6"><CircularProgress color="inherit" /></div> :
                <div className="flex space-x-8">

                    {/* Anomalies */}
                    <div className="w-1/2">

                        {/* Title and addition button */}
                        <div className="flex justify-center items-center">
                            <h2 className="text-xl font-bold mr-2 text-center">Anomalies</h2>
                            <button
                                className="text-black hover:text-gray-300"
                                onClick={() => setIsNewAnomalyModalOpen(true)}
                            >
                                <IoIosAddCircle className="h-8 w-8" />
                            </button>
                        </div>

                        {/* Selection of the anomalies */}
                        <div className="overflow-auto max-h-[calc(60vh)]">
                            <table className="min-w-full table-auto border-collapse">

                                {/* Header of the anomaly table */}
                                <thead className="sticky top-0 bg-white shadow z-50">
                                    <tr>
                                        <th className="border-b p-4 text-left">Date de début</th>
                                        <th className="border-b p-4 text-left">Date de fin</th>
                                        <th className="border-b p-4 text-left">Profondeur</th>
                                        <th className="border-b p-4 text-left">Anomalie</th>
                                        <th className="border-b p-4 text-left">Qualité</th>
                                        <th className="border-b p-4 text-left">Commentaire</th>
                                        <th className="border-b p-4 text-left">Voir</th>
                                    </tr>
                                </thead>

                                {/* Content of the anomaly table */}
                                <tbody>

                                    {/* One row per anomaly detected in every qualified file */}
                                    {(files && anomalyChecked) && Object.entries(files).map(([fileIndexStr, file]) => (
                                        Object.entries(file)
                                            .sort(([, valueA], [_, valueB]) => new Date(valueA.DateTime_raw[0]).getTime() - new Date(valueB.DateTime_raw[0]).getTime())
                                            .map(([key, value]) => {

                                                // Don't display the clean data
                                                if (value.quality_auto[0] === '1') return null;

                                                // Convert the fileIndex to a number
                                                const fileIndex = Number(fileIndexStr);

                                                // Format the dates as numbers (timestamps)
                                                const dates = value.DateTime_raw.map((dateStr: string) => new Date(dateStr).getTime());

                                                // Get the date boundaries (minimum and maximum)
                                                const minDate = new Date(Math.min(...dates));
                                                const maxDate = new Date(Math.max(...dates));

                                                return (
                                                    <tr key={`${fileIndex}-${key}`} className={`text-sm ${anomalyChecked[`${fileIndex}-${key}`] ? "odd:bg-gray-100" : "bg-red-200"}`}>

                                                        {/* Starting date */}
                                                        <td className="border-b p-4">
                                                            {`${minDate.toLocaleDateString('fr-FR')} ${minDate.toLocaleTimeString('fr-FR')}`}
                                                        </td>

                                                        {/* Ending date */}
                                                        <td className="border-b p-4">
                                                            {`${maxDate.toLocaleDateString('fr-FR')} ${maxDate.toLocaleTimeString('fr-FR')}`}
                                                        </td>

                                                        {/* Depth */}
                                                        <td className="border-b p-4">{`${value.depth_m[0]} m`}</td>

                                                        {/* Type of anomaly */}
                                                        <td className="border-b p-4">
                                                            {["1", "-1"].includes(value.outlier[0]) ?
                                                                "Hors bornes" : ["1", "-1"].includes(value.negative[0]) ?
                                                                "Négative" : ["1", "-1"].includes(value.repetition[0]) ?
                                                                "Répétition" : ["1", "-1"].includes(value.highRoc[0]) ?
                                                                "Variation brutale" : ""
                                                            }
                                                        </td>

                                                        {/* Quality of the data */}
                                                        <td className="border-b p-4">
                                                            <Select
                                                                id="select_quality"
                                                                className="mt-1 block w-full"
                                                                options={qualityOptions}
                                                                value={qualityOptions.find(option => option.value === String(value.quality_auto[0]))}
                                                                styles={customSelectStyles}
                                                                onChange={(newValue: unknown) => {

                                                                    // Start the graph loader
                                                                    setGraphLoad(true);

                                                                    // Decorrelate the data update from the click to accelerate the process
                                                                    startTransition(() => {
                                                                        // Change the quality of the selected anomaly
                                                                        const selected = newValue as SelectOption;
                                                                        handleGroupChange(selected.value, 'quality_auto', fileIndex, Number(key), setFiles);

                                                                        // Change the color of the row by updating the anomaly status
                                                                        setAnomalyChecked(prevAnomaly => ({
                                                                            ...prevAnomaly,
                                                                            [`${fileIndex}-${key}`]: true,
                                                                        }));
                                                                    });
                                                                }}
                                                            />
                                                        </td>

                                                        {/* Comments on the anomaly */}
                                                        <td className="border-b p-4">
                                                            <div className="flex items-center gap-2">

                                                                {/* Text input */}
                                                                <input
                                                                    type="text"
                                                                    value={editingComments[`${fileIndex}-${key}`] ? tempComments : value.comment_ana[0]}
                                                                    disabled={!editingComments[`${fileIndex}-${key}`]}
                                                                    onChange={(e) => setTempComments(e.target.value)}
                                                                    className="border rounded px-2 py-1 w-[calc(6vw)]"
                                                                />

                                                                {/* Modification button */}
                                                                {editingComments[`${fileIndex}-${key}`] ? (
                                                                    <button
                                                                        className="text-black hover:text-gray-300"
                                                                        onClick={() => {
                                                                            // Set the comments status
                                                                            setEditingComments(prevEditingComments => ({
                                                                                ...prevEditingComments,
                                                                                [`${fileIndex}-${key}`]: false
                                                                            }))

                                                                            // Change the comments of the selected anomaly
                                                                            handleGroupChange(tempComments, 'comment_ana', fileIndex, Number(key), setFiles);
                                                                        }}
                                                                    >
                                                                        <CheckIcon className="h-5 w-5" />
                                                                    </button>
                                                                ) : (
                                                                    <button
                                                                        className="text-black hover:text-gray-300"
                                                                        onClick={() => {
                                                                            // Set the comments status
                                                                            setEditingComments(prevEditingComments => ({
                                                                                ...prevEditingComments,
                                                                                [`${fileIndex}-${key}`]: true
                                                                            }));

                                                                            // Update the temporary comments
                                                                            setTempComments(value.comment_ana[0])
                                                                        }}
                                                                    >
                                                                        <PencilIcon className="h-5 w-5" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </td>

                                                        {/* Zoom on the anomaly */}
                                                        <td className="border-b p-4">
                                                            <button
                                                                className="text-black hover:text-gray-700"
                                                                onClick={() => {

                                                                    // Wait until the zoom computation is done
                                                                    startTransition(() => {
                                                                        handleZoomClick(
                                                                            fileIndex,
                                                                            key,
                                                                            minDate,
                                                                            maxDate,
                                                                            zoomIn,
                                                                            setMinZoom,
                                                                            setMaxZoom,
                                                                            setZoomIn,
                                                                            setAnomalyChecked
                                                                        )
                                                                    });
                                                                }}
                                                            >
                                                                {
                                                                    zoomIn[`${fileIndex}-${key}`]
                                                                        ? <BiSolidZoomIn className="h-5 w-5" />
                                                                        : <BiSolidZoomOut className="h-5 w-5" />
                                                                }
                                                            </button>
                                                        </td>

                                                    </tr>
                                                );
                                            })
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Validation button */}
                        {savingFiles ?
                            <div className="flex justify-center mt-6"><CircularProgress color="inherit" /></div> :
                            <div className="flex justify-center items-center mt-6">
                                <button
                                    className={validate
                                        ? "inline-flex items-center bg-gray-300 font-bold text-black py-3 px-6 rounded-md text-lg"
                                        : "inline-flex items-center bg-black font-bold text-white py-3 px-6 rounded-md text-lg cursor-pointer hover:bg-gray-300 hover:text-black"
                                    }
                                    disabled={validate}
                                    onClick={() => {

                                        // Save the files into the validated folder
                                        startSavingFiles(async () => {

                                            // Transform the files dictionary into CSV string
                                            const csvStrings = await dictToCSV(files, filesOtherParam);
    
                                            // Save the validated files into the right folder
                                            for (const [key, value] of Object.entries(csvStrings)) {

                                                // Retrieve the file metadata
                                                const depth = key.split('-')[0];
                                                const param = key.split('-')[1];
                                                const fileName = fileNames[depth];
                                                const fileParam = parameterDict[param];
                                                const sessionSite = sessionStorage.getItem("site");
                                                const site = sessionSite ? JSON.parse(sessionSite).value : "";

                                                // Save the validated file
                                                await saveComputedFile(
                                                    `${fileParam}_${fileName}`, 
                                                    value, 
                                                    site, 
                                                    sessionStorage.getItem("user_date") ?? "",
                                                    "validated",
                                                    false
                                                );
                                            }
                                        });

                                        // Update the validation state
                                        setValidate(true);
                                    }}
                                >
                                    {validate ? "Validation terminée ✅" : "Finaliser la validation 💾"}
                                </button>
                            </div>
                        }
                    </div>

                    {/* Visualization of the anomalies */}
                    <div className="w-1/2">

                        {/* Title and alert */}
                        <h2 className="text-xl font-bold mb-4 text-center">
                            Données brutes de température pour {site ? JSON.parse(site).value : 'Site introuvable'}
                        </h2>
                        {(!graphLoad && !isPending) && <div className="flex justify-center mb-4">
                            <Alert severity="error" sx={{ bgcolor: '#ffc9c9', width: '40%' }}>
                                {Object.values(anomalyChecked).filter((v) => !v).length} anomalies ont été détectées et non vérifiées.
                            </Alert>
                        </div>}

                        {/* Graph */}
                        {(!data || graphLoad || isPending) ?
                            <div className="flex justify-center mt-6"><CircularProgress color="inherit" /></div> :
                            <div className="flex justify-center h-[calc(60vh)] w-full">
                                <PlotComponent
                                    data={data}
                                    files={files}
                                    fileNumber={Object.entries(files).length}
                                    minZoom={minZoom}
                                    maxZoom={maxZoom}
                                    setSelectedAnomalies={setSelectedAnomalies}
                                    setIsAnomalySelectModalOpen={setIsAnomalySelectModalOpen}
                                />
                            </div>
                        }
                    </div>

                    {/* Anomaly selection modal */}
                    {isAnomalySelectModalOpen &&
                        <AnomalySelectModal
                            files={files}
                            selectedAnomalies={selectedAnomalies}
                            setIsAnomalySelectModalOpen={setIsAnomalySelectModalOpen}
                            setFiles={setFiles}
                            setAnomalyChecked={setAnomalyChecked}
                            startTransition={startTransition}
                        />
                    }

                    {/* New anomaly modal */}
                    {isNewAnomalyModalOpen &&
                        <NewAnomalyModal
                            files={files}
                            setIsNewAnomalyModalOpen={setIsNewAnomalyModalOpen}
                            setFiles={setFiles}
                            startTransition={startTransition}
                        />
                    }
                </div>
            }
        </div>
    );
}