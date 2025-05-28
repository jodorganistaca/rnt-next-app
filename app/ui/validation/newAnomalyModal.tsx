// Imports
import React, { useEffect, useMemo, useState } from "react";
import { NewAnomalyModalProps } from "@/types/validation";
import { SelectOption } from "@/types/globals";
import { MultiValue } from "react-select";
import dynamic from 'next/dynamic';
import { customSelectStyles } from "../customStyles";
import { addNewAnomaly, checkAnomalyOverlap, getGroupKeyNewAnomaly, handleAddAnomalyClick } from "@/app/lib/validation/utilsClient";
const Select = dynamic(() => import('react-select'), { ssr: false });

/**
 * `NewAnomalyModal` is a React component for creating a new anomaly entry in the dataset.
 *
 * It provides a modal interface for users to input anomaly details such as date, time,
 * depth(s), quality, type, and optional comments. It performs validations and triggers
 * anomaly creation logic upon user confirmation.
 *
 * ## Features:
 * - Inputs for start/end date and time
 * - Multiple depth selection
 * - Select dropdowns for quality and anomaly type
 * - Real-time validation with error messaging
 * - Automatically populates depth options based on input files
 *
 * @component
 * @param {Object} props - The component props
 * @param {{ [key: string]: { [key: number]: QualificationFileGroup } }} props.files - The current dataset of anomalies grouped by file
 * @param {Function} props.setIsNewAnomalyModalOpen - State setter to toggle modal visibility
 * @param {Function} props.setFiles - State setter to update the anomalies file object
 * @param {Function} props.startTransition - React concurrent feature to perform UI updates efficiently
 *
 * @returns {JSX.Element} A modal dialog for inputting and submitting a new anomaly
 */
