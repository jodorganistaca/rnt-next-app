/**
 * Represents a site with relevant lake data.
 *
 * @interface Site
 * @property {string} code_lac - A unique code that identifies the lake.
 * @property {string} nom_lac - The name of the lake.
 * @property {number | null} lat_pla - The latitude of the lake's location.
 * @property {number | null} long_pla - The longitude of the lake's location.
 * @property {number | null} prof_max_pla - The maximum depth of the lake.
 */
export interface Site {
  code_lac: string;
  nom_lac: string;
  lat_pla: number | null;
  long_pla: number | null;
  prof_max_pla: number | null
}

/**
 * Represents a site with relevant lake data from the thermie database.
 *
 * @interface SiteThermie
 * @property {string} cd_entite_hydro - A unique code that identifies the lake.
 * @property {string} nom_entite_hydro - The name of the lake.
 */
export interface SiteThermie {
  cd_entite_hydro: string;
  nom_entite_hydro: string;
}

/**
 * Represents a station with its name and unique identifier.
 *
 * @interface Station
 * @property {string} cd_station - The unique code identifying the station.
 * @property {number} lat_station - The latitude of the station.
 * @property {number} long_station - The longitude of the station.
 */
export interface Station {
  cd_station: string;
  cd_entite_hydro: string;
  lat_station: number;
  long_station: number;
}

/**
 * Represents the last recorded date for a specific station.
 *
 * @interface LastStationDate
 * @property {string} cd_station - The unique code identifying the station.
 * @property {string} max - The maximum or most recent date when data was recorded at the station.
 */
export interface LastStationDate {
  cd_station: string;
  cd_entite_hydro: string;
  max: string;
}

/**
 * Represents the properties expected by the MapComponent, which renders a map with markers.
 *
 * @interface MapComponentProps
 * @property {SelectOption | null} selectedStation - The selected station to display, including its value and label.
 * @property {number | null} latitude - The latitude of the selected station or site.
 * @property {number | null} longitude - The longitude of the selected station or site.
 * @property {number} mapLatitude - The latitude used to center the map.
 * @property {number} mapLongitude - The longitude used to center the map.
 * @property {string} popupContent - The HTML content to display inside the popup associated with the selected station.
 */
export interface MapComponentProps {
  selectedStation: SelectOption | null;
  latitude: number | null;
  longitude: number | null;
  mapLatitude: number;
  mapLongitude: number;
  popupContent: string;
}

/**
 * Represents the properties expected by the MapComponentModal, which renders a Leaflet map centered on a specific location.
 *
 * @interface MapComponentModalProps
 * @property {number | null} mapLatitude - The latitude used to center the map. If null, the map will not display a centered location.
 * @property {number | null} mapLongitude - The longitude used to center the map. If null, the map will not display a centered location.
 */
export interface MapComponentModalProps {
  mapLatitude: number | null;
  mapLongitude: number | null;
}

/**
 * Props for the AddSiteModal.
 * 
 * @interface AddSiteModalProps
 * @property {Function} setIsModalSiteOpen - A function that sets the visibility of the modal. 
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 * @property {(message: string | null) => void} setValidMessage - Function to set the toast message for validation feedback. 
 * @property {(message: string | null) => void} setInvalidMessage - Function to set the toast message for invalidation feedback. 
 */
export interface AddSiteModalProps {
  setIsModalSiteOpen: (value: boolean) => void;
  setValidMessage: (message: string | null) => void;
  setInvalidMessage: (message: string | null) => void;
}

/**
 * Props for the AddStationModal.
 * 
 * @interface AddStationModalProps
 * @property {string} siteCode - The unique identifier or code of the selected site.
 * @property {LatLngExpression} sitePosition - The latitude and longitude values of the selected site. * 
 * @property {Function} setIsModalStationOpen - A function that sets the visibility of the modal. 
 * It takes a boolean value indicating whether the modal should be open (true) or closed (false).
 * @property {(message: string | null) => void} setValidMessage - Function to set the toast message for validation feedback. 
 * @property {(message: string | null) => void} setInvalidMessage - Function to set the toast message for invalidation feedback. 
 */
export interface AddStationModalProps {
  siteCode: string;
  sitePosition: LatLngExpression;
  setIsModalStationOpen: (value: boolean) => void;
  setValidMessage: (message: string | null) => void;
  setInvalidMessage: (message: string | null) => void;
}