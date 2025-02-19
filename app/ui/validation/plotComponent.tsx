'use client'

// Imports
import React from 'react';
import dynamic from 'next/dynamic';
const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });
import { PlotComponentProps } from '@/types/global';

/**
 * PlotComponent is a React component that renders a Plotly chart with the provided data.
 * It dynamically imports the Plotly library to improve performance by avoiding server-side rendering.
 * The chart is a scatter plot where the x and y values are provided through the `data` prop.
 * 
 * @param {PlotComponentProps} props - The properties required for rendering the plot.
 * @param {Object} props.data - The data to be visualized in the plot.
 * @param {number[]} props.data.x - The x-axis values of the plot.
 * @param {number[]} props.data.y - The y-axis values of the plot.
 * @param {number} props.width - The width of the plot in pixels.
 * @param {number} props.height - The height of the plot in pixels.
 * 
 * @returns JSX.Element - The Plotly chart component rendered inside the PlotComponent.
 */
const PlotComponent: React.FC<PlotComponentProps> = ({ data, width, height }: PlotComponentProps) => {
    
    return (
        <Plot
            data={[
                {
                    x: data.x,
                    y: data.y,
                    mode: "markers",
                    type: "scatter",
                }
            ]}
            layout={{
                title: {
                    text: "Données brutes de température pour `station`",
                    font: {
                        size: 18
                    }
                },
                xaxis: {
                    title: {
                        text: "Date et heure (UTC)",
                        standoff: 50,
                        font: {
                            size: 16
                        }
                    },
                    gridcolor: "#e0e0e0",
                    tickfont: {
                        size: 15
                    }
                },
                yaxis: {
                    title: {
                        text: "Température (°C)",
                        standoff: 50,
                        font: {
                            size: 16
                        }
                    },
                    gridcolor: "#e0e0e0",
                    tickfont: {
                        size: 15
                    }
                },
                margin: { l: 60, r: 60, t: 60, b: 60 },
                width: width,
                height: height,
                autosize: true
            }}
        />
    );
};

export default PlotComponent;