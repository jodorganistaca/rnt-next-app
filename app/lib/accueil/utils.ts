/**
 * Validate whether a string is a properly formatted email address.
 *
 * @param {string} value - The email address to validate.
 * @returns {boolean} True if the input matches the email format, false otherwise.
 */
export function validateEmail(value: string) {
    const regex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
    return regex.test(value);
}