'use client'

// Imports
import React, { useState } from 'react';
import Highcharts from 'highcharts/highstock';
import HighchartsReact from 'highcharts-react-official';
import { PlotComponentProps } from '@/types/global';

/**
 * PlotComponent is a React component that renders a Highcharts chart with the provided data.
 * It dynamically imports the Highcharts library to improve performance by avoiding server-side rendering.
 * The chart is a scatter plot where the x and y values are provided through the `data` prop.
 * 
 * @param {PlotComponentProps} props - The properties required for rendering the plot.
 * @param {Object} props.data - The data to be visualized in the plot.
 * @param {number[]} props.data.x - The x-axis values of the plot.
 * @param {number[]} props.data.y - The y-axis values of the plot.
 * @param {number} props.width - The width of the plot in pixels.
 * @param {number} props.height - The height of the plot in pixels.
 * 
 * @returns JSX.Element - The Highcharts chart component rendered inside the PlotComponent.
 */
const PlotComponent: React.FC<PlotComponentProps> = ({ data, width, height }: PlotComponentProps) => {

    // Initialize the selected points
    const [selectedPoints, setSelectedPoints] = useState<any[]>([]);

    // Set the station name
    const station = sessionStorage.getItem("station"); 

    /**
     * Handles the selection event on the Highcharts graph. It filters the data points 
     * that are within the selected area (defined by the x and y axis ranges) and updates 
     * the state with the selected points.
     *
     * @param {Highcharts.SelectEventObject} event - The event object from Highcharts when a selection is made.
     * The event contains the axis ranges (min and max) for both x and y axes, which are used to filter the data.
     * 
     * @returns {void} - This function does not return anything. It updates the state with the selected points.
     */
    function selectData(event: Highcharts.SelectEventObject) : void {
        // Prevent the default behavior of zooming when a selection is made
        event.preventDefault();
    
        // Get the x and y axis minimum and maximum values from the selection area
        const xMin = event.xAxis[0].min;
        const xMax = event.xAxis[0].max;
        const yMin = event.yAxis[0].min;
        const yMax = event.yAxis[0].max;

        // Filter the data points that are within the selected x and y axis ranges
        const selectedPoints = data.filter(([x, y]) => {
            return x >= xMin && x <= xMax && y >= yMin && y <= yMax;
        });
    
        // Update the state with the selected points
        setSelectedPoints(selectedPoints);
    };

    // Create the graph options
    const options = {

        // Chart configuration
        chart: {
            type: 'scatter',
            width: width,
            height: height,
            panning: {
                enabled: false
            },
            zoomType: 'xy',
            events: {
                selection: selectData
            }
        },
        stockTools: {
            gui: {
                enabled: true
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
        series: [{
            data: data,
            name: 'Température',
            marker: {
                radius: 5,
            }
        }],

        // Plot settings
        title: {
            text: `Données brutes de température pour ${station ? JSON.parse(station).label : "Aucune station sélectionnée"}`,
            style: {
                fontSize: '18px',
            }
        },
        tooltip: {
            headerFormat: '<b>{series.name}</b><br>',
            formatter: function (this: Highcharts.Point): string {
                const formattedDate = Highcharts.dateFormat('%Y-%m-%d %H:%M:%S', this.x)
                return `<b>Date:</b> ${formattedDate}<br><b>Température:</b> ${this.y?.toFixed(2)}°C`;
            }
        },
        plotOptions: {
            scatter: {
                lineWidth: 1
            }
        },
        margin: [60, 60, 60, 60]
    };

    return (
        <HighchartsReact
            highcharts={Highcharts}
            constructorType={'stockChart'}
            options={options}
        />
    );
};

export default PlotComponent;