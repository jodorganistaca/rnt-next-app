/**
 * Represents a producer of data with its name and code.
 *
 * @interface Producer
 * @property {string} nom_int - The name identifying the producer.
 * @property {string} cd_int - The code identifying the producer.
 */
export interface Producer {
    nom_int: string;
    cd_int: string;
}