export default function QualificationPage() {
    return (
        <div className="flex flex-col space-y-6 p-6">

            {/* Header avec la barre de progression */}
            <header className="bg-gray-200 p-6 rounded-xl h-40">
                <h2 className="text-lg text-gray-600 font-semibold text-center">Qualification automatique des données de température</h2>
                <div className="mt-4">
                    <div className="w-full bg-white rounded-full h-10">
                        <div
                            className="text-lg bg-gray-500 h-10 rounded-full text-center text-white font-bold flex items-center justify-center"
                            style={{ width: `50%` }}
                        >
                            50%
                        </div>
                    </div>
                    <div className="text-center text-gray-600 pt-2">
                        1/1 fichier contrôlé
                    </div>
                </div>
            </header>

            {/* Body avec le graphique */}
            <main>
                <h2 className="text-xl font-semibold text-center mb-6">Graphique des températures</h2>
            </main>
        </div>
    );
}