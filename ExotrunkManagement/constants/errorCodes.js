/**
 * vSIP Error Codes and User-Friendly Messages
 * Based on Exotel vSIP Documentation
 * Reference: https://docs.exotel.com/dynamic-sip-trunking/
 */

export const VSIP_ERROR_CODES = {
    // Authentication & Authorization
    ERR_AUTH_FAILED: {
        title: 'Authentication Failed',
        message: 'Invalid API credentials. Please check your configuration.',
        action: 'Contact your administrator to verify API credentials.',
    },
    ERR_ACCESS_DENIED: {
        title: 'Access Denied',
        message: 'You do not have permission to perform this action.',
        action: 'Ensure your IP is whitelisted and domain is correct.',
    },
    ERR_ACCOUNT_NOT_FOUND: {
        title: 'Account Not Found',
        message: 'The account could not be found.',
        action: 'Please log in again.',
    },
    ERR_CREDENTIALS_MISSING: {
        title: 'Credentials Missing',
        message: 'vSIP credentials are not configured.',
        action: 'Configure vSIP credentials in your account settings.',
    },

    // Trunk Errors
    ERR_TRUNK_NOT_FOUND: {
        title: 'Trunk Not Found',
        message: 'The specified trunk does not exist.',
        action: 'Verify the trunk ID or create a new trunk.',
    },
    ERR_TRUNK_NAME_EXISTS: {
        title: 'Duplicate Trunk Name',
        message: 'A trunk with this name already exists.',
        action: 'Choose a different name for your trunk.',
    },
    ERR_TRUNK_LIMIT_EXCEEDED: {
        title: 'Trunk Limit Reached',
        message: 'Maximum number of trunks exceeded for this account.',
        action: 'Delete unused trunks or contact support.',
    },

    // Phone Number / DID Errors
    ERR_PHONE_NOT_FOUND: {
        title: 'Phone Number Not Found',
        message: 'The specified phone number is not attached to this trunk.',
        action: 'Verify the phone number or attach it first.',
    },
    ERR_PHONE_ALREADY_ATTACHED: {
        title: 'Already Attached',
        message: 'This phone number is already attached to this trunk.',
        action: 'Use the update option to change routing mode.',
    },
    ERR_PHONE_ATTACHED_OTHER_TRUNK: {
        title: 'Attached to Another Trunk',
        message: 'This phone number is attached to a different trunk.',
        action: 'Detach from the other trunk first.',
    },
    ERR_INVALID_PHONE_FORMAT: {
        title: 'Invalid Phone Number',
        message: 'The phone number format is invalid.',
        action: 'Use format: +919876543210 or 09876543210',
    },
    ERR_PHONE_NOT_OWNED: {
        title: 'Phone Not Available',
        message: 'This phone number is not available on your account.',
        action: 'Ensure the DID is purchased and active.',
    },

    // IP Whitelisting Errors
    ERR_IP_NOT_WHITELISTED: {
        title: 'IP Not Whitelisted',
        message: 'Your IP address is not whitelisted. No calls will be received.',
        action: 'Add your IP address to the trunk whitelist.',
    },
    ERR_IP_ALREADY_WHITELISTED: {
        title: 'IP Already Whitelisted',
        message: 'This IP address is already in the whitelist.',
        action: 'No action needed.',
    },
    ERR_INVALID_IP_FORMAT: {
        title: 'Invalid IP Address',
        message: 'The IP address format is invalid.',
        action: 'Use valid IPv4 format: 192.168.1.1',
    },
    ERR_IP_LIMIT_EXCEEDED: {
        title: 'IP Limit Reached',
        message: 'Maximum number of whitelisted IPs exceeded.',
        action: 'Remove unused IPs or contact support.',
    },

    // Destination URI Errors
    ERR_INVALID_DESTINATION_URI: {
        title: 'Invalid Destination',
        message: 'The destination URI format is invalid.',
        action: 'Use format: IP:PORT or IP:PORT;transport=tcp',
    },
    ERR_DESTINATION_EXISTS: {
        title: 'Destination Exists',
        message: 'This destination URI already exists.',
        action: 'No action needed.',
    },
    ERR_INVALID_PORT: {
        title: 'Invalid Port',
        message: 'The port number is invalid.',
        action: 'Use a port between 1-65535. Default: 5060',
    },
    ERR_INVALID_TRANSPORT: {
        title: 'Invalid Transport',
        message: 'The transport protocol is invalid.',
        action: 'Use one of: UDP, TCP, TLS',
    },

    // Media & Connectivity Errors
    ERR_MEDIA_PORTS_BLOCKED: {
        title: 'Media Ports Blocked',
        message: 'One-way audio detected. Media ports may be blocked.',
        action: 'Open UDP ports 10000-40000 on your firewall.',
    },
    ERR_NAT_BINDING_LOST: {
        title: 'NAT Issue Detected',
        message: 'Calls dropping after 30 seconds. NAT binding lost.',
        action: 'Enable symmetric RTP or force rport.',
    },

    // Rate Limiting
    ERR_RATE_LIMITED: {
        title: 'Rate Limit Exceeded',
        message: 'Too many requests. Please slow down.',
        action: 'Maximum 200 calls per minute. Wait and retry.',
    },

    // Routing Mode
    ERR_INVALID_ROUTING_MODE: {
        title: 'Invalid Routing Mode',
        message: 'The specified routing mode is not valid.',
        action: 'Use one of: PSTN, Flow',
    },

    // Network & Server
    ERR_NETWORK_ERROR: {
        title: 'Connection Error',
        message: 'Unable to connect to the server.',
        action: 'Check your network and try again.',
    },
    ERR_TIMEOUT: {
        title: 'Request Timeout',
        message: 'The request took too long.',
        action: 'Please try again.',
    },
    ERR_SERVER_ERROR: {
        title: 'Server Error',
        message: 'An unexpected error occurred.',
        action: 'Please try again later or contact support.',
    },

    // Validation
    ERR_VALIDATION_FAILED: {
        title: 'Validation Error',
        message: 'The request contains invalid data.',
        action: 'Check the form and fix any errors.',
    },
    ERR_MISSING_REQUIRED_FIELD: {
        title: 'Missing Required Field',
        message: 'A required field is missing.',
        action: 'Fill in all required fields.',
    },
};

