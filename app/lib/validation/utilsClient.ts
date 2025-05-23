'use client'

// Imports
import { QualificationFileGroup } from '@/types/validation';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';

/**
 * Updates the specified field (quality or comment) of a group in the file structure.
 * If the field is "quality_auto", it also updates the `group_key` for the group accordingly.
 *
 * @param value - The new value to apply to the selected field.
 * @param selectedField - The field to update ("quality_auto" or other group-related key).
 * @param fileIndex - The index of the file in the file array.
 * @param key - The key identifying the specific group in the file.
 * @param setFiles - The state setter function for updating the files array.
 */
export const handleGroupChange = (
    value: string,
    selectedField: keyof QualificationFileGroup,
    fileIndex: number,
    key: number,
    setFiles: React.Dispatch<React.SetStateAction<{ [key: number]: QualificationFileGroup }[]>>
) => {

    // Update the quality 
    setFiles(prevFiles => {

        // Retrieve the current group
        const updatedFiles = [...prevFiles];
        const currentFile = { ...updatedFiles[fileIndex] };
        const currentGroup = { ...currentFile[key] };

        // Get the size of the group
        const groupSize = currentGroup.DateTime_UTC.length;

        // Update the quality key of the group
        if (selectedField === "quality_auto") {
            const keyToModify = currentGroup.group_key[0].slice(0, -1) + value;
            currentGroup.group_key = Array(groupSize).fill(keyToModify);
        }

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
 * @param {Array<{ [key: number]: QualificationFileGroup }>} files - 
 *        An array of file objects, each containing one or more qualification data groups,
 *        typically organized by measurement depth and including metadata such as timestamps,
 *        analytical results, quality codes, and classification groups.
 *
 * @returns {Promise<{ [key: string]: [number, number][] }>} A dictionary where:
 *  - Keys are strings representing data series labels (e.g., "10 m", "10 m - Incorrecte - N", "10 m - inter").
 *  - Values are arrays of [timestamp, value] pairs. If a value does not meet the condition for that category,
 *    it is recorded as `NaN`.
 *
 * ### Processing Logic:
 * For each group of measurements (per depth), the function extracts:
 * - Valid data (where `quality_auto` is "1").
 * - Incorrect data based on various `group_key` values (e.g., "10002", "01002", etc.).
 * - Uncertain data based on other `group_key` values (e.g., "10003", "00013", etc.).
 * - "Inter" points representing only the first and last timestamps between anomalies.
 *
 * Each quality classification is stored under a specific label format:
 * - "Incorrecte - H/N/R/V" for incorrect types (Outlier, Negative, Repetitive, Variation).
 * - "Incertaine - H/N/R/V" for uncertain types.
 * - "inter" for edge data (start/end points of a series).
 */
export const formatGraphData = async (
    files: { [key: number]: QualificationFileGroup }[]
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
    files.forEach((file) => (

        // Construct the dictionary with depth as key and pairs of (date, temperature) as values
        Object.entries(file).forEach(([_, value]) => {

            // Initialize the parameters
            const depth = `${value.depth_m[0]} m`;
            const values = value.res_ana;
            const groupKey = value.group_key[0];
            const isValid = value.quality_auto[0] === "1";

            // Format the date as numbers (timestamps)
            const dates = value.DateTime_raw.map((d) => new Date(d).getTime());

            // Add valid data to the dictionary
            pushData(depth, (i) => isValid, dates, values);

            // Add incorrect data to the dictionary
            pushData(`${depth} - Incorrecte - H`, () => groupKey === "10002", dates, values);
            pushData(`${depth} - Incorrecte - N`, () => groupKey === "01002", dates, values);
            pushData(`${depth} - Incorrecte - R`, () => groupKey === "00102", dates, values);
            pushData(`${depth} - Incorrecte - V`, () => groupKey === "00012", dates, values);

            // Add doubtful data to the dictionary
            pushData(`${depth} - Incertaine - H`, () => groupKey === "10003", dates, values);
            pushData(`${depth} - Incertaine - N`, () => groupKey === "01003" || groupKey === "000-13", dates, values);
            pushData(`${depth} - Incertaine - R`, () => groupKey === "00103", dates, values);
            pushData(`${depth} - Incertaine - V`, () => groupKey === "00013" || groupKey === "000-13", dates, values);

            // Add joined segments to the data
            pushData(`${depth} - inter`, (i) => i === 0 || i === dates.length - 1, dates, values);

        })
    ))

    return graphData
}

/**
 * Handles the selection event on the Highcharts graph. It filters the data anomalies 
 * that are within the selected area (defined by the x and y axis ranges) and updates 
 * the state with the selected anomalies.
 *
 * @param {Highcharts.SelectEventObject} event - The event object from Highcharts when a selection is made.
 * The event contains the axis ranges (min and max) for both x and y axes, which are used to filter the data.
 * @param {React.Dispatch<React.SetStateAction<any[]>>} setSelectedPoints - The state setter function for updating the selected anomalies array.
 * @returns {void} - This function does not return anything. It updates the state with the selected anomalies.
 */
export function selectData(
    event: Highcharts.SelectEventObject,
    files: { [key: number]: QualificationFileGroup }[],
    setSelectedPoints: React.Dispatch<React.SetStateAction<any[]>>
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
    files.map((file, fileIndex) => {
        Object.entries(file).map(([key, value]) => {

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
                selectedAnomalies.push([fileIndex, Number(key)]);
            }
        })
    })

    // Update the state with the selected points
    setSelectedPoints(selectedAnomalies);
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
    let seenLegend = new Set<string>();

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
            let serie: Highcharts.SeriesLineOptions | Highcharts.SeriesScatterOptions = {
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
                seenLegend.has(name.slice(-14))
                    ? serie.showInLegend = false
                    : seenLegend.add(name.slice(-14));
            }

            // Add the color of the curve
            serie.color = selectGraphColor(name, counter, fileNumber);

            return serie;
        })

    return series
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
 * @param {React.Dispatch<React.SetStateAction<any[]>>} setSelectedPoints - Setter to update selected points state.
 * @param {React.Dispatch<React.SetStateAction<string>>} setSelectedMode - Setter to update the current interaction mode.
 * 
 * @returns {Highcharts.Options} Highcharts chart configuration object.
 */
export const getChartOptions = (
    data: { [key: string]: [number, number][] },
    files: { [key: number]: QualificationFileGroup }[],
    fileNumber: number,
    selectedMode: string,
    setSelectedPoints: React.Dispatch<React.SetStateAction<any[]>>,
    setSelectedMode: React.Dispatch<React.SetStateAction<string>>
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
                    if (selectedMode === 'select') {
                        selectData(event, files, setSelectedPoints);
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

    // Change the icon and the status of the zoom
    setZoomIn(prevZoom => ({
        ...prevZoom,
        [`${fileIndex}-${key}`]: !zoomStatus,
    }));

    // Change the color or the row by updating the anomaly status
    setAnomalyChecked(prevAnomaly => ({
        ...prevAnomaly,
        [`${fileIndex}-${key}`]: true,
    }));
}