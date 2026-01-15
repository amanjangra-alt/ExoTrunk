import axios from 'axios';
import { getErrorInfo } from '../../constants/errorCodes';

/**
 * Handle API errors with vSIP error codes
 */
const handleApiError = (error) => {
    const apiError = error.response?.data || error;
    const errorInfo = getErrorInfo(apiError);
    
    // Enhance the error with user-friendly info
    const enhancedError = new Error(errorInfo.message);
    enhancedError.title = errorInfo.title;
    enhancedError.action = errorInfo.action;
    enhancedError.errorCode = apiError?.error_code;
    enhancedError.requestId = apiError?.request_id;
    enhancedError.resolution = apiError?.resolution;
    enhancedError.details = apiError?.details;
    enhancedError.httpStatus = error.response?.status;
    
    throw enhancedError;
};

export const exotrunkService = {
    /**
     * Create a new Exotrunk
     */
    createExotrunk: async (payload) => {
        try {
            return await axios.post('/api/exotrunk', payload, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    /**
     * Get list of all trunks
     */
    getTrunks: async (pageSize = 50, offset = 0) => {
        try {
            return await axios.get(`/api/exotrunk?page_size=${pageSize}&offset=${offset}`, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    /**
     * Get trunk details
     */
    getTrunkDetails: async (trunkSid) => {
        try {
            return await axios.get(`/api/exotrunk/${trunkSid}`, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    /**
     * Delete a trunk
     */
    deleteTrunk: async (trunkSid) => {
        try {
            return await axios.delete(`/api/exotrunk/${trunkSid}`, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    // ============================================================
    // Phone Number Management APIs
    // ============================================================
    
    /**
     * Get phone numbers for a trunk
     * GET /trunks/{trunk_sid}/phone-numbers
     */
    getPhoneNumbers: async (trunkSid) => {
        try {
            return await axios.get(`/api/exotrunk/${trunkSid}/phone-numbers`, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    /**
     * Attach a phone number to a trunk
     * POST /trunks/{trunk_sid}/phone-numbers
     * @param {string} trunkSid - The trunk SID
     * @param {string} phoneNumber - The phone number to attach
     * @param {string} mode - Routing mode: 'pstn' or 'flow'
     */
    attachPhoneNumber: async (trunkSid, phoneNumber, mode) => {
        try {
            return await axios.post(`/api/exotrunk/${trunkSid}/phone-numbers`, {
                phone_number: phoneNumber,
                mode: mode,
            }, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    /**
     * Update routing mode for a phone number
     * PUT /trunks/{trunk_sid}/phone-numbers/{id}
     * @param {string} trunkSid - The trunk SID
     * @param {string} phoneId - The phone number ID
     * @param {string} mode - New routing mode: 'pstn' or 'flow'
     * @param {string} phoneNumber - The phone number (optional)
     */
    updatePhoneRouting: async (trunkSid, phoneId, mode, phoneNumber = null) => {
        try {
            const payload = { mode };
            if (phoneNumber) {
                payload.phone_number = phoneNumber;
            }
            return await axios.put(`/api/exotrunk/${trunkSid}/phone-numbers/${phoneId}`, payload, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    /**
     * Detach a phone number from a trunk
     * DELETE /trunks/{trunk_sid}/phone-numbers/{id}
     */
    detachPhoneNumber: async (trunkSid, phoneId) => {
        try {
            return await axios.delete(`/api/exotrunk/${trunkSid}/phone-numbers/${phoneId}`, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    // ============================================================
    // IP Whitelisting APIs
    // ============================================================

    /**
     * Get whitelisted IPs for a trunk
     * GET /trunks/{trunk_sid}/whitelisted-ips
     */
    getWhitelistedIPs: async (trunkSid) => {
        try {
            return await axios.get(`/api/exotrunk/${trunkSid}/whitelisted-ips`, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    /**
     * Add whitelisted IP to a trunk
     * POST /trunks/{trunk_sid}/whitelisted-ips
     * @param {string} trunkSid - The trunk SID
     * @param {string} ipAddress - The IP address (can be comma-separated)
     * @param {string} mask - Subnet mask (default: 32)
     */
    addWhitelistedIP: async (trunkSid, ipAddress, mask = '32') => {
        try {
            return await axios.post(`/api/exotrunk/${trunkSid}/whitelisted-ips`, {
                ip: ipAddress,
                mask: mask,
            }, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    /**
     * Remove whitelisted IP from a trunk
     * DELETE /trunks/{trunk_sid}/whitelisted-ips/{ip}
     */
    removeWhitelistedIP: async (trunkSid, ipAddress) => {
        try {
            return await axios.delete(`/api/exotrunk/${trunkSid}/whitelisted-ips`, {
                data: { ip: ipAddress },
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    // ============================================================
    // Destination URI APIs
    // ============================================================

    /**
     * Get destination URIs for a trunk
     * GET /trunks/{trunk_sid}/destination-uris
     */
    getDestinationURIs: async (trunkSid) => {
        try {
            return await axios.get(`/api/exotrunk/${trunkSid}/destination-uris`, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    /**
     * Add destination URI to a trunk
     * POST /trunks/{trunk_sid}/destination-uris
     * @param {string} trunkSid - The trunk SID
     * @param {string} uri - IP address or FQDN
     * @param {string} port - Port number (default: 5060)
     * @param {string} transport - Transport protocol: 'udp', 'tcp', 'tls' (default: 'udp')
     */
    addDestinationURI: async (trunkSid, uri, port = '5060', transport = 'udp') => {
        try {
            let destination = `${uri}:${port}`;
            if (transport.toLowerCase() !== 'udp') {
                destination += `;transport=${transport.toLowerCase()}`;
            }
            
            return await axios.post(`/api/exotrunk/${trunkSid}/destination-uris`, {
                destinations: [{ destination }],
            }, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    /**
     * Remove destination URI from a trunk
     * DELETE /trunks/{trunk_sid}/destination-uris
     */
    removeDestinationURI: async (trunkSid, destinationUri) => {
        try {
            return await axios.delete(`/api/exotrunk/${trunkSid}/destination-uris`, {
                data: { destination: destinationUri },
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    // ============================================================
    // Trunk Settings APIs
    // ============================================================

    /**
     * Get trunk settings
     * GET /trunks/{trunk_sid}/settings
     */
    getTrunkSettings: async (trunkSid) => {
        try {
            return await axios.get(`/api/exotrunk/${trunkSid}/settings`, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },

    /**
     * Update trunk setting (e.g., alias)
     * POST /trunks/{trunk_sid}/settings
     * @param {string} trunkSid - The trunk SID
     * @param {string} settingName - Setting name (e.g., 'trunk_external_alias')
     * @param {string} settingValue - Setting value
     */
    updateTrunkSetting: async (trunkSid, settingName, settingValue) => {
        try {
            return await axios.post(`/api/exotrunk/${trunkSid}/settings`, {
                settings: [{ name: settingName, value: settingValue }],
            }, {
                withCredentials: true,
            });
        } catch (error) {
            handleApiError(error);
        }
    },
};

export default exotrunkService;