export const NewAnomalyModal: React.FC<NewAnomalyModalProps> = ({ files, setIsNewAnomalyModalOpen, setFiles, startTransition }) => {

    // State hooks for storing the input values
    const [showError, setShowError] = useState<boolean>(false);
    const [messageError, setMessageError] = useState<string>("");
    const [startDate, setStartDate] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string | null>(null);
    const [startTime, setStartTime] = useState<string | null>(null);
    const [endTime, setEndTime] = useState<string | null>(null);
    const [selectedDepths, setSelectedDepths] = useState<MultiValue<SelectOption> | null>(null);
    const [selectedQuality, setSelectedQuality] = useState<SelectOption | null>({ value: '2', label: '2 - Incorrecte' });
    const [selectedType, setSelectedType] = useState<SelectOption | null>(null);
    const [comments, setComments] = useState<string>("");

    // Set the quality options
    const qualityOptions: SelectOption[] = useMemo(() => [
        { value: '1', label: '1 - Correcte' },
        { value: '2', label: '2 - Incorrecte' },
        { value: '3', label: '3 - Incertaine' }
    ], []);

    // Set the type options
    const typeOptions: SelectOption[] = useMemo(() => [
        { value: '1', label: 'Hors bornes' },
        { value: '2', label: 'Négative' },
        { value: '3', label: 'Répétition' },
        { value: '4', label: 'Variation brutale' }
    ], []);

    // Set the depth(s) option(s)
    const depthOptions: SelectOption[] = useMemo(() => {

        // Retrieve the depths of the files
        const selectedDepths = Object.values(files).map((v) => v[0]["depth_m"][0]);

        return selectedDepths.map(d => ({
            value: d,
            label: d
        }))
    }, []);

    // Set the depth(s)
    useEffect(() => {

        // Set to "all" depth(s)
        setSelectedDepths(depthOptions)

    }, [depthOptions]);

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6">

                {/* Modal Header */}
                <div className="flex flex-col border-b pb-3">
                    <div className="flex justify-between items-center pb-3">
                        <h3 className="text-xl font-semibold">Ajouter une nouvelle anomalie</h3>
                        <button
                            onClick={() => {
                                setShowError(false);
                                setIsNewAnomalyModalOpen(false);
                            }}
                            className="text-gray-400 text-xl hover:text-gray-600"
                        >
                            ✖
                        </button>
                    </div>
                </div>

                {/* Modal Body */}
                <div className="mt-4">

                    {/* Error message if a field is missing */}
                    {showError && <div className="mb-6">
                        <span className="text-red-500">{messageError}</span>
                    </div>}

                    {/* Period of the anomaly */}
                    <div className="flex space-x-4 mb-4">

                        {/* Start date */}
                        <div className="w-1/2">
                            <label htmlFor="start_date" className="block font-medium text-gray-700">
                                Date du début de l'anomalie <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                id="start_date"
                                value={startDate ?? ''}
                                className={`mt-1 block w-full p-2 border-2 rounded-md ${startDate ? `border-gray-300` : `border-red-500`}`}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>

                        {/* End date */}
                        <div className="w-1/2">
                            <label htmlFor="end_date" className="block font-medium text-gray-700">
                                Date de fin de l'anomalie <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                id="end_date"
                                value={endDate ?? ''}
                                className={`mt-1 block w-full p-2 border-2 rounded-md ${endDate ? `border-gray-300` : `border-red-500`}`}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Time of the anomaly */}
                    <div className="flex space-x-4 mb-4">

                        {/* Start time */}
                        <div className="w-1/2">
                            <label htmlFor="start_hour" className="block text-gray-700 font-medium">Heure de début (UTC) <span className="text-red-500">*</span></label>
                            <input
                                required
                                id="start_hour"
                                type="time"
                                className={`mt-1 w-full p-2 border-2 rounded-md ${startTime ? `border-gray-300` : `border-red-500`}`}
                                value={startTime ?? ""}
                                onChange={(e) => setStartTime(e.target.value)}
                            />
                        </div>

                        {/* End time */}
                        <div className="w-1/2">
                            <label htmlFor="end_hour" className="block text-gray-700 font-medium">Heure de fin (UTC) <span className="text-red-500">*</span></label>
                            <input
                                required
                                id="end_hour"
                                type="time"
                                className={`mt-1 w-full p-2 border-2 rounded-md ${endTime ? `border-gray-300` : `border-red-500`}`}
                                value={endTime ?? ""}
                                onChange={(e) => setEndTime(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Depth(s) */}
                    <div className='mb-4'>
                        <label htmlFor="select_depths" className="block font-medium text-gray-700">
                            Profondeur(s) <span className="text-red-500">*</span>
                        </label>
                        <Select
                            id="select_depths"
                            className="mt-1 block w-full"
                            isMulti
                            options={depthOptions}
                            value={selectedDepths}
                            styles={selectedDepths && selectedDepths.length !== 0 ? customSelectStyles : {
                                ...customSelectStyles,
                                control: (provided) => ({
                                    ...provided,
                                    borderColor: 'red',
                                    borderWidth: 2
                                }),
                            }}
                            onChange={(newValue: unknown) => {
                                const selected = newValue as MultiValue<SelectOption>;
                                setSelectedDepths(selected);
                            }}
                            placeholder="Sélectionner une ou plusieurs profondeur(s)..."
                            isClearable
                            isSearchable
                        />
                    </div>

                    {/* Quality */}
                    <div className='mb-4'>
                        <label htmlFor="select_quality" className="block font-medium text-gray-700">
                            Qualité <span className="text-red-500">*</span>
                        </label>
                        <Select
                            id="select_quality"
                            className="mt-1 block w-full"
                            options={qualityOptions}
                            value={selectedQuality}
                            styles={selectedQuality ? customSelectStyles : {
                                ...customSelectStyles,
                                control: (provided) => ({
                                    ...provided,
                                    borderColor: 'red',
                                    borderWidth: 2
                                }),
                            }}
                            onChange={(newValue: unknown) => {
                                const selected = newValue as SelectOption;
                                setSelectedQuality(selected);
                            }}
                            placeholder="Sélectionner un code qualité..."
                        />
                    </div>

                    {/* Anomaly type */}
                    <div className='mb-4'>
                        <label htmlFor="select_type" className="block font-medium text-gray-700">
                            Type d'anomalie <span className="text-red-500">*</span>
                        </label>
                        <Select
                            id="select_type"
                            className="mt-1 block w-full"
                            options={typeOptions}
                            value={selectedType}
                            styles={selectedType ? customSelectStyles : {
                                ...customSelectStyles,
                                control: (provided) => ({
                                    ...provided,
                                    borderColor: 'red',
                                    borderWidth: 2
                                }),
                            }}
                            onChange={(newValue: unknown) => {
                                const selected = newValue as SelectOption;
                                setSelectedType(selected);
                            }}
                            placeholder="Sélectionner un type d'anomalie..."
                        />
                    </div>

                    {/* Comments */}
                    <div className='mb-4'>
                        <label htmlFor="comments" className="block font-medium text-gray-700">Commentaires (optionnel)</label>
                        <input
                            type="text"
                            id="comments"
                            value={comments}
                            placeholder='Saisissez un commentaire...'
                            className={`mt-1 block w-full p-2 border-2 rounded-md border-gray-300`}
                            onChange={(e) => setComments(e.target.value)}
                        />
                    </div>

                </div>

                {/* Modal Footer */}
                <div className="flex flex-col justify-center items-center border-t pt-5">
                    <button
                        onClick={() => {
                            handleAddAnomalyClick(
                                files, startDate, endDate, startTime, endTime, selectedDepths, selectedQuality, selectedType,
                                comments, setShowError, setMessageError, startTransition, setFiles, setIsNewAnomalyModalOpen
                            )
                        }}
                        className="bg-gray-300 text-black text-xl hover:text-white py-3 px-5 rounded-md font-semibold"
                    >
                        Valider
                    </button>
                </div>
            </div>
        </div>);
}