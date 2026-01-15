import axios from 'axios';

/** @typedef {import('../types').Trunk} Trunk */
/** @typedef {import('../types').TrunkListResponse} TrunkListResponse */
/** @typedef {import('../types').CreateTrunkFormData} CreateTrunkFormData */
/** @typedef {import('../types').RoutingMode} RoutingMode */
/** @typedef {import('../types').TransportProtocol} TransportProtocol */
/** @typedef {import('../types').ApiResponse} ApiResponse */

const API_BASE = '/api/exotrunk';

/**
 * Centralized ExoTrunk API Service
 * Single source of truth for all API calls
 * @type {import('../types').ExotrunkService}
 */
const exotrunkService = {
    // ==========================================
    // Trunk Operations
    // ==========================================
    
    /**
     * List all trunks with pagination
     * @param {Object} params - Query parameters
     * @param {number} [params.page_size=50] - Number of items per page
     * @param {number} [params.offset=0] - Offset for pagination
     * @returns {Promise<ApiResponse<TrunkListResponse>>}
     */
    listTrunks: (params = {}) => 
        axios.get(`${API_BASE}/list`, { params, withCredentials: true }),

    /**
     * Get trunk details by SID
     * @param {string} trunkSid - Trunk SID
     * @returns {Promise<ApiResponse<Trunk>>}
     */
    getTrunk: (trunkSid) => 
        axios.get(`${API_BASE}/${trunkSid}`, { withCredentials: true }),

    /**
     * Create a new trunk
     * @param {CreateTrunkFormData} data - Trunk creation data
     * @returns {Promise<ApiResponse<Trunk>>}
     */
    createTrunk: (data) => 
        axios.post(API_BASE, data, { withCredentials: true }),

    /**
     * Delete a trunk
     * @param {string} trunkSid - Trunk SID to delete
     * @returns {Promise<ApiResponse<void>>}
     */
    deleteTrunk: (trunkSid) => 
        axios.delete(`${API_BASE}/${trunkSid}`, { withCredentials: true }),

    // ==========================================
    // Phone Number Operations
    // ==========================================
    
    /**
     * Get phone numbers attached to a trunk
     */
    getPhoneNumbers: (trunkSid) => 
        axios.get(`${API_BASE}/${trunkSid}/phone-numbers`, { withCredentials: true }),

    /**
     * Attach a phone number to a trunk
     */
    attachPhoneNumber: (trunkSid, phoneNumber, mode = 'pstn') => 
        axios.post(
            `${API_BASE}/${trunkSid}/phone-numbers`,
            { phone_number: phoneNumber, mode },
            { withCredentials: true }
        ),

    /**
     * Update phone number routing mode
     */
    updatePhoneRouting: (trunkSid, phoneId, mode, phoneNumber) => 
        axios.put(
            `${API_BASE}/${trunkSid}/phone-numbers/${phoneId}`,
            { mode, phone_number: phoneNumber },
            { withCredentials: true }
        ),

    /**
     * Detach a phone number from a trunk
     */
    detachPhoneNumber: (trunkSid, phoneId) => 
        axios.delete(`${API_BASE}/${trunkSid}/phone-numbers/${phoneId}`, { withCredentials: true }),

    // ==========================================
    // IP Whitelisting Operations
    // ==========================================
    
    /**
     * Get whitelisted IPs for a trunk
     */
    getWhitelistedIPs: (trunkSid) => 
        axios.get(`${API_BASE}/${trunkSid}/whitelisted-ips`, { withCredentials: true }),

    /**
     * Add IP(s) to whitelist
     * @param {string} trunkSid - Trunk SID
     * @param {string|string[]} ips - IP address(es) to add
     */
    addWhitelistedIPs: (trunkSid, ips) => {
        const ipList = Array.isArray(ips) ? ips : ips.split(',').map(ip => ip.trim()).filter(Boolean);
        return axios.post(
            `${API_BASE}/${trunkSid}/whitelisted-ips`,
            { ips: ipList },
            { withCredentials: true }
        );
    },

    /**
     * Remove an IP from whitelist
     */
    removeWhitelistedIP: (trunkSid, ip) => 
        axios.delete(
            `${API_BASE}/${trunkSid}/whitelisted-ips/${encodeURIComponent(ip)}`,
            { withCredentials: true }
        ),

    // ==========================================
    // Destination URI Operations
    // ==========================================
    
    /**
     * Get destination URIs for a trunk
     */
    getDestinationURIs: (trunkSid) => 
        axios.get(`${API_BASE}/${trunkSid}/destination-uris`, { withCredentials: true }),

    /**
     * Add a destination URI
     * @param {string} trunkSid - Trunk SID
     * @param {Object} params - { destination, ip, port, transport }
     */
    addDestinationURI: (trunkSid, { destination, ip, port = '5060', transport = 'TCP' }) => {
        const uri = destination || `sip:${ip}:${port};transport=${transport.toLowerCase()}`;
        return axios.post(
            `${API_BASE}/${trunkSid}/destination-uris`,
            { destination: uri, ip, port, transport },
            { withCredentials: true }
        );
    },

    /**
     * Remove a destination URI
     */
    removeDestinationURI: (trunkSid, destination) => 
        axios.delete(
            `${API_BASE}/${trunkSid}/destination-uris/${encodeURIComponent(destination)}`,
            { withCredentials: true }
        ),

    // ==========================================
    // Settings Operations
    // ==========================================
    
    /**
     * Get trunk settings
     */
    getSettings: (trunkSid) => 
        axios.get(`${API_BASE}/${trunkSid}/settings`, { withCredentials: true }),

    /**
     * Update a trunk setting
     */
    updateSetting: (trunkSid, settingName, settingValue) => 
        axios.post(
            `${API_BASE}/${trunkSid}/settings`,
            { setting_name: settingName, setting_value: settingValue },
            { withCredentials: true }
        ),

    /**
     * Delete a trunk setting
     */
    deleteSetting: (trunkSid, settingName) => 
        axios.delete(
            `${API_BASE}/${trunkSid}/settings`,
            { data: { setting_name: settingName }, withCredentials: true }
        ),

    // ==========================================
    // Credentials Operations
    // ==========================================
    
    /**
     * Get trunk credentials
     */
    getCredentials: (trunkSid) => 
        axios.get(`${API_BASE}/${trunkSid}/credentials`, { withCredentials: true }),

    /**
     * Create/Generate trunk credentials
     * @param {string} trunkSid - Trunk SID
     * @param {Object} params - { user_name, password, friendly_name }
     */
    createCredentials: (trunkSid, { user_name, password, friendly_name }) => 
        axios.post(
            `${API_BASE}/${trunkSid}/credentials`,
            { user_name, password, friendly_name },
            { withCredentials: true }
        ),

    /**
     * Delete trunk credentials
     * @param {string} trunkSid - Trunk SID
     * @param {string} credentialId - Credential ID to delete
     */
    deleteCredentials: (trunkSid, credentialId) => 
        axios.delete(
            `${API_BASE}/${trunkSid}/credentials/${credentialId}`,
            { withCredentials: true }
        ),

    // ==========================================
    // Utility Methods
    // ==========================================
    
    /**
     * Get available exophones for attachment
     */
    getAvailablePhones: () => 
        axios.get('/api/exophones', { withCredentials: true }),

    /**
     * Handle API error and extract message
     */
    getErrorMessage: (error) => 
        error.response?.data?.message || 
        error.response?.data?.error || 
        error.message || 
        'An error occurred',
};

export default exotrunkService;

// Named exports for tree-shaking
export const {
    listTrunks,
    getTrunk,
    createTrunk,
    deleteTrunk,
    getPhoneNumbers,
    attachPhoneNumber,
    updatePhoneRouting,
    detachPhoneNumber,
    getWhitelistedIPs,
    addWhitelistedIPs,
    removeWhitelistedIP,
    getDestinationURIs,
    addDestinationURI,
    removeDestinationURI,
    getSettings,
    updateSetting,
    deleteSetting,
    getCredentials,
    createCredentials,
    deleteCredentials,
    getAvailablePhones,
    getErrorMessage,
} = exotrunkService;

