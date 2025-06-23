'use client'

// Imports
import { QualificationFileGroup } from '@/types/validation';
import Highcharts from 'highcharts';
import { MultiValue } from 'react-select';
import { SelectOption } from '@/types/globals';
import * as dfd from 'danfojs';

/**
 * Updates the specified field (quality or comment) and the status of a group in the file structure.
 *
 * @param value - The new value to apply to the selected field.
 * @param selectedField - The field to update ("quality_auto" or other group-related key).
 * @param fileIndex - The index of the file in the file array.
 * @param key - The key identifying the specific group in the file.
 * @param setFiles - The state setter function for updating the files dictionary.
 */
export const handleGroupChange = (
    value: string,
    selectedField: keyof QualificationFileGroup,
    fileIndex: number,
    key: number,
    setFiles: React.Dispatch<React.SetStateAction<{ [key: string]: { [key: number]: QualificationFileGroup } }>>
) => {

    // Update the quality 
    setFiles(prevFiles => {

        // Retrieve the current group
        const updatedFiles = { ...prevFiles };
        const currentFile = { ...updatedFiles[fileIndex] };
        const currentGroup = { ...currentFile[key] };

        // Get the size of the group
        const groupSize = currentGroup.DateTime_UTC.length;

        // Update the data status
        currentGroup.cd_stat_res_ana = Array(groupSize).fill('3');

        // Update the quality or comments of the group
        currentGroup[selectedField] = Array(groupSize).fill(value);
        currentFile[key] = currentGroup;
        updatedFiles[fileIndex] = currentFile;

        return updatedFiles;
    });
};

/**
 * Returns a color for a graph series based on the name of the series and its index.
 * - If the name includes "Incorrecte", the color is red.
 * - If the name includes "Incertaine", the color is orange.
 * - Otherwise, it selects a color from a blue palette generated according to the number of files.
 *
 * @param name - The name of the graph series.
 * @param counter - The index of the series to select a color from the palette.
 * @param fileNumber - The total number of files, used to generate the blue palette.
 * @returns A string representing the color to use for the series.
 */
export const selectGraphColor = (name: string, counter: number, fileNumber: number) => {

    // Select the color according to the type of data
    if (name.includes("Incorrecte")) {
        return "red";
    } else if (name.includes("Incertaine")) {
        return "orange";
    } else {
        return generateBluePalette(fileNumber)[counter];
    }
}

/**
 * Generates a palette of blue colors with varying lightness.
 *
 * @param {number} count - The number of colors to generate in the palette.
 * @returns {string[]} An array of HSL color strings in the blue hue (220°),
 *                     with lightness values ranging from 30% to 60%.
 *
 * The function creates a smooth gradient of blue shades by evenly
 * distributing the lightness across the specified number of colors.
 */
export function generateBluePalette(count: number) {

    // Initialize the colors array
    const colors = [];

    // Create a blue color palette between 30% and 60% of lightness 
    for (let i = 0; i < count; i++) {
        const lightness = 30 + i * (30 / (count - 1));
        colors.push(`hsl(220, 100%, ${lightness}%)`);
    }

    return colors;
}

/**
 * Formats qualification file data for graphical representation.
 *
 * @param {{ [key: string]: { [key: number]: QualificationFileGroup } }} files -
 *        A nested dictionary of files, where the first key is a string (e.g., file identifier),
 *        and the second key is a group ID, each mapping to a QualificationFileGroup.
 *
 * @returns {Promise<{ [key: string]: [number, number][] }>} A dictionary where:
 *  - Keys are strings representing series labels (e.g., "10 m", "10 m - Incorrecte - N", "10 m - inter").
 *  - Values are arrays of [timestamp, value] pairs. If a value does not match the condition,
 *    it is recorded as `NaN` for that series.
 *
 * ### Processing Logic:
 * For each measurement group (per depth), the function extracts:
 *
 * 1. **Valid Data**:
 *    - Where `quality_auto[0] === "1"`, values are considered valid and assigned to the base depth label (e.g., "10 m").
 *
 * 2. **Incorrect Data (quality_auto[0] === "2")**, classified into:
 *    - `Incorrecte - H` : If `outlier` is "1" or "-1".
 *    - `Incorrecte - N` : If not an outlier, but `negative` is "1" or "-1".
 *    - `Incorrecte - R` : If not an outlier or negative, but `repetition` is "1" or "-1".
 *    - `Incorrecte - V` : If none of the above, but `highRoc` is "1" or "-1".
 *
 * 3. **Uncertain Data (quality_auto[0] === "3")**, classified similarly:
 *    - `Incertaine - H`, `N`, `R`, `V` — based on the same cascade of conditions as for incorrect data.
 *
 * 4. **Edge Points ("inter")**:
 *    - First and last data points of each series (i === 0 or i === dates.length - 1) are also recorded
 *      under the label `${depth} - inter` for use in interpolation or visualization contexts.
 */
