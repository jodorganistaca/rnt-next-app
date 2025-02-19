'use client'

// Imports
import { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
const PlotComponent = dynamic(() => import('@/app/ui/validation/plotComponent'), { ssr: false });

/**
 * ValidationPage component is responsible for rendering the validation page,
 * which includes a table for displaying anomalies and a PlotComponent for visualizing data.
 * It dynamically loads the PlotComponent client-side to improve performance and ensure interactivity.
 * 
 * The component also handles the resizing of the plot by listening for window resize events
 * and adjusting the plot's width and height accordingly.
 * 
 * @returns JSX.Element - The rendered ValidationPage containing anomaly data and interactive plot.
 */
export default function ValidationPage() {

    // Dynamic state variables for the plot
    const [plotDimensions, setPlotDimensions] = useState({ width: 0, height: 0 });
    const plotContainerRef = useRef<HTMLDivElement | null>(null);

    // Update the plot dimensions on window size
    useEffect(() => {

        // Set plot dimensions on container width and height
        const handleResize = () => {
            if (plotContainerRef.current) {
                setPlotDimensions({
                    width: plotContainerRef.current.offsetWidth,
                    height: plotContainerRef.current.offsetHeight,
                });
            }
        };
    
        // Initial resize on mount
        handleResize();
    
        // Add event listener for window resizing
        window.addEventListener('resize', handleResize);
    
        // Cleanup event listener on unmount
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    // Set the graph data
    const data = {
        x: [1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18],
        y: [32, 37, 40.5, 43, 49, 54, 59, 63.5, 69.5, 73, 74]
    };

    return (
        <div className="flex space-x-8">
        
            {/* Anomalies */}
            <div className="w-1/2">
                <h2 className="text-xl font-bold mb-4 text-center">Anomalies</h2>

                {/* Selection of the anomalies */}
                <div className="overflow-x-auto">
                    <table className="min-w-full table-auto border-collapse">

                    {/* Header of the table */}
                    <thead>
                        <tr>
                        <th className="border-b p-4 text-left">Date de début</th>
                        <th className="border-b p-4 text-left">Date de fin</th>
                        <th className="border-b p-4 text-left">Profondeur</th>
                        <th className="border-b p-4 text-left">Anomalie</th>
                        <th className="border-b p-4 text-left">Qualité</th>
                        <th className="border-b p-4 text-left">Commentaire</th>
                        <th className="border-b p-4 text-left">Voir</th>
                        </tr>
                    </thead>

                    {/* Content of the table */}
                    <tbody></tbody>
                    </table>
                </div>
            </div>
    
            {/* Visualization of the anomalies */}
            <div className="w-1/2">
                <h2 className="text-xl font-bold mb-4 text-center">Visualisation</h2>
                <div
                    ref={plotContainerRef} 
                    className="flex justify-center h-[calc(60vh)] w-full"
                >
                    <PlotComponent data={data} width={plotDimensions.width} height={plotDimensions.height} />
                </div>
            </div>
        </div>
    );
}