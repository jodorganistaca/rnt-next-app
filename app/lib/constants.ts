/**
 * Maps parameter codes to their corresponding short string labels.
 * 
 * This dictionary is used to name output files or reference parameter types 
 * in a more human-readable format. For example, `"1301"` corresponds to `"temp"` 
 * for temperature, and `"7520"` corresponds to `"pres"` for pressure.
 * 
 * This mapping is especially useful when generating filenames or displaying 
 * simplified parameter labels in the UI.
 * 
 * @constant
 * @type {{ [key: string]: string }}
 * 
 */
export const parameterDict: { [key: string]: string } = {
    '1301': 'temp',
    '7520': 'pres',
    '1311': 'ox',
    '1312': 'sat_ox',
    '9079': 'lum',
    '0000': 'cond'
};