export const formatGraphData = async (
    files: { [key: string]: { [key: number]: QualificationFileGroup } }
): Promise<{ [key: string]: [number, number][] }> => {

    // Initialize the data dictionary
    const graphData: { [key: string]: [number, number][] } = {};

    // Data treatment function
    const pushData = (
        label: string,
        condition: (index: number) => boolean,
        dates: number[],
        values: string[]
    ) => {

        // Initialize the dictionary
        if (!(label in graphData)) graphData[label] = [];

        // Add the pairs of [date, value]
        graphData[label].push(
            ...dates.map((val, i): [number, number] => [val, condition(i) ? Number(values[i]) : NaN])
        );
    };

    // Iterate over the files
    Object.values(files).forEach((file) => (

        // Construct the dictionary with depth as key and pairs of (date, temperature) as values
        Object.entries(file).forEach(([_, value]) => {

            // Initialize the parameters
            const depth = `${value.depth_m[0]} m`;
            const values = value.res_ana;

            // Format the date as numbers (timestamps)
            const dates = value.DateTime_raw.map((d) => new Date(d).getTime());

            // Define the conditions
            const isOutlier = ["1", "-1"].includes(value.outlier[0]);
            const isNegative = ["1", "-1"].includes(value.negative[0]);
            const isRepetition = ["1", "-1"].includes(value.repetition[0]);
            const isHighRoc = ["1", "-1"].includes(value.highRoc[0]);
            const isValid = value.quality_auto[0] === "1";
            const isIncorrect = value.quality_auto[0] === "2";
            const isDoubtful = value.quality_auto[0] === "3";

            // Add valid data to the dictionary
            pushData(depth, () => isValid, dates, values);

            // Add incorrect data to the dictionary
            pushData(`${depth} - Incorrecte - H`, () => isOutlier && isIncorrect, dates, values);
            pushData(`${depth} - Incorrecte - N`, () => !isOutlier && isNegative && isIncorrect, dates, values);
            pushData(`${depth} - Incorrecte - R`, () => !isOutlier && !isNegative && isRepetition && isIncorrect, dates, values);
            pushData(`${depth} - Incorrecte - V`, () => !isOutlier && !isNegative && !isRepetition && isHighRoc && isIncorrect, dates, values);

            // Add doubtful data to the dictionary
            pushData(`${depth} - Incertaine - H`, () => isOutlier && isDoubtful, dates, values);
            pushData(`${depth} - Incertaine - N`, () => !isOutlier && isNegative && isDoubtful, dates, values);
            pushData(`${depth} - Incertaine - R`, () => !isOutlier && !isNegative && isRepetition && isDoubtful, dates, values);
            pushData(`${depth} - Incertaine - V`, () => !isOutlier && !isNegative && !isRepetition && isHighRoc && isDoubtful, dates, values);

            // Add joined segments to the data
            pushData(`${depth} - inter`, (i) => i === 0 || i === dates.length - 1, dates, values);

        })
    ))

    return graphData;
}

/**
 * Handles the selection event on the Highcharts graph. It filters the data anomalies 
 * that are within the selected area (defined by the x and y axis ranges) and updates 
 * the state with the selected anomalies.
 *
 * @param {Highcharts.SelectEventObject} event - The event object from Highcharts when a selection is made.
 * The event contains the axis ranges (min and max) for both x and y axes, which are used to filter the data.
 * @param {{ [key: string]: { [key: number]: QualificationFileGroup } }} files - 
 *        A nested dictionary of files, where the first key is a string (file depth),
 *        and the second key is a number representing a group, each mapping to a QualificationFileGroup.
 * @param {React.Dispatch<React.SetStateAction<[number, number][]>>} setSelectedAnomalies - The state setter function for updating the selected anomalies array.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setIsAnomalySelectModalOpen - The state setter function for updating the opening state of the selected anomalies modal.
 * @returns {void} - This function does not return anything. It updates the state with the selected anomalies.
 */
export function selectData(
    event: Highcharts.SelectEventObject,
    files: { [key: string]: { [key: number]: QualificationFileGroup } },
    setSelectedAnomalies: React.Dispatch<React.SetStateAction<[number, number][]>>,
    setIsAnomalySelectModalOpen: React.Dispatch<React.SetStateAction<boolean>>
): void {
    // Prevent the default behavior of zooming when a selection is made
    event.preventDefault();

    // Get the x and y axis minimum and maximum values from the selection area
    const xMin = event.xAxis[0].min;
    const xMax = event.xAxis[0].max;
    const yMin = event.yAxis[0].min;
    const yMax = event.yAxis[0].max;

    // Retrieve the selected anomalies
    const selectedAnomalies: [number, number][] = [];
    Object.entries(files).map(([fileIndex, file]) => {
        Object.entries(file).filter(([_, value]) => value.quality_auto[0] !== '1').map(([key, value]) => {

            // Format the dates as numbers (timestamps)
            const dates = value.DateTime_raw.map((dateStr: string) => new Date(dateStr).getTime());

            // Get the date extrema (minimum and maximum)
            const minDate = new Date(Math.min(...dates)).getTime();
            const maxDate = new Date(Math.max(...dates)).getTime();

            // Get the temperature extrema (minmum and maximum)
            const minTemp = Math.min(...value.res_ana.map(v => Number(v)));
            const maxTemp = Math.max(...value.res_ana.map(v => Number(v)));

            // Check the boundaries conditions
            const minTimeCondition = (xMin <= minDate);
            const maxTimeCondition = (xMax >= maxDate);
            const minTempCondition = (yMin <= minTemp);
            const maxTempCondition = (yMax >= maxTemp);

            // Check if the anomaly is situated inside the selected container
            if (minTimeCondition && maxTimeCondition && minTempCondition && maxTempCondition) {
                selectedAnomalies.push([Number(fileIndex), Number(key)]);
            }
        })
    })

    // Update the state with the selected points
    setSelectedAnomalies(selectedAnomalies);

    // Open the modal
    setIsAnomalySelectModalOpen(true);
};

