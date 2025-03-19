// Imports
import React from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';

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
}) => {
    const series: any[] = [];

    // Create series for the full timeline (all data)
    series.push({
        name: 'Tout',
        data: df_daily_mean.map((row) => ({
            x: new Date(row.day_UTC).getTime(),  // Convert UTC to timestamp
            y: row.mean_val,  // Use `mean_val` for the y-axis
        })),
        type: 'line',
        color: '#666666',  // Grey color for the full timeline
        lineWidth: 1,  // Default line width for this series
        showInLegend: false,  // Hide from the legend
    });

    // Create series for the outliers, repetitions, etc.
    series.push({
        name: 'Hors bornes',
        data: df_daily_mean
            .filter((row) => row.outlier !== 0)
            .map((row) => ({
                x: new Date(row.day_UTC).getTime(),
                y: row.mean_val, // Use the `mean_val` for y-axis
            })),
        type: 'line',
        color: outlier_colour,
    });

    series.push({
        name: 'Negative',
        data: df_daily_mean
            .filter((row) => row.negative !== 0)
            .map((row) => ({
                x: new Date(row.day_UTC).getTime(),
                y: row.mean_val,
            })),
        type: 'line',
        color: negative_colour,
    });

    series.push({
        name: 'Répétition',
        data: df_daily_mean
            .filter((row) => row.repetition !== 0)
            .map((row) => ({
                x: new Date(row.day_UTC).getTime(),
                y: row.mean_val,
            })),
        type: 'line',
        color: repetition_colour,
    });

    series.push({
        name: 'Variation brutale',
        data: df_daily_mean
            .filter((row) => row.roc !== 0)
            .map((row) => ({
                x: new Date(row.day_UTC).getTime(),
                y: row.mean_val,
            })),
        type: 'line',
        color: roc_colour,
    });

    // Calculate depths for y-axis based on unique depths
    const all_depths = [0, ...df_daily_mean.map((row) => row.depth_m), ...df_daily_mean.map((row) => row.site_max_depth)];
    console.log(all_depths);
    const options: Highcharts.Options = {
        title: { text: 'Interactive Error Timeline' },
        xAxis: {
            type: 'datetime',
            labels: { format: '{value:%d/%m/%Y}' },
        },
        yAxis: {
            title: { text: 'Profondeur (m)' },
            reversed: true,  // Inverts the depth axis
            lineColor: 'black',  // Changed from 'linecolor' to 'lineColor' to match the API
            tickWidth: 2,
            tickColor: "black",  // Changed from 'tickcolor' to 'tickColor' to match the API
            tickPosition: "outside",  // Changed 'tick' to 'tickPosition' for correct usage
        },
        tooltip: {
            shared: true,
            headerFormat: '<b>{point.x:%d/%m/%Y}</b>',
            pointFormat: '<br>Profondeur : {point.y} m<br>Valeur : {point.y}',
        },
        series: series,
    };

    return <HighchartsReact highcharts={Highcharts} options={options} />;
};

export default HighchartsTimeline;
