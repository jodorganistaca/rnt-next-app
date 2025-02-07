/**
 * @file CampagnePage.tsx
 * @description This page displays a structured form for entering campaign-related data.
 * It consists of two columns: 
 *  - The first column contains measurement-related inputs.
 *  - The second column contains producer-related inputs.
 * 
 * Features:
 * - Inputs for start/end period and time.
 * - Selection fields for measurement parameters and data accessibility.
 * - Responsive design for better usability.
 * - Uses Tailwind CSS for styling.
 * 
 * @returns {JSX.Element} The campaign form page.
 */
export default function Page() {
  return (
    <div className="flex items-center justify-center">
      <div className="flex w-full">

        {/* First Column - Measurement Info */}
        <div className="flex-1 flex flex-col items-center border-r border-gray-300 p-6">
          <h2 className="text-2xl font-semibold text-center pb-8">Information de mesures</h2>

          <form className="w-full space-y-4">

            {/* Period of Start & End */}
            <div className="flex space-x-4">
              <div className="w-1/2">
                <label className="block text-gray-700 font-medium">Période de début</label>
                <input type="date" className="w-full p-2 border rounded-md" />
              </div>
              <div className="w-1/2">
                <label className="block text-gray-700 font-medium">Période de fin</label>
                <input type="date" className="w-full p-2 border rounded-md" />
              </div>
            </div>

            {/* Start Hour & End Hour */}
            <div className="flex space-x-4">
              <div className="w-1/2">
                <label className="block text-gray-700 font-medium">Heure de début (UTC)</label>
                <input type="time" className="w-full p-2 border rounded-md" />
              </div>
              <div className="w-1/2">
                <label className="block text-gray-700 font-medium">Heure de fin (UTC)</label>
                <input type="time" className="w-full p-2 border rounded-md" />
              </div>
            </div>

            {/* Measure Parameter */}
            <div>
              <label className="block text-gray-700 font-medium">Paramètre de mesure</label>
              <input type="text" className="w-full p-2 border rounded-md" placeholder="Ex: Température, Humidité" />
            </div>

            {/* Dispositif Used */}
            <div>
              <label className="block text-gray-700 font-medium">Dispositif utilisé</label>
              <select className="w-full p-2 border rounded-md">
                <option value="yes">Oui</option>
                <option value="no">Non</option>
              </select>
            </div>

          </form>
        </div>

        {/* Second Column */}
        <div className="flex-1 flex flex-col p-6">
          <h2 className="text-2xl font-semibold text-center pb-8">Informations du producteur</h2>

          <form className="w-full space-y-4">

            {/* Responsable */}
            <div>
              <label className="block text-gray-700 font-medium">Responsable de l'intervention</label>
              <select className="w-full p-2 border rounded-md">
                <option value="test1">Example1</option>
                <option value="test2">Example2</option>
              </select>
            </div>

            {/* Producteur */}
            <div>
              <label className="block text-gray-700 font-medium">Producteur des données</label>
              <select className="w-full p-2 border rounded-md">
                <option value="test1">Example1</option>
                <option value="test2">Example2</option>
              </select>
            </div>

            {/* Data Accessibility */}
            <div>
              <label className="block text-gray-700 font-medium">Les données peuvent-elles être rendues accessibles ?</label>
              <select className="w-full p-2 border rounded-md">
                <option value="yes">Oui</option>
                <option value="no">Non</option>
              </select>
            </div>

            {/* Comment (optional) */}
            <div>
              <label className="block text-gray-700 font-medium">Commentaire (optionnel)</label>
              <textarea
                className="w-full p-2 border rounded-md h-24 resize-none"
                placeholder="Ajoutez un commentaire ici..."
              ></textarea>
            </div>

          </form>
        </div>


      </div>
    </div>
  );
}