/**
 * Generates a list of Highcharts series options from input temperature data.
 *
 * This function takes structured time-series data and transforms it into
 * properly configured Highcharts series objects, supporting both valid
 * depth curves and various types of anomaly markers (e.g. 'Incorrecte', 'Incertaine').
 * It also handles legend deduplication and applies specific visual styles (e.g. line vs scatter).
 *
 * @param {Object} data - An object where keys represent curve names and values are arrays of [x, y] points.
 *                        Valid names may end with "m" (for depth) or indicate anomalies (e.g., "Incorrecte - H").
 * @param {number} fileNumber - The index of the file, used to assign consistent colors across plots.
 *
 * @returns {Highcharts.SeriesOptionsType[]} An array of Highcharts-compatible series configurations
 *                                           ready to be used in the chart options.
 */
export const createPlotSeries = (
    data: { [key: string]: [number, number][] },
    fileNumber: number
): Highcharts.SeriesOptionsType[] => {

    // Initialize the curve counter and the set of legend items
    let counter = 0;
    const seenLegend = new Set<string>();

    // Set the markers of the anomalies
    const dictMarker: { [key: string]: string } = {
        'H': 'diamond',
        'N': 'square',
        'R': 'triangle',
        'V': 'triangle-down'
    };

    // Create the series by iterating over data
    const series = Object.entries(data)
        .sort(([nameA], [nameB]) => {

            // Check the type of data (valid or not)
            const endsWithM_A = nameA.endsWith("m");
            const endsWithM_B = nameB.endsWith("m");

            // Push the valid data first and then the anomalies
            if (endsWithM_A && !endsWithM_B) return -1;
            if (!endsWithM_A && endsWithM_B) return 1;

            // Alphabetical comparison order
            return nameA.localeCompare(nameB);
        })
        .map(([name, points]) => {

            // Initialize the series dictionary
            const serie: Highcharts.SeriesLineOptions | Highcharts.SeriesScatterOptions = {
                type: 'line',
                data: points,
                lineWidth: 1
            };

            // Add the curves configurations
            if (!/Incorrecte|Incertaine|inter/.test(name)) {

                // Valid data : name and marker
                counter++;
                serie.name = name;
                serie.marker = { enabled: false };

            } else if (name.includes("inter")) {

                // Inter segments data : name, marker and legend
                serie.name = name;
                serie.marker = { enabled: false };
                serie.showInLegend = false;
                serie.dashStyle = 'Dot';

            } else {

                // Non valid data : name, marker and legend
                serie.name = name.slice(-14);
                serie.marker = {
                    enabled: true,
                    radius: 5,
                    symbol: dictMarker[name.slice(-1)]
                };
                if (seenLegend.has(name.slice(-14))) {
                    serie.showInLegend = false;
                } else {
                    seenLegend.add(name.slice(-14));
                };

            }

            // Add the color of the curve
            serie.color = selectGraphColor(name, counter, fileNumber);

            return serie;
        })

    return series;
}

/**
 * Creates a configuration object for a styled Highcharts button.
 *
 * @param {string} text - The label text displayed on the button.
 * @param {() => void} onButtonClick - The callback function to execute when the button is clicked.
 *
 * @returns {object} A Highcharts button configuration object with predefined styles and click handler.
 */
export const createPlotButton = (text: string, onButtonClick: () => void) => ({
    text,
    useHTML: true,
    theme: {
        fill: '#f7f7f7',
        stroke: 'silver',
        style: {
            textAlign: 'center',
            color: '#333',
            fontSize: '14px',
        },
        r: 5
    },
    y: 10,
    onclick: onButtonClick,
});

/**
 * Formats a legend label string for display in the chart legend.
 * 
 * - If the label indicates depth (contains "m"), it prepends "Profondeur : ".
 * - If the label corresponds to an anomaly type ("Incertaine" or "Incorrecte") with a code, 
 *   it returns a formatted string explaining the anomaly type in French.
 * - Otherwise, returns the label unchanged.
 * 
 * @param {string} name - The original legend label.
 * @returns {string} The formatted HTML string for the legend label.
 */
export const formatLegendLabel = (name: string): string => {
    // Depth curves
    if (name.includes("m")) {
        return '<b>Profondeur : </b>' + name;
    }

    // Type of anomalies
    const labelsMap: { [key: string]: string } = {
        "H": "hors bornes",
        "N": "négative",
        "R": "répétition",
        "V": "variation brutale",
    };

    // Match the name with the quality and the type
    const match = name.match(/^(Incertaine|Incorrecte) - ([HNRV])$/);

    // Format the legend for the quality curves
    if (match) {
        const [, labelType, code] = match;
        const explanation = labelsMap[code];
        return `<b>Qualité : </b>${labelType} (${explanation})`;
    }

    return name;
}

