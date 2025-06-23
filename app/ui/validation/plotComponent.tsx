'use client'

// Imports
import React, { useEffect, useRef, useState } from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import { PlotComponentProps } from '@/types/validation';
import { getChartOptions } from '@/app/lib/validation/utilsClient';
import 'highcharts/modules/exporting';
import { CircularProgress } from '@mui/material';

/**
 * PlotComponent is a React functional component that renders a Highcharts chart 
 * based on provided data and configuration. It supports interactive features 
 * like zooming and point selection, and dynamically adjusts the zoom based on provided bounds.
 *
 * @component
 * 
 * @param {PlotComponentProps} props - The props object.
 * @param {{ [key: string]: [number, number][] }} props.data - The structured dataset to be visualized.
 * @param {Array<{ [key: number]: QualificationFileGroup }>} props.files - 
 *        An array of file objects, each containing one or more qualification data groups,
 *        typically organized by measurement depth and including metadata such as timestamps,
 *        analytical results, quality codes, and classification groups.
 * @param {number} props.fileNumber - The number of the selected file to display.
 * @param {number | undefined} props.minZoom - The minimum X-axis timestamp for zoom.
 * @param {number | undefined} props.maxZoom - The maximum X-axis timestamp for zoom.
 * 
 * @returns {JSX.Element} A rendered Highcharts plot within the component.
 */
const PlotComponent: React.FC<PlotComponentProps> = ({ data, files, fileNumber, minZoom, maxZoom, setSelectedAnomalies, setIsAnomalySelectModalOpen }: PlotComponentProps) => {

    // Initialize the selected points and mode
    const [selectedMode, setSelectedMode] = useState<string>('zoom');
    const [options, setOptions] = useState<Highcharts.Options | null>(null);

    // Initialize the chart reference
    const chartRef = useRef<HighchartsReact.RefObject>(null);

    // Create the graph options
    useEffect(() => {

        // Set the options
        setOptions(getChartOptions(
            data, 
            files, 
            fileNumber, 
            selectedMode, 
            setSelectedAnomalies, 
            setSelectedMode, 
            setIsAnomalySelectModalOpen
        ));

    }, [data, fileNumber, selectedMode, files, setIsAnomalySelectModalOpen, setSelectedAnomalies]);

    // Focus the zoom on an anomaly with larger boundaries (1 day before and after)
    useEffect(() => {

        // Retrieve the current chart
        const chart = chartRef.current?.chart;

        if (chart) {
            // Retrieve the current boundaries of the vertical axis
            const originalYMin = chart.yAxis[0].min;
            const originalYMax = chart.yAxis[0].max;

            // Modify the boundaries of the horizontal axis
            if (minZoom && maxZoom) {
                chart.xAxis[0].setExtremes(minZoom, maxZoom);
                chart.yAxis[0].setExtremes(originalYMin, originalYMax);
            } else {
                // Reset the zoom
                chart.xAxis[0].setExtremes();
            }
        }
    }, [minZoom, maxZoom]);

    return (!options ? 
        <div className="flex justify-center mt-6"><CircularProgress color="inherit" /></div> :
        <HighchartsReact
            highcharts={Highcharts}
            options={options}
            containerProps={{ style: { width: "100%" } }}
            ref={chartRef}
        />
    );
};

export default PlotComponent;