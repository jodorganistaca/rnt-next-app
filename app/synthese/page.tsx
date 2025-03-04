/**
 * SynthesePageComponent
 * 
 * This component renders a page with two main sections:
 * 1. A download section where the user can download a report.
 * 2. A graphs section displaying two panels side by side: 
 *    - "Carte des températures" (Heatmap) in the left panel.
 *    - "Température moyenne journalière par profondeur" (Daily average temperature by depth) in the right panel.
 * 
 * @returns JSX.Element - A React component rendering the page layout.
 */
export default function SynthesePage() {

    return (
        <div className="pt-6">

            {/* Download Section */}
            <div className="mb-8 text-center">
                <a 
                    //href="/path/to/your/report.pdf" 
                    download="rapport.pdf" 
                    className="bg-gray-200 text-black py-3 px-6 rounded-md text-lg font-semibold hover:bg-gray-300 hover:text-white"
                >
                    Télécharger le rapport
                </a>
            </div>
    
            {/* Graphs Section */}
            <div className="flex">

                {/* Heatmap */}
                <div className="w-1/2 items-center border-r border-gray-300 p-6">
                    <h2 className="text-xl font-semibold text-center pb-8">Carte des températures</h2>
                </div>

                {/* Temperature by depth */}
                <div className="w-1/2 p-6">
                    <h2 className="text-xl font-semibold text-center pb-8">Température moyenne journalière par profondeur</h2>
                </div>
            </div>
        </div>
      );
}