/**
 * Formats the tooltip content for a data point in the chart.
 * 
 * - Formats the x value as a date/time string.
 * - Formats the y value as a number with two decimals or 'N/A' if undefined.
 * - Uses the series name to display depth or special labels.
 * - Returns a custom label "Ligne de liaison" if the series name contains "inter".
 * 
 * @param {number} x - The x value (timestamp) of the data point.
 * @param {number | undefined} y - The y value (temperature) of the data point, or undefined.
 * @param {Highcharts.Series} series - The series to which the data point belongs.
 * 
 * @returns {string} The formatted HTML string for the tooltip content.
 */
export const formatTooltip = (x: number, y: number | undefined, series: Highcharts.Series): string => {
    // Format the date and the value
    const formattedDate = Highcharts.dateFormat('%d/%m/%Y %H:%M:%S', x);
    const value = typeof y === 'number' ? y.toFixed(2) : 'N/A';
    const name = series.name;

    // Format the tooltip text
    if (name.includes("inter")) return "Ligne de liaison"
    return `<b>Profondeur:</b> ${name}<br><b>Date et heure:</b> ${formattedDate}<br><b>Température:</b> ${value}°C`;
}

/**
 * Generates Highcharts chart options for rendering a scatter/line plot with interactive zoom and selection.
 * 
 * @param {Object} data - Object mapping series names to arrays of [x, y] data points.
 * @param {number} fileNumber - Number of files or datasets, used for color selection.
 * @param {string} selectedMode - Current interaction mode, either 'zoom' or 'select'.
 * @param {React.Dispatch<React.SetStateAction<[number, number][]>>} setSelectedAnomalies - Setter to update selected anomalies array state.
 * @param {React.Dispatch<React.SetStateAction<string>>} setSelectedMode - Setter to update the current interaction mode.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setIsAnomalySelectModalOpen - Setter to update the opening state of the selected anomalies modal.
 * 
 * @returns {Highcharts.Options} Highcharts chart configuration object.
 */
export const getChartOptions = (
    data: { [key: string]: [number, number][] },
    files: { [key: string]: { [key: number]: QualificationFileGroup } },
    fileNumber: number,
    selectedMode: string,
    setSelectedAnomalies: React.Dispatch<React.SetStateAction<[number, number][]>>,
    setSelectedMode: React.Dispatch<React.SetStateAction<string>>,
    setIsAnomalySelectModalOpen: React.Dispatch<React.SetStateAction<boolean>>
): Highcharts.Options => {
    return {
        // Chart configuration
        chart: {
            // Panning
            panning: {
                enabled: true,
                type: 'xy'
            },
            panKey: 'shift',

            // Zoom
            zooming: {
                mouseWheel: true,
                type: 'xy'
            },
            resetZoomButton: {
                position: {
                    align: 'left',
                    x: 10
                }
            },

            // Select event
            events: {
                selection: function (event: Highcharts.SelectEventObject) {
                    if (selectedMode === 'select' && event.xAxis) {
                        selectData(event, files, setSelectedAnomalies, setIsAnomalySelectModalOpen);
                        return false;
                    };
                    return true;
                }
            }
        },

        // Mouse mode : zoom or select
        exporting: {
            enabled: true,
            buttons: {
                // Menu standoff
                contextButton: { y: 10 },

                // Zoom button
                zoomButton: createPlotButton("Zoom", () => setSelectedMode('zoom')),

                // Select button
                selectButton: createPlotButton("Select", () => setSelectedMode('select'))
            }
        },

        // X axis settings
        xAxis: {
            title: {
                text: 'Date et heure (UTC)',
                style: {
                    fontSize: '16px',
                }
            },
            gridLineColor: '#e0e0e0',
            labels: {
                formatter: function (this: Highcharts.AxisLabelsFormatterContextObject) {
                    return Highcharts.dateFormat('%d/%m/%Y', Number(this.value));
                },
                style: {
                    fontSize: '15px',
                }
            },
            minPadding: 0.05,
            maxPadding: 0.05
        },

        // Y axis settings
        yAxis: {
            title: {
                text: 'Température (°C)',
                style: {
                    fontSize: '16px',
                }
            },
            gridLineColor: '#e0e0e0',
            labels: {
                style: {
                    fontSize: '15px',
                }
            },
            minPadding: 0.05,
            maxPadding: 0.05,
            opposite: false,
        },

        // Data settings
        series: createPlotSeries(data, fileNumber),

        // Legend
        legend: {
            useHTML: true,
            labelFormatter: function (this: Highcharts.Series | Highcharts.Point) {
                return formatLegendLabel(this.name);
            }
        },

        // Plot settings
        title: { text: '' },
        tooltip: {
            formatter: function (this: Highcharts.Point) {
                return formatTooltip(this.x, this.y, this.series);
            }
        }
    };
}