/**
 * Get user-friendly error info from API response
 */
export function getErrorInfo(apiError) {
    const errorCode = apiError?.error_code || apiError?.data?.error_code;
    const defaultError = {
        title: 'Error',
        message: apiError?.message || 'An unexpected error occurred.',
        action: 'Please try again.',
    };

    if (errorCode && VSIP_ERROR_CODES[errorCode]) {
        return {
            ...VSIP_ERROR_CODES[errorCode],
            requestId: apiError?.request_id,
            details: apiError?.details,
        };
    }

    // Handle HTTP status codes
    const status = apiError?.code || apiError?.status;
    if (status === 401) return VSIP_ERROR_CODES.ERR_AUTH_FAILED;
    if (status === 403) return VSIP_ERROR_CODES.ERR_ACCESS_DENIED;
    if (status === 404) return VSIP_ERROR_CODES.ERR_TRUNK_NOT_FOUND;
    if (status === 409) return VSIP_ERROR_CODES.ERR_TRUNK_NAME_EXISTS;
    if (status === 429) return VSIP_ERROR_CODES.ERR_RATE_LIMITED;
    if (status >= 500) return VSIP_ERROR_CODES.ERR_SERVER_ERROR;

    return defaultError;
}

/**
 * Troubleshooting tips based on vSIP documentation
 */
export const TROUBLESHOOTING_TIPS = {
    noInviteReceived: {
        issue: 'No INVITE received',
        cause: 'IP not whitelisted',
        resolution: 'Add your public IP to the trunk whitelist',
    },
    callDropsIn30s: {
        issue: 'Call drops in 30 seconds',
        cause: 'NAT binding lost',
        resolution: 'Enable symmetric RTP or force rport in your SBC/PBX',
    },
    oneWayAudio: {
        issue: 'One-way audio',
        cause: 'Media ports blocked',
        resolution: 'Open UDP ports 10000-40000 on your firewall',
    },
    forbidden403: {
        issue: '403 Forbidden',
        cause: 'Incorrect domain or auth',
        resolution: 'Use correct fromDomain and no auth creds for IP whitelist mode',
    },
};

export default VSIP_ERROR_CODES;

