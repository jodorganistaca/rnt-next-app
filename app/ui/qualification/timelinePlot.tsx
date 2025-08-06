// Imports
import React from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import { linspace } from '@/app/lib/qualification/utilsClient';

/**
 * HighchartsTimeline renders an interactive timeline chart using Highcharts.
 * It displays multiple series representing different data points over time, including:
 * - The full timeline (all data).
 * - Outliers, negative values, repetitions, and rapid variations in the data.
 *
 * The component uses the provided daily mean data (`df_daily_mean`) to plot the timeline and customize the appearance
 * of each series using optional color properties (`outlier_colour`, `negative_colour`, `roc_colour`, `repetition_colour`).
 * It also computes depths for the y-axis based on the provided depth data.
 *
 * @param {HighchartsTimelineProps} props - The props for the HighchartsTimeline component.
 * @param {DailyMean[]} props.df_daily_mean - An array of `DailyMean` objects representing the daily mean data.
 * @param {string} [props.outlier_colour="#E7298A"] - Optional color for outliers.
 * @param {string} [props.negative_colour="#E6AB02"] - Optional color for negative values.
 * @param {string} [props.roc_colour="#1B9E77"] - Optional color for rapid variations (rate of change).
 * @param {string} [props.repetition_colour="#D95F02"] - Optional color for repetitions in the data.
 * 
 * @returns JSX.Element - A Highcharts chart rendered inside a `HighchartsReact` component.
 */
const HighchartsTimeline: React.FC<HighchartsTimelineProps> = ({
    df_daily_mean,
    outlier_colour = "#E7298A",
    negative_colour = "#E6AB02",
    roc_colour = "#1B9E77",
    repetition_colour = "#D95F02",
    height
}) => {
    // Initialize the series 
    const series: Highcharts.SeriesScatterOptions[] = [];

    // Base Timeline (all data)
    series.push({
        name: "Donnée propre",
        data: df_daily_mean.map((row) => ({
            x: new Date(row.day_UTC).getTime(),
            y: row.depth_m,
        })),
        type: "scatter",
        color: "#B3B3B3",
        marker: { enabled: true, radius: 3 },
        showInLegend: false,
    });

    // Define anomalies
    const anomalies = [
        { name: "Hors bornes", key: "outlier", color: outlier_colour },
        { name: "Négative", key: "negative", color: negative_colour },
        { name: "Répétition", key: "repetition", color: repetition_colour },
        { name: "Variation brutale", key: "roc", color: roc_colour },
    ];

    // Add each anomaly as a separate series
    anomalies.forEach(({ name, key, color }) => {
        series.push({
            name,
            data: df_daily_mean
                .filter((row) => row[key as keyof DailyMean] !== 0)
                .map((row) => ({
                    x: new Date(row.day_UTC).getTime(),
                    y: row.depth_m,
                })),
            type: "scatter",
            color,
            marker: { enabled: true, radius: 6 },
        });
    });

    // Calculate depths for y-axis based on unique depths
    const validDepths = df_daily_mean
        .map(row => row.site_max_depth)
        .filter(depth => typeof depth === 'number' && !isNaN(depth));

    // Set the min and max depth
    const maxDepth = validDepths.length > 0 ? Math.max(...validDepths) + 1 : 0;
    const minDepth = 0;

    // Set the first and last dates
    const allDates = df_daily_mean.map(d => {
        const date = new Date(d.day_UTC);
        return isNaN(date.getTime()) ? null : date.getTime();
    }).filter(date => date !== null);
    const firstDate = Math.min(...allDates as number[]);
    const lastDate = Math.max(...allDates as number[]);

    // Create the graph options for display
    const options = {

        // Chart configuration
        chart: {
            zooming: {
                type: 'xy',
            },
            height: height
        },

        // X axis settings
        xAxis: {
            type: 'datetime',
            labels: { format: '{value:%d/%m/%Y}' },
            zoomEnabled: true,
            tickPositions: linspace(firstDate, lastDate, 10).map((date) => new Date(date).getTime())
        },

        // Y axis settings
        yAxis: {
            title: { text: 'Profondeur (m)' },
            reversed: false,
            min: minDepth,
            max: maxDepth,
            tickPositions: linspace(maxDepth, minDepth, 5),
            lineColor: 'black',
            tickWidth: 2,
            tickColor: "black",
            tickPosition: "outside",
            gridLineWidth: 1,
            zoomEnabled: true,
        },

        // Data settings
        series: series,

        // Plot settings
        title: { 
            text: null
        },
        tooltip: {
            shared: true,
            pointFormat: '<b>Date : </b>{point.x:%d/%m/%Y}<br><b>Profondeur : </b>{point.y} m',
        }
    };

    return (
        <HighchartsReact
            highcharts={Highcharts}
            options={options}
        />
    );
};

export default HighchartsTimeline;