/**
 * Toggles the zoom level on a specific anomaly or data segment in the chart.
 * If currently zoomed in, it zooms out to reset the view. If zoomed out, it zooms in
 * with an extra day margin on both sides of the selected date range.
 *
 * Also updates the UI state to reflect zoom and anomaly selection.
 *
 * @param {number} fileIndex - Index of the file in the dataset.
 * @param {string} key - Unique identifier for the anomaly or data segment.
 * @param {Date} minDate - The starting date of the zoom range.
 * @param {Date} maxDate - The ending date of the zoom range.
 * @param {{ [key: string]: boolean }} zoomIn - Current zoom status map per anomaly key.
 * @param {React.Dispatch<React.SetStateAction<number | null>>} setMinZoom - State setter for the minimum x-axis zoom.
 * @param {React.Dispatch<React.SetStateAction<number | null>>} setMaxZoom - State setter for the maximum x-axis zoom.
 * @param {React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>} setZoomIn - State setter to toggle zoom icon state.
 * @param {React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>} setAnomalyChecked - State setter to mark an anomaly row as checked.
 */
export const handleZoomClick = async (
    fileIndex: number,
    key: string,
    minDate: Date,
    maxDate: Date,
    zoomIn: { [key: string]: boolean },
    setMinZoom: React.Dispatch<React.SetStateAction<number | null>>,
    setMaxZoom: React.Dispatch<React.SetStateAction<number | null>>,
    setZoomIn: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>,
    setAnomalyChecked: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>
) => {
    // Compute a timestamp day value
    const oneDay = 24 * 60 * 60 * 1000;
    const zoomStatus = zoomIn[`${fileIndex}-${key}`];

    // Zoom in 
    if (zoomStatus) {
        setMinZoom(minDate.getTime() - oneDay);
        setMaxZoom(maxDate.getTime() + oneDay);
    } else { // Zoom out
        setMinZoom(null);
        setMaxZoom(null);
    }

    // Change the status of the zoom
    if (!zoomStatus) {
        setZoomIn(prevZoom =>
            Object.fromEntries(
                Object.keys(prevZoom).map(key => [key, true])
            )
        );
    } else {
        setZoomIn(prevZoom => ({
            ...prevZoom,
            [`${fileIndex}-${key}`]: !zoomStatus,
        }));
    }

    // Change the color or the row by updating the anomaly status
    setAnomalyChecked(prevAnomaly => ({
        ...prevAnomaly,
        [`${fileIndex}-${key}`]: true,
    }));
}

/**
 * Checks for overlaps between a specified time interval and existing anomalies 
 * across selected depths in a nested files structure.
 *
 * @param files - A nested dictionary where the first key is a depth (string), 
 *                the second key is a numeric identifier for a group, and the 
 *                value is a QualificationFileGroup containing anomaly data.
 * @param startDatetime - The start datetime of the new anomaly (format: YYYY-MM-DDTHH:mm:00).
 * @param endDatetime - The end date of the new anomaly (format: YYYY-MM-DDTHH:mm:00).
 * @param selectedDepths - A list of selected depth options, each with a `value` corresponding 
 *                         to a key in the outer `files` dictionary.
 * 
 * @returns An array of booleans, each indicating whether an overlap was found for the corresponding selected depth.
 */
export const checkAnomalyOverlap = (
    files: { [key: string]: { [key: number]: QualificationFileGroup } },
    startDatetime: Date,
    endDatetime: Date,
    selectedDepths: MultiValue<SelectOption>
): boolean[] => {

    // Filter the files with the selected depth(s)
    const filteredFiles = Object.entries(files).filter(([depth, _]) => selectedDepths.map((s) => s.value).includes(depth));

    // Check the overlap with other anomalies
    const checkOverlap = filteredFiles.map(([_, v]) => Object.values(v).filter((value) => value.quality_auto[0] !== '1').some((value) => {

        // Format the dates as numbers (timestamps)
        const dates = value.DateTime_raw.map((dateStr: string) => new Date(dateStr).getTime());

        // Get the date boundaries (minimum and maximum)
        const minDate = new Date(Math.min(...dates));
        const maxDate = new Date(Math.max(...dates));

        // Presence of an overlap
        if (startDatetime <= maxDate && endDatetime >= minDate) {
            return true;
        };

        // Absence of overlap
        return false;
    }));

    return checkOverlap;
}

/**
 * Returns the group key of the first existing anomaly that overlaps with a new anomaly 
 * defined by the given datetime range within a specific file.
 * 
 * This function iterates through all groups in the specified file (identified by `fileIndex`) 
 * and checks for temporal overlap with the new anomaly. Only groups with a `quality_auto[0]` of '1'
 * are considered valid candidates for overlap (clean data).
 *
 * @param files - A nested dictionary where:
 *                - the first key is a depth (string),
 *                - the second key is a group index (number),
 *                - the value is a QualificationFileGroup with anomaly data.
 * @param startDatetime - Start date of the new anomaly in the format 'YYYY-MM-DDTHH:mm:00'.
 * @param endDatetime - End date of the new anomaly in the format 'YYYY-MM-DDTHH:mm:00'.
 * @param fileIndex - The key representing the depth in the `files` dictionary to search for overlap.
 * 
 * @returns The key of the first group that overlaps with the new anomaly timeframe, or `null` if none is found.
 */
