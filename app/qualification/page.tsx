'use client'

// Imports
import { useState, useEffect } from "react";

export default function QualificationPage() {

    // État pour gérer la progression de la requête
    const [progress, setProgress] = useState(0);
    
    const qualify = async () => {
        const files = [
            "public/formatted_BIM13_00050.txt",
            "public/formatted_BIM13_00150.txt"
        ];
        console.log(files);
        
        // Parcourir les fichiers et envoyer les requêtes
        for (let i = 0; i < files.length; i++) {
            const file = await createFileFromUrl(files[i]);
            const formdata = new FormData();
            formdata.append("file", file);
            
            const requestOptions = {
                method: "POST",
                body: formdata
            };

            try {
                // Envoi de la requête
                const response = await fetch("http://127.0.0.1:47768/3/qualify_temperature_data", requestOptions);
                const result = await response.json();
                console.log(result);
                
                // Calcul de la progression et mise à jour
                const newProgress = Math.floor(((i + 1) / files.length) * 100);
                setProgress(newProgress);
            } catch (error) {
                console.error("Erreur lors de la requête pour le fichier", file, error);
            }
        }
    };

    async function createFileFromUrl(url: string): Promise<File> {
        // Récupérer le fichier via l'URL
        const response = await fetch(url);
        const blob = await response.blob();  // Créer un Blob à partir de la réponse
      
        // Créer un fichier à partir du Blob
        const file = new File([blob], "downloadedFile.txt", { type: blob.type });
      
        console.log(file);  // Afficher l'objet File
        return file;
    }

    useEffect(() => {
        qualify();
    }, []);

    return (
        <div className="flex flex-col space-y-6 p-6">

            {/* Header avec la barre de progression */}
            <header className="bg-gray-200 p-6 rounded-xl h-40">
                <h2 className="text-lg text-gray-600 font-semibold text-center">Qualification automatique des données de température</h2>
                <div className="mt-4">
                    <div className="w-full bg-white rounded-full h-10">
                        <div
                            className="text-lg bg-gray-500 h-10 rounded-full text-center text-white font-bold flex items-center justify-center"
                            style={{ width: `${progress}%` }}
                        >
                            {progress}%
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