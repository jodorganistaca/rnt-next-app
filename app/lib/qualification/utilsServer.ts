/**
 * Computes daily statistical means and other metrics from the raw qualification data.
 * 
 * This function processes a given array of QualificationData, grouping the data by day_UTC
 * and calculating various statistics for each day. It specifically calculates the following metrics:
 * - The mean of the res_ana values (mean_val) for a specific parameter (e.g., temperature, oxygen, etc.).
 * - The maximum absolute values for the following metrics across all entries for that day:
 *      - outlier (flag for outliers in the data).
 *      - negative (indicates negative values).
 *      - repetition (repetition or repeated measurements).
 *      - roc (rate of change or sudden spikes).
 * - The depth at which the measurements were taken (depth_m).
 * - The site's maximum depth (site_max_depth).
 * 
 * The resulting data is returned as an array of objects, where each object represents the daily
 * statistics for a specific day_UTC.
 * 
 * **Steps:**
 * 1. Data is grouped by day_UTC (the date).
 * 2. For each group (day):
 *      - The sum of res_ana values is accumulated to later calculate the mean.
 *      - Maximum values for outlier, negative, repetition, and roc are tracked.
 *      - The depth_m and site_max_depth for each day are recorded.
 * 3. The function computes the daily mean (mean_val) by dividing the total sum of res_ana values by the count of entries for that day.
 * 
 * @param {QualificationData[]} data - An array of qualification data,
 * 
 * @returns {DailyMean[]} An array of objects containing the computed daily statistics.
 * 
 * @throws {Error} Will throw an error if the input data is malformed or if any processing steps fail.
*/
export const computeDailyMeans = async (data: QualificationData[]): Promise<DailyMean[]> => {
    const groupedData: {
        [key: string]: {
            depth_m: number;
            site_max_depth: number;
            total: number,
            count: number,
            outlier: number,
            negative: number,
            repetition: number,
            roc: number
        }
    } = {};

    // Group data by day_UTC and calculate the necessary stats
    data.forEach((row) => {
        const day = row.day_UTC;

        // Initialize groupedData for this day if it doesn't exist
        if (!groupedData[day]) {
            groupedData[day] = {
                total: 0,
                count: 0,
                outlier: 0,
                negative: 0,
                repetition: 0,
                roc: 0,
                depth_m: 0,
                site_max_depth: 0
            };
        }
        const group = groupedData[day];

        // Accumulate mean value for the day
        group.total += row.res_ana;
        group.count += 1;

        // Track max values for outliers, negatives, repetitions, and high rate of change
        group.outlier = Math.max(group.outlier, Math.abs(row.outlier));
        group.negative = Math.max(group.negative, Math.abs(row.negative));
        group.repetition = Math.max(group.repetition, Math.abs(row.repetition));
        group.roc = Math.max(group.roc, Math.abs(row.highRoc));

        // Collect depth values
        group.depth_m = (row.depth_m);
        group.site_max_depth = (row.site_max_depth);
    });

    // Convert grouped data to daily mean format
    const dailyMeans = Object.keys(groupedData).map((day) => {
        const entry = groupedData[day];

        // Calculate daily mean
        const mean_val = entry.total / entry.count;

        return {
            day_UTC: day,
            mean_val,
            outlier: entry.outlier,
            negative: entry.negative,
            repetition: entry.repetition,
            roc: entry.roc,
            depth_m: entry.depth_m,
            site_max_depth: entry.site_max_depth,
        };
    });

    return dailyMeans;
};