export const getGroupKeyNewAnomaly = (
    files: { [key: string]: { [key: number]: QualificationFileGroup } },
    startDatetime: Date,
    endDatetime: Date,
    fileIndex: string
): string | null => {

    // Initialize the overlap key
    let overlapKey = null;

    // Check the overlap with other anomalies
    for (const [key, value] of Object.entries(files[fileIndex])) {
        if (value.quality_auto[0] === '1') {

            // Format the dates as numbers (timestamps)
            const dates = value.DateTime_raw.map((dateStr: string) => new Date(dateStr).getTime());

            // Get the date boundaries (minimum and maximum)
            const minDate = new Date(Math.min(...dates));
            const maxDate = new Date(Math.max(...dates));

            // Presence of an overlap
            if (startDatetime <= maxDate && endDatetime >= minDate) {
                overlapKey = key;
                break;
            }
        }
    }

    return overlapKey;
}

/**
 * Converts a Danfo.js DataFrame into a dictionary with column names as keys
 * and column values as arrays.
 *
 * @param df - A Danfo.js DataFrame coming from the same dictionary format to convert.
 * @returns An object with keys corresponding to column names and values as arrays of column data.
 */
function dfToDict(df: dfd.DataFrame) {

    // Initialize the new dictionary
    const dict: Partial<QualificationFileGroup> = {};

    // Add every column of the dataframe to the dictionary
    df.columns.forEach(col => {
        dict[col] = df.column(col).values as string[] | undefined;
    });

    return dict as QualificationFileGroup;
}

/**
 * Creates a new dictionary by inserting a "hole" of two keys after a specified insert key.
 * 
 * This function copies all key-value pairs from the input dictionary into a new dictionary.
 * Keys less than or equal to the insertKey remain unchanged.
 * Keys greater than the insertKey are shifted forward by 2 to make space.
 * 
 * This is useful when you want to insert new entries at insertKey + 1 and insertKey + 2
 * without overwriting existing data.
 * 
 * @param dict - The original dictionary with numeric keys and QualificationFileGroup values.
 * @param insertKey - The key after which to create space for two new entries.
 * @returns A new dictionary with keys after insertKey shifted by 2.
 */
function insertAndShift(dict: { [key: number]: QualificationFileGroup }, insertKey: number) {

    // Initialize the new dictionary and sort the keys of the original dictionary
    const newDict: { [key: number]: QualificationFileGroup } = {};
    const keys = Object.keys(dict).map(Number).sort((a, b) => a - b);

    // Create the new dictionary
    for (const key of keys) {
        if (key <= insertKey) {
            newDict[key] = dict[key];
        } else {
            newDict[key + 2] = dict[key];
        }
    }

    return newDict;
}

/**
 * Adds a new anomaly to the specified file and group within the files state.
 *
 * This function splits the existing group data based on the given anomaly date range
 * into three subgroups: before, during, and after the anomaly period. It inserts a 
 * "hole" in the group's key sequence to accommodate the new anomaly group, updates
 * quality values, comments, and group IDs accordingly, then updates
 * the files state using the provided React state setter.
 *
 * @param startDate - The start date of the new anomaly in 'YYYY-MM-DD' format.
 * @param endDate - The end date of the new anomaly in 'YYYY-MM-DD' format.
 * @param startTime - The start time of the new anomaly in 'HH:mm' format.
 * @param endTime - The end time of the new anomaly in 'HH:mm' format.
 * @param qualityValue - The quality value to assign to the new anomaly group.
 * @param type - The anomaly type as a string, used to update the group key.
 * @param comments - Comments related to the new anomaly.
 * @param fileIndex - The key identifying the file to update within the files dictionary.
 * @param key - The numeric key representing the group within the file to modify.
 * @param setFiles - React state setter function to update the files dictionary.
 *
 * @returns void
 */
export const addNewAnomaly = (
    startDate: string,
    endDate: string,
    startTime: string,
    endTime: string,
    qualityValue: string,
    type: string,
    comments: string,
    fileIndex: string,
    key: number,
    setFiles: React.Dispatch<React.SetStateAction<{ [key: string]: { [key: number]: QualificationFileGroup } }>>
) => {

    // Create the date objects 
    const startDatetime = new Date(`${startDate}T${startTime}:00`);
    const endDatetime = new Date(`${endDate}T${endTime}:00`);

    // Update the files
    setFiles(prevFiles => {

        // Retrieve the current file and group
        const updatedFiles = { ...prevFiles };
        let currentFile = { ...updatedFiles[fileIndex] };
        const currentGroup = { ...currentFile[key] };

        // Transform the group into a dataframe
        const groupDataframe = new dfd.DataFrame(currentGroup);

        // Map the datetime values as numbers
        const timestampsUTC = groupDataframe["DateTime_UTC"].values.map(
            (val: string) => new Date(val).getTime()
        );
        groupDataframe.addColumn("DateTime_UTC", timestampsUTC, { inplace: true });

        // Split into 3 sub groups (before, during and after the new anomaly)
        const subGroupsDataFrame: dfd.DataFrame[] = [
            groupDataframe.loc({ rows: groupDataframe['DateTime_UTC'].lt(startDatetime.getTime()) }),
            groupDataframe.loc({ rows: groupDataframe['DateTime_UTC'].ge(startDatetime.getTime()).and(groupDataframe['DateTime_UTC'].le(endDatetime.getTime())) }),
            groupDataframe.loc({ rows: groupDataframe['DateTime_UTC'].gt(endDatetime.getTime()) })
        ];

        // Reset the type of the datetimes to original format
        const subGroups: QualificationFileGroup[] = subGroupsDataFrame.map((df: dfd.DataFrame) => {
            const strUTC = df["DateTime_UTC"].values.map((val: number) => {
                const date = new Date(val);
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, "0");
                const day = String(date.getDate()).padStart(2, "0");
                const hours = String(date.getHours()).padStart(2, "0");
                const minutes = String(date.getMinutes()).padStart(2, "0");
                const seconds = String(date.getSeconds()).padStart(2, "0");
                return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
            });
            df.addColumn("DateTime_UTC", strUTC, { inplace: true });
            return dfToDict(df);
        });

        // Get the sizes of the groups
        const groupSizes = subGroups.map((s) => s.DateTime_UTC.length);

        // Update the group key, the quality, the comments and the group id
        currentFile = insertAndShift(currentFile, key);
        subGroups.forEach((sg, index) => {

            // Anomaly group
            if (index === 1) {
                // Update the error type
                sg[type] = Array(groupSizes[index]).fill(1);

                // Update the quality, comments and group id of the group
                sg.quality_auto = Array(groupSizes[index]).fill(qualityValue);
                sg.comment_ana = Array(groupSizes[index]).fill(comments);
                sg.group_id = Array(groupSizes[index]).fill(key + index);
            }

            // Add a group id value and update the file
            if (index !== 0) {
                currentFile[key + index] = sg;
            } else {
                currentFile[key] = sg;
            }
        })

        // Update the files
        updatedFiles[fileIndex] = currentFile;

        return updatedFiles;
    });
};

