// Imports
import React, { useState } from "react";
import { AddSensorModalProps } from "@/types/import";
import dynamic from 'next/dynamic';
const Select = dynamic(() => import('react-select'), { ssr: false });
import { sendEmail } from "@/app/lib/mail";
import { customSelectStyles } from "../customStyles";
import { SelectOption } from "@/types/globals";

/**
 * `AddSensorModal` is a React functional component that provides a modal interface for adding a new sensor. 
 * The form inside the modal allows users to input details such as the sensor manufacturer, model, unit, 
 * method and precision with additional comments. 
 * When the form is completed, an email is sent with the provided details.
 * 
 * @component AddSensorModal
 * 
 * @param {object} props - The props passed to the modal component.
 * @returns JSX.Element - The rendered modal component for adding a new sensor.
 */
export const AddSensorModal: React.FC<AddSensorModalProps> = ({ setIsModalSensorOpen, setSensorModelOptions, setSelectedSensorModel, units, methods, isLoading }) => {

  // State hooks for storing the input values
  const [showError, setShowError] = useState<boolean>(false);
  const [sensorManufacturer, setSensorManufacturer] = useState<string>("");
  const [sensorModel, setSensorModel] = useState<string>("");
  const [sensorUnit, setSensorUnit] = useState<SelectOption | null>(null);
  const [materialComments, setMaterialComments] = useState<string | null>(null);
  const [sensorMethod, setSensorMethod] = useState<SelectOption | null>(null);
  const [sensorPrecision, setSensorPrecision] = useState<string>("");
  const [materialPrecisionComments, setMaterialPrecisionComments] = useState<string | null>(null);

  /**
   * Email template function to create the content of the email to be sent when the form is submitted.
   * 
   * @param {string} [sensorManufacturer] - The manufacturer of the sensor
   * @param {string} [sensorModel] - The model of the sensor
   * @param {string} [sensorUnit] - The unit of the sensor
   * @param {string} [materialComments] - The comments on the material
   * @param {string} [sensorMethod] - The method of the sensor
   * @param {string} [sensorPrecision] - The precision of the sensor
   * @param {string} [materialPrecisionComments] - The comments on the material precision
   * 
   * @returns {string} The formatted email content
   */
  const emailTemplate = (
    sensorManufacturer: string,
    sensorModel: string,
    sensorUnit: string,
    materialComments: string | null,
    sensorMethod: string,
    sensorPrecision: string,
    materialPrecisionComments: string | null,
  ): string => {
    return `
            Bonjour,

            <p>
                Je souhaiterais ajouter un capteur à la base de données afin de pouvoir déposer mes données.<br>
                Voici les informations associées : 
            </p>

            <ul>
                <li><b>Nom du fabriquant du matériel</b> : ${sensorManufacturer}</li>
                <li><b>Modèle du matériel d’analyse</b> : ${sensorModel}</li>
                <li><b>Code Sandre de l’unité de mesure</b> : ${sensorUnit}</li>
                <li><b>Commentaire sur le matériel d’analyse</b> : ${materialComments ?? 'Non renseigné'}</li>
                <li><b>Code Sandre de la méthode de la mesure</b> : ${sensorMethod}</li>
                <li><b>Précision du matériel d’analyse</b> : ${sensorPrecision}</li>
                <li><b>Commentaire sur la précision du matériel d’analyse</b> : ${materialPrecisionComments ?? 'Non renseigné'}</li>
            </ul>

            <p>N'hésitez pas à me contacter si vous avez besoin de plus d'informations.</p>

            <p>Cordialement.
        `;
  };

  /**
   * Handles the form submission for adding a new sensor.
   * 
   * - Validates that all required fields are filled.
   * - If validation passes:
   *    - Adds an "En cours de validation" option to the sensor model dropdown if not already present.
   *    - Sets that option as the currently selected sensor model.
   *    - Sends a formatted email with the submitted sensor details to a predefined recipient.
   *    - Closes the modal.
   * - If validation fails:
   *    - Displays an error message prompting the user to complete all required fields.
   * 
   * @function
   * @returns {void}
   */
  const handleSubmit = () => {
    if (sensorManufacturer && sensorModel && sensorUnit && sensorMethod && sensorPrecision) {
      setShowError(false);

      // Add 'En cours de validation' option and set as selected
      const pendingOption: SelectOption = {
        value: "En cours de validation",
        label: "En cours de validation",
      };

      setSensorModelOptions((prev) => {
        const exists = prev.find((opt) => opt.value === pendingOption.value);
        return exists ? prev : [...prev, pendingOption];
      });

      setSelectedSensorModel(pendingOption);
      setIsModalSensorOpen(false);

      // Send the email
      const userMail = sessionStorage.getItem("user_mail");
      if (userMail) {
        sendEmail({
          email: userMail,
          sendTo: "thermie-pe-aix@inrae.fr",
          subject: "Demande d'ajout d'un capteur en base",
          text: emailTemplate(
            sensorManufacturer,
            sensorModel,
            sensorUnit.value,
            materialComments,
            sensorMethod.value,
            sensorPrecision,
            materialPrecisionComments
          ),
        });
      }
    } else {
      setShowError(true);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6">

        {/* Code of the measure unit */}
        <div className='mb-6'>
          <label htmlFor="sensor_unit" className="block font-medium text-gray-700">
            Code Sandre de l’unité de mesure <span className="text-red-500">*</span>
          </label>
          <Select
            id="sensor_unit"
            className="mt-1 block w-full"
            placeholder="Sélectionner une unité de mesure..."
            styles={sensorUnit ? customSelectStyles : {
              ...customSelectStyles,
              control: (provided) => ({
                ...provided,
                borderColor: 'red',
                borderWidth: 2
              }),
            }}
            isClearable
            isSearchable
            value={sensorUnit ? sensorUnit : null}
            isLoading={isLoading}
            onChange={(newValue: unknown) => {
              const selected = newValue as SelectOption;
              setSensorUnit(selected);
            }}
            options={units.length !== 0 ?
              units.map(unit => ({
                value: unit.cd_urf,
                label: `${unit.lb_urf} (${unit.sym_urf})`
              })) : [{ value: "none", label: "Aucune unité disponible", isDisabled: true }]
            }
          />
        </div>
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b pb-3">
          <h3 className="text-xl font-semibold">Ajouter un nouveau capteur</h3>
          <button
            onClick={() => {
              setShowError(false);
              setIsModalSensorOpen(false)
            }}
            className="text-gray-400 text-xl hover:text-gray-600"
          >
            ✖
          </button>
        </div>

        {/* Modal Body */}
        <div className="mt-4">

          {/* Code of the measure method */}
          <div className='mb-6'>
            <label htmlFor="measure_method" className="block font-medium text-gray-700">
              Code Sandre de la méthode de la mesure <span className="text-red-500">*</span>
            </label>
            <Select
              id="measure_method"
              className="mt-1 block w-full"
              placeholder="Sélectionner une méthode de mesure..."
              styles={sensorMethod ? customSelectStyles : {
                ...customSelectStyles,
                control: (provided) => ({
                  ...provided,
                  borderColor: 'red',
                  borderWidth: 2
                }),
              }}
              isClearable
              isSearchable
              value={sensorMethod ? sensorMethod : null}
              isLoading={isLoading}
              onChange={(newValue: unknown) => {
                const selected = newValue as SelectOption;
                setSensorMethod(selected);
              }}
              options={methods.length !== 0 ?
                methods.map(method => ({
                  value: method.cd_met,
                  label: method.nom_met
                })) : [{ value: "none", label: "Aucune méthode disponible", isDisabled: true }]
              }
            />
          </div>
          {/* Error message if a field is missing */}
          {showError && <div className="mb-6">
            <span className="text-red-500">Veuillez remplir tous les champs obligatoires (*)</span>
          </div>}

          {/* Manufacturer of the sensor */}
          <div className='mb-6'>
            <label htmlFor="sensor_manufacturer" className="block font-medium text-gray-700">
              Nom du fabriquant du matériel <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="sensor_manufacturer"
              value={sensorManufacturer}
              placeholder='ex: ONSET'
              className={`mt-1 block w-full p-2 border-2 rounded-md ${sensorManufacturer ? `border-gray-300` : `border-red-500`}`}
              onChange={(e) => setSensorManufacturer(e.target.value)}
            />
          </div>

          {/* Model of the sensor */}
          <div className='mb-6'>
            <label htmlFor="sensor_model" className="block font-medium text-gray-700">
              Modèle du matériel d’analyse <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="sensor_model"
              value={sensorModel}
              placeholder='ex : Hobo Water Temp Pro V2'
              className={`mt-1 block w-full p-2 border-2 rounded-md ${sensorModel ? `border-gray-300` : `border-red-500`}`}
              onChange={(e) => setSensorModel(e.target.value)}
            />
          </div>

          {/* Code of the measure unit */}
          <div className='mb-6'>
            <label htmlFor="sensor_unit" className="block font-medium text-gray-700">
              Code Sandre de l’unité de mesure <span className="text-red-500">*</span>
            </label>
            <Select
              id="sensor_unit"
              className="mt-1 block w-full"
              placeholder="Sélectionner une unité de mesure..."
              styles={sensorUnit ? customSelectStyles : {
                ...customSelectStyles,
                control: (provided) => ({
                  ...provided,
                  borderColor: 'red',
                  borderWidth: 2
                }),
              }}
              isClearable
              isSearchable
              value={sensorUnit ? sensorUnit : null}
              isLoading={isLoading}
              onChange={(newValue: unknown) => {
                const selected = newValue as SelectOption; // Cast to MultiValue<SelectOption>
                setSensorUnit(selected);
              }}
              options={units.length !== 0 ?
                units.map(unit => ({
                  value: unit.cd_urf,
                  label: `${unit.lb_urf} (${unit.sym_urf})`
                })) : [{ value: "none", label: "Aucune unité disponible", isDisabled: true }]
              }
            />
          </div>

          {/* Comments on the analysis material */}
          <div className='mb-6'>
            <label htmlFor="material_comments" className="block font-medium text-gray-700">
              Commentaire sur le matériel d’analyse (optionnel)
            </label>
            <input
              type="text"
              id="material_comments"
              value={materialComments ?? ""}
              className={"mt-1 block w-full p-2 border-2 rounded-md"}
              onChange={(e) => setMaterialComments(e.target.value)}
            />
          </div>

          {/* Code of the measure method */}
          <div className='mb-6'>
            <label htmlFor="measure_method" className="block font-medium text-gray-700">
              Code Sandre de la méthode de la mesure <span className="text-red-500">*</span>
            </label>
            <Select
              id="measure_method"
              className="mt-1 block w-full"
              placeholder="Sélectionner une méthode de mesure..."
              styles={sensorMethod ? customSelectStyles : {
                ...customSelectStyles,
                control: (provided) => ({
                  ...provided,
                  borderColor: 'red',
                  borderWidth: 2
                }),
              }}
              isClearable
              isSearchable
              value={sensorMethod ? sensorMethod : null}
              isLoading={isLoading}
              onChange={(newValue: unknown) => {
                const selected = newValue as SelectOption; // Cast to MultiValue<SelectOption>
                setSensorMethod(selected);
              }}
              options={methods.length !== 0 ?
                methods.map(method => ({
                  value: method.cd_met,
                  label: method.nom_met
                })) : [{ value: "none", label: "Aucune méthode disponible", isDisabled: true }]
              }
            />
          </div>

          {/* Precision of the analysis material */}
          <div className='mb-6'>
            <label htmlFor="material_precision" className="block font-medium text-gray-700">
              Précision du matériel d’analyse <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="material_precision"
              value={sensorPrecision}
              className={`mt-1 block w-full p-2 border-2 rounded-md ${sensorPrecision ? `border-gray-300` : `border-red-500`}`}
              onChange={(e) => setSensorPrecision(e.target.value)}
            />
          </div>

          {/* Comments on the precision of the analysis material */}
          <div className='mb-6'>
            <label htmlFor="material_precision_comments" className="block font-medium text-gray-700">
              Commentaire sur la précision du matériel d’analyse (optionnel)
            </label>
            <input
              type="text"
              id="material_precision_comments"
              value={materialPrecisionComments ?? ""}
              className={"mt-1 block w-full p-2 border-2 rounded-md"}
              onChange={(e) => setMaterialPrecisionComments(e.target.value)}
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-center items-center border-t pt-5">
          <button
            onClick={handleSubmit}
            className="bg-gray-300 text-black text-xl hover:text-white py-3 px-5 rounded-md font-semibold"
          >
            Valider
          </button>
        </div>
      </div>
    </div>);
}
