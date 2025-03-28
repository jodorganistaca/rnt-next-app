
/**
 * Represents the response structure for a qualified temperature file.
 *
 * @interface QualifiedTemperatureFileResponse
 * @property {string[]} df_anomalies - A list of anomalies detected during the qualification process.
 * @property {string} correct_pc - The percentage of correct values after the qualification process.
 * @property {string[]} output_filename - The name(s) of the output file(s) generated after the qualification process.
 * @property {string[]} content_qualified - The base64 encoded content of the qualified file(s).
 * @property {string[]} [error] - An optional array of error messages if any issues occurred during processing.
 */
interface QualifiedTemperatureFileResponse{
    df_anomalies: string[];
    correct_pc: string;
    output_filename: string[];
    content_qualified: string[];
    error?: string[];
}

/**
 * Represents the structure of each row in the qualification data.
 *
 * @interface QualificationData
 * @property {string} DateTime_raw - The raw date and time from the CSV file.
 * @property {string} DateTime_UTC - The UTC date and time.
 * @property {string} site_ID - The identifier for the site.
 * @property {number} depth_m - The depth in meters.
 * @property {number} cd_param_ana - The parameter code.
 * @property {number} res_ana - The value of the parameter.
 * @property {number} cd_unit_ana - The unit code of the parameter.
 * @property {number} cd_mat_ana - The material code.
 * @property {number} outlier - Whether the data point is an outlier (0 or 1).
 * @property {number} negative - Whether the data point is negative (0 or 1).
 * @property {number} repetition - Whether the data point is a repetition (0 or 1).
 * @property {number} highRoc - The rate of change, indicating fast changes.
 * @property {number} quality_auto - Automatic quality score of the data.
 * @property {number} correct_pc - The percentage of correct data.
 * @property {string} day_UTC - The day in UTC format.
 * @property {string} site_max_depth - The maximum depth of the site.
 * @property {string} comment_ana - Comments regarding the analysis.
 * @property {number} cd_qualif_acq_res_ana - Quality control flag for the acquired results.
 */
interface QualificationData {
    DateTime_raw: string;
    DateTime_UTC: string;
    site_ID: string;
    depth_m: number;
    cd_param_ana: number;
    res_ana: number;
    cd_unit_ana: string;
    cd_mat_ana: string;
    outlier: number;
    negative: number;
    repetition: number;
    highRoc: number;
    quality_auto: string;
    correct_pc: number;
    day_UTC: string;
    site_max_depth: number;
    comment_ana: string;
    cd_qualif_acq_res_ana: number;
}

/**
 * Represents the computed daily mean data for a specific day.
 *
 * @interface DailyMean
 * @property {string} day_UTC - The day in UTC format.
 * @property {number} mean_val - The mean value of the parameter for the day.
 * @property {number} outlier - The maximum outlier value for the day.
 * @property {number} negative - The maximum negative value for the day.
 * @property {number} repetition - The maximum repetition value for the day.
 * @property {number} roc - The maximum rate of change for the day.
 * @property {number} depth_m - The depth in meters associated with the data.
 * @property {number} site_max_depth - The maximum depth recorded for the site.
 */
interface DailyMean {
    day_UTC: string;
    mean_val: number;
    outlier: number;
    negative: number;
    repetition: number;
    roc: number;
    depth_m: number;
    site_max_depth: number;
}

/**
 * Represents the properties required for the Highcharts timeline configuration.
 *
 * @interface HighchartsTimelineProps
 * @property {DailyMean[]} df_daily_mean - An array of `DailyMean` objects representing the daily mean data for the timeline.
 * @property {string} [outlier_colour] - Optional color for outliers in the timeline.
 * @property {string} [negative_colour] - Optional color for negative values in the timeline.
 * @property {string} [roc_colour] - Optional color for the rate of change (ROC) in the timeline.
 * @property {string} [repetition_colour] - Optional color for repeated values in the timeline.
 * @property {number} height - The height of the plot.
 */
interface HighchartsTimelineProps {
    df_daily_mean: DailyMean[];
    outlier_colour?: string;
    negative_colour?: string;
    roc_colour?: string;
    repetition_colour?: string;
    height: number;
  }
  