/**
 * Handles the validation and creation of a new anomaly.
 *
 * This function checks for the presence of required fields, validates that
 * the start date is before the end date, and ensures no overlapping anomalies exist.
 * If all checks pass, it creates one or more anomalies for the selected depths
 * and updates the state accordingly.
 *
 * @param {{ [key: string]: { [key: number]: QualificationFileGroup } }} files - The collection of qualification file groups, organized by file index and anomaly key.
 * @param {string | null} startDate - The selected start date (in YYYY-MM-DD format).
 * @param {string | null} endDate - The selected end date (in YYYY-MM-DD format).
 * @param {string | null} startTime - The selected start time (in HH:mm format).
 * @param {string | null} endTime - The selected end time (in HH:mm format).
 * @param {MultiValue<SelectOption> | null} selectedDepths - An array of selected depths for the anomaly.
 * @param {SelectOption | null} selectedQuality - The selected quality level of the anomaly.
 * @param {SelectOption | null} selectedType - The selected type of anomaly.
 * @param {string} comments - Optional comment for the anomaly.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setShowError - State setter for displaying or hiding error messages.
 * @param {React.Dispatch<React.SetStateAction<string>>} setMessageError - State setter for defining the error message text.
 * @param {Function} startTransition - React transition function for batching UI updates.
 * @param {React.Dispatch<React.SetStateAction<{ [key: string]: { [key: number]: QualificationFileGroup } }>>} setFiles - State setter for updating the `files` object with new anomalies.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setIsNewAnomalyModalOpen - State setter for toggling the visibility of the new anomaly modal.
 */
export const handleAddAnomalyClick = (
    files: { [key: string]: { [key: number]: QualificationFileGroup } },
    startDate: string | null,
    endDate: string | null,
    startTime: string | null,
    endTime: string | null,
    selectedDepths: MultiValue<SelectOption> | null,
    selectedQuality: SelectOption | null,
    selectedType: SelectOption | null,
    comments: string,
    setShowError: React.Dispatch<React.SetStateAction<boolean>>,
    setMessageError: React.Dispatch<React.SetStateAction<string>>,
    startTransition: (callback: () => void) => void,
    setFiles: React.Dispatch<React.SetStateAction<{ [key: string]: { [key: number]: QualificationFileGroup } }>>,
    setIsNewAnomalyModalOpen: React.Dispatch<React.SetStateAction<boolean>>
) => {
    if (startDate && endDate && startTime && endTime && selectedDepths && selectedDepths.length !== 0 && selectedQuality && selectedType) {

        // Create the date objects 
        const startDatetime = new Date(`${startDate}T${startTime}:00`);
        const endDatetime = new Date(`${endDate}T${endTime}:00`);

        if (startDatetime.getTime() >= endDatetime.getTime()) {

            // Show the error
            setShowError(true);
            setMessageError("Attention, votre date de début est postérieure à votre date de fin. Veuillez vérifier vos dates et heures de début et de fin.");

        } else {
            // Check the date overlap with other anomalies
            const checkOverlap = checkAnomalyOverlap(files, startDatetime, endDatetime, selectedDepths);

            if (checkOverlap.some((v) => v === true)) {

                // Show the error
                setShowError(true);
                setMessageError("Attention, il y a des chevauchements entre anomalies. Veuillez vérifier vos dates et heures de début et de fin.");

            } else {

                // Add the anomaly
                startTransition(() => {

                    // Retrieve the group key of the anomaly
                    const groupKeys: Array<string | null> = [];
                    selectedDepths.forEach((d) => {
                        groupKeys.push(getGroupKeyNewAnomaly(files, startDatetime, endDatetime, d.value));
                    })

                    // Add the anomaly to the files
                    if (groupKeys.includes(null)) {
                        setShowError(true);
                        setMessageError("Une erreur est survenue. Il est impossible de créer l'anomalie. Veuillez modifier les informations.");
                    } else {
                        selectedDepths.forEach((d, index) => {
                            addNewAnomaly(
                                startDate,
                                endDate,
                                startTime,
                                endTime,
                                selectedQuality.value,
                                selectedType.value,
                                comments,
                                d.value,
                                Number(groupKeys[index]),
                                setFiles
                            );
                        })
                    }
                });

                // Close the modal
                setShowError(false);
                setIsNewAnomalyModalOpen(false);
            }
        }
    } else {

        // Show the error
        setShowError(true);
        setMessageError("Veuillez remplir tous les champs obligatoires (*)");
    }
}

