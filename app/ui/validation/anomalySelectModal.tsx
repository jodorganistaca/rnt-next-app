// Imports
import React, { useState, useEffect, useMemo } from "react";
import { SelectOption } from "@/types/globals";
import { MultiValue } from "react-select";
import { customSelectStyles } from "../customStyles";
import dynamic from 'next/dynamic';
import { AnomalySelectModalProps } from "@/types/validation";
import { Alert } from "@mui/material";
import { handleGroupChange } from "@/app/lib/validation/utilsClient";
const Select = dynamic(() => import('react-select'), { ssr: false });

/**
 * A modal component that enables users to update properties of multiple selected anomalies.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {Record<number, any>} props.files - An object containing file data indexed by file IDs.
 * @param {[number, string][]} props.selectedAnomalies - A list of tuples representing selected anomalies, 
 * each tuple contains a file index and an anomaly key.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} props.setIsAnomalySelectModalOpen - Function to control the modal's open state.
 * @param {React.Dispatch<React.SetStateAction<Record<number, any>>>} props.setFiles - Function to update the files state.
 * @param {React.Dispatch<React.SetStateAction<Record<string, boolean>>>} props.setAnomalyChecked - Function to update the checked state of anomalies.
 * @param {function} props.startTransition - Function to defer state updates and avoid blocking UI transitions.
 *
 * @returns {JSX.Element} A React modal component allowing batch editing of anomaly attributes.
 *
 * Functionality:
 * - Allows multi-selection of depth values and single selection of quality level.
 * - Includes an optional comment input field.
 * - Validates required inputs before submitting.
 * - Applies changes to all selected anomalies and closes the modal upon confirmation.
 */
export const AnomalySelectModal: React.FC<AnomalySelectModalProps> = (
    { files, selectedAnomalies, setIsAnomalySelectModalOpen, setFiles, setAnomalyChecked, startTransition }
) => {

    // State hooks for storing the input values
    const [showError, setShowError] = useState<boolean>(false);
    const [selectedDepths, setSelectedDepths] = useState<MultiValue<SelectOption> | null>(null);
    const [selectedQuality, setSelectedQuality] = useState<SelectOption | null>({ value: '2', label: '2 - Incorrecte' });
    const [comments, setComments] = useState<string>("");

    // Set the quality options
    const qualityOptions: SelectOption[] = useMemo(() => [
        { value: '1', label: '1 - Correcte' },
        { value: '2', label: '2 - Incorrecte' },
        { value: '3', label: '3 - Incertaine' }
    ], []);

    // Set the depth(s) option(s)
    const depthOptions: SelectOption[] = useMemo(() => {

        // Get the selected files
        const selectedFiles = new Set(selectedAnomalies.map((v) => v[0]));

        // Retrieve the depths of the files
        const filteredFiles = Object.fromEntries(Object.entries(files).filter(([key]) => selectedFiles.has(Number(key))));
        const selectedDepths = Object.values(filteredFiles).map((v) => v[0]["depth_m"][0]);

        return selectedDepths.map(d => ({
            value: d,
            label: d
        }))
    }, [files, selectedAnomalies]);

    // Set the quality and depth(s)
    useEffect(() => {

        // Set to "all" depth(s)
        setSelectedDepths(depthOptions);

    }, [depthOptions]);

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6">

                {/* Modal Header */}
                <div className="flex flex-col border-b pb-3">

                    {/* Title and escape button */}
                    <div className="flex justify-between items-center pb-3">
                        <h3 className="text-xl font-semibold">Modification d&apos;anomalie(s)</h3>
                        <button
                            onClick={() => { if (setIsAnomalySelectModalOpen) { setIsAnomalySelectModalOpen(false) } }}
                            className="text-gray-400 text-xl hover:text-gray-600"
                        >
                            ✖
                        </button>
                    </div>

                    {/*  Number of anomalie(s) selected message */}
                    <div className="flex justify-center">
                        <Alert severity="info" sx={{ width: '100%' }}>
                            {selectedAnomalies.length} anomalies ont été sélectionnées.
                        </Alert>
                    </div>
                </div>

                {/* Modal Body */}
                <div className="mt-4">

                    {/* Error message if a field is missing */}
                    {showError && <div className="mb-6">
                        <span className="text-red-500">Veuillez remplir tous les champs obligatoires (*)</span>
                    </div>}

                    {/* Depth(s) */}
                    <div className='mb-6'>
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
                    <div className='mb-6'>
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

                    {/* Comments */}
                    <div className='mb-6'>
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
                <div className="flex justify-center items-center border-t pt-5">
                    <button
                        onClick={() => {
                            if (selectedDepths && selectedDepths.length !== 0 && selectedQuality) {

                                // Close the modal
                                setShowError(false);
                                setIsAnomalySelectModalOpen(false);

                                // Update the anomalies data
                                startTransition(() => {
                                    selectedAnomalies.forEach((a) => {

                                        // Name the file index and anomaly key
                                        const fileIndex = a[0];
                                        const key = a[1];

                                        // Update the files
                                        handleGroupChange(selectedQuality.value, 'quality_auto', fileIndex, key, setFiles);

                                        // Update the comments
                                        handleGroupChange(comments, 'comment_ana', fileIndex, key, setFiles);

                                        // Change the color of the row by updating the anomaly status
                                        setAnomalyChecked(prevAnomaly => ({
                                            ...prevAnomaly,
                                            [`${fileIndex}-${key}`]: true,
                                        }));
                                    })
                                });
                            } else {
                                setShowError(true);
                            }
                        }}
                        className="bg-gray-300 text-black text-xl hover:text-white py-3 px-5 rounded-md font-semibold"
                    >
                        Valider
                    </button>
                </div>
            </div>
        </div>
    );
}