// Imports
import type { HighchartsReactRefObject } from "highcharts-react-official";

/**
 * Interface defining the props for the PlotComponent.
 *
 * @property {Object} data - An object where each key corresponds to a series name and the value is an array of [x, y] coordinate pairs.
 * @param {Array<{ [key: number]: QualificationFileGroup }>} files - 
 *      A nested dictionary of files, where the first key is a string (file depth),
 *      and the second key is a number representing a group, each mapping to a QualificationFileGroup.
 * @property {number} fileNumber - A numeric identifier for the current file or dataset, used for coloring or series separation.
 * @property {number | null} minZoom - The minimum x-axis value to apply for initial zoom. Set to null to disable.
 * @property {number | null} maxZoom - The maximum x-axis value to apply for initial zoom. Set to null to disable.
 * @property {React.Dispatch<React.SetStateAction<[number, number][]>>} setSelectedAnomalies - The state setter function of the selected anomalies array.
 * @property {React.Dispatch<React.SetStateAction<boolean>>} setIsAnomalySelectModalOpen - The state setter function of the opening state of the modal for the selected anomalies.
 */
export interface PlotComponentProps {
    data: { [key: string]: [number, number][] };
    files: { [key: string]: { [key: number]: QualificationFileGroup } },
    fileNumber: number;
    minZoom: number | null;
    maxZoom: number | null;
    setSelectedAnomalies: React.Dispatch<React.SetStateAction<[number, number][]>>,
    setIsAnomalySelectModalOpen: React.Dispatch<React.SetStateAction<boolean>>
}

/**
 * Interface representing a group of qualification file entries.
 * Each key maps to an array of string values corresponding to columns in the dataset.
 * This structure is typically used for processing qualification data grouped by a specific logic (e.g., group ID or key).
 *
 * @property {string[]} DateTime_raw - Raw date and time strings as recorded.
 * @property {string[]} DateTime_UTC - Normalized UTC date and time strings.
 * @property {string[]} site_ID - Identifiers of the measurement sites.
 * @property {string[]} depth_m - Depth measurements in meters (as strings).
 * @property {string[]} cd_param_ana - Parameter codes for the analysis.
 * @property {string[]} res_ana - Result values from the analysis.
 * @property {string[]} cd_unit_ana - Unit codes corresponding to the analysis results.
 * @property {string[]} cd_mat_ana - Material codes analyzed.
 * @property {string[]} outlier - Flags indicating outliers (0 or 1).
 * @property {string[]} negative - Flags indicating negative values (0 or 1).
 * @property {string[]} repetition - Flags indicating repeated values (0 or 1).
 * @property {string[]} highRoc - Flags indicating high rate-of-change anomalies (0 or 1).
 * @property {string[]} quality_auto - Automatically determined quality flags (1, 2 or 3).
 * @property {string[]} correct_pc - Correction percentages applied (as strings).
 * @property {string[]} day_UTC - Day of the measurement in UTC.
 * @property {string[]} site_max_depth - Maximum depth per site (as strings).
 * @property {string[]} comment_ana - Comments related to the analysis.
 * @property {string[]} cd_qualif_acq_res_ana - Qualification acquisition codes for results.
 * @property {number[]} group_id - Numeric ID used to group records.
 * @property {string[]} group_key - Unique string key for the group.
 * @property {string[]} [key] - Allows for additional arbitrary string array fields.
 */
interface QualificationFileGroup {
    DateTime_raw: string[];
    DateTime_UTC: string[];
    site_ID: string[];
    depth_m: string[];
    cd_param_ana: string[];
    res_ana: string[];
    cd_unit_ana: string[];
    cd_mat_ana: string[];
    outlier: string[];
    negative: string[];
    repetition: string[];
    highRoc: string[];
    quality_auto: string[];
    correct_pc: string[];
    day_UTC: string[];
    site_max_depth: string[];
    comment_ana: string[];
    cd_qualif_acq_res_ana: string[];
    group_id: number[];
    group_key: string[];
    [key: string]: string[];
}

/**
 * Interface representing an update operation on a specific field
 * within a QualificationFileGroup object.
 *
 * @property {keyof QualificationFileGroup} field - The key of the field to be updated.
 *   Must be one of the defined keys in the QualificationFileGroup interface.
 */
interface FieldUpdate {
    field: keyof QualificationFileGroup;
}

/**
 * Props for the AnomalySelectModal component.
 *
 * @property files - A nested dictionary of files, where the first key is a string (file depth),
 *                   and the second key is a number representing a group, each mapping to a QualificationFileGroup.
 * @property selectedAnomalies - A list of selected anomalies, each represented by a tuple [fileIndex, groupIndex].
 * @property setIsAnomalySelectModalOpen - A React state setter to control the visibility of the modal.
 * @property setFiles - A React state setter to update the files object.
 * @property setAnomalyChecked - A React state setter to update the checked state of anomalies by their keys.
 * @property startTransition - A function from React's concurrent features to schedule a state update as a transition.
 */
export interface AnomalySelectModalProps {
    files: { [key: string]: { [key: number]: QualificationFileGroup } },
    selectedAnomalies: [number, number][],
    setIsAnomalySelectModalOpen: React.Dispatch<React.SetStateAction<boolean>>,
    setFiles: React.Dispatch<React.SetStateAction<{ [key: string]: { [key: number]: QualificationFileGroup } }>>,
    setAnomalyChecked: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>,
    startTransition: (callback: () => void) => void
}

/**
 * Props for the NewAnomalyModal component.
 *
 * @property files - A nested dictionary of files, where the outer key is a string (file depth),
 *                   and the inner key is a number representing a group. Each group maps to a QualificationFileGroup object.
 * @property setIsNewAnomalyModalOpen - A React state setter function to control the visibility of the New Anomaly Modal.
 * @property setFiles - A React state setter function to update the nested dictionary of files.
 * @property startTransition - A React function used to schedule state updates with lower priority using concurrent rendering.
 */
export interface NewAnomalyModalProps {
    files: { [key: string]: { [key: number]: QualificationFileGroup } },
    setIsNewAnomalyModalOpen: React.Dispatch<React.SetStateAction<boolean>>,
    setFiles: React.Dispatch<React.SetStateAction<{ [key: string]: { [key: number]: QualificationFileGroup } }>>,
    startTransition: (callback: () => void) => void
}