/**
 * Converts two nested dictionaries of grouped data into CSV strings.
 * 
 * This function processes temperature data and other parameter data,
 * concatenating and formatting them into CSV strings using Danfo.js,
 * and stores the results in a single output dictionary.
 *
 * @param {Object} files - A dictionary of temperature data.
 *                         Each key maps to another dictionary, where group IDs map to 
 *                         `QualificationFileGroup` entries. Each group represents 
 *                         a subset of the dataset.
 *
 * @param {Object} filesOtherParam - A dictionary of other parameter data 
 *                                   structured similarly to `files`.
 * 
 * @returns {Promise<Object>} A promise that resolves to a dictionary of CSV strings.
 *                            Each top-level key (e.g., depth or parameter ID) maps to a
 *                            CSV string representing the full concatenated data.
 *
 * ### Workflow:
 * 1. Initializes an empty dictionary to store the CSV strings.
 * 2. Processes the temperature data using `createCSVString`.
 * 3. Processes the other parameter data using `createCSVString`.
 * 4. Returns the populated dictionary of CSV strings.
 */
export const dictToCSV = async (
    files: { [key: string]: { [key: number]: QualificationFileGroup } },
    filesOtherParam: { [key: string]: { [key: number]: QualificationFileGroup } }
): Promise<{ [key: string]: string }> => {

    // Initialize the output dictionary
    const csvString: { [key: string]: string } = {};

    // Add the data
    [files, filesOtherParam].forEach(async (f) => {
        await createCSVString(f, csvString);
    })

    return csvString;
};

/**
 * Converts grouped qualification file data into CSV strings using Danfo.js.
 *
 * @param {{ [key: string]: { [key: number]: QualificationFileGroup } }} files -
 *        A nested dictionary where each top-level key (typically a file name or depth label)
 *        maps to an object whose keys are group identifiers and whose values are
 *        `QualificationFileGroup` objects (i.e., rows of measured data).
 *
 * @param {{ [key: string]: string }} csvString -
 *        An object that will be filled in-place with CSV strings for each top-level key in `files`.
 *        The keys in this output will follow the format:
 *        - `${key}-${param}` if the key doesn't already include a hyphen (`-`)
 *        - `${key}` as-is if it already includes a hyphen.
 *
 * @returns {Promise<void>} A promise that resolves when all CSV strings are generated.
 *
 * @async
 *
 * ### Processing Steps:
 * 1. Iterates over the outer dictionary (`files`) to process each group set individually.
 * 2. Filters out any groups that contain no data (`DateTime_raw.length === 0`).
 * 3. Converts each group to a `danfo.DataFrame`, then concatenates all into a single DataFrame.
 * 4. Adds a derived column: `cd_qualif_acq_res_ana`, a copy of `quality_auto`.
 * 5. Extracts the value of `cd_param_ana` from the first row to generate the output key (if needed).
 * 6. Converts the final DataFrame to a CSV string with a semicolon (`;`) separator.
 * 7. Stores the CSV string in the `csvString` object under the formatted key.
 */
export const createCSVString = async (
    files: { [key: string]: { [key: number]: QualificationFileGroup } },
    csvString: { [key: string]: string }
): Promise<void> => {
    // Iterate over the files
    for (const [key, value] of Object.entries(files)) {

        // Convert each sub-dict to a DataFrame
        const dfs = Object.values(value)
            .filter(group => group['DateTime_raw'].length !== 0)
            .map(group => new dfd.DataFrame(group));

        // Check if the array is not empty
        let tempCSVString = "";
        let param = "";
        if (dfs.length !== 0) {

            // Concatenate all DataFrames into one
            const concatenatedDf = dfd.concat({ dfList: dfs, axis: 0 }) as dfd.DataFrame;

            // Add the validated results column
            concatenatedDf.addColumn("cd_qualif_acq_res_ana", concatenatedDf['quality_auto'], { inplace: true });

            // Set the param
            const paramValue = concatenatedDf.loc({ rows: [0], columns: ['cd_param_ana'] }).values as string[][];
            param = paramValue[0][0];

            // Compute the csv string formatted dataframe
            const subCSVString = dfd.toCSV(concatenatedDf, { sep: ";" });
            tempCSVString = subCSVString ? subCSVString : "";
        };

        // Add the formatted string
        if (key.includes('-')) {
            csvString[key] = tempCSVString;
        } else {
            csvString[`${key}-${param}`] = tempCSVString;
        }
    };
}