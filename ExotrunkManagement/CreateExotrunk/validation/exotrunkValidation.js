import { IPV4_REGEX, FQDN_REGEX } from './networkValidation';

/**
 * Field definitions with metadata for form rendering
 * Enhanced with detailed tooltips for info icons
 */
export const FORM_FIELDS = {
    trunk_name: {
        label: 'Trunk Name',
        required: true,
        maxLength: 16,
        helpText: 'Alphanumeric characters and underscores only (max 16 chars)',
        placeholder: 'e.g., my_trunk_01',
        tooltip: {
            title: 'Trunk Name',
            description: 'A unique identifier for this SIP trunk. Used to identify the trunk in the dashboard and API calls.',
            requirements: 'Maximum 16 characters. Only alphanumeric characters and underscores allowed. No spaces.',
            example: 'my_sip_trunk, prod_trunk_01'
        }
    },
    mobile_did: {
        label: 'Phone Number (DID)',
        required: false, // Made optional
        helpText: 'Select a DID to attach to this trunk (optional)',
        placeholder: 'Select DID',
        tooltip: {
            title: 'Phone Number (DID)',
            description: 'Direct Inward Dialing number to attach to this trunk. This is optional and can be configured later.',
            usage: 'Calls to this number will be routed through this trunk to your SIP endpoint.'
        }
    },
    routing_mode: {
        label: 'Routing Mode',
        required: false, // Made optional (only required if DID is selected)
        helpText: 'PSTN routes to destination URI. Flow routes to Exotel IVR.',
        defaultValue: 'pstn',
        tooltip: {
            title: 'Routing Mode',
            description: 'Determines how inbound calls to this DID are handled.',
            options: [
                'PSTN: Routes calls to the configured Origination destination (your SIP endpoint)',
                'Flow: Routes calls to an Exotel IVR Flow for automated handling'
            ]
        }
    },
    termination_auth_type: {
        label: 'Authentication Type',
        required: false,
        helpText: 'Choose how inbound SIP traffic is authenticated',
        defaultValue: 'ip_allowlist',
        tooltip: {
            title: 'Authentication Type',
            description: 'Choose how inbound SIP traffic to your trunk will be authenticated.',
            options: [
                'IP Allowlist: Only traffic from whitelisted IP addresses is accepted',
                'Username/Password: SIP REGISTER authentication with credentials',
                'IP + Auth: Both IP whitelisting and credential-based authentication'
            ]
        }
    },
    sip_username: {
        label: 'SIP Username',
        required: false,
        helpText: 'Generated SIP authentication username',
        tooltip: {
            title: 'SIP Username',
            description: 'Username for SIP REGISTER authentication.',
            usage: 'Use this username in your SIP endpoint configuration.'
        }
    },
    sip_password: {
        label: 'SIP Password',
        required: false,
        helpText: 'Generated SIP authentication password',
        tooltip: {
            title: 'SIP Password',
            description: 'Password for SIP REGISTER authentication.',
            usage: 'Use this password in your SIP endpoint configuration. Keep it secure.'
        }
    },
    destination_type: {
        label: 'Destination Type',
        required: false,
        helpText: 'Choose IP address or FQDN for routing',
        defaultValue: 'ip',
        tooltip: {
            title: 'Destination Type',
            description: 'Choose whether to route calls to an IP address or FQDN.',
            options: [
                'IP Address: Direct routing to a specific IPv4 address',
                'FQDN: Routing to a domain name (recommended for high availability)'
            ]
        }
    },
    ip: {
        label: 'Whitelist IP',
        required: false,
        helpText: 'IPv4 address to whitelist for this trunk',
        placeholder: '192.168.1.100',
        tooltip: {
            title: 'Whitelist IP Address',
            description: 'IPv4 address of your SIP endpoint that will send traffic to this trunk.',
            usage: 'Only traffic from whitelisted IPs will be accepted. Add your SBC, PBX, or SIP server IP here.',
            format: 'Standard IPv4 format (e.g., 192.168.1.100)'
        }
    },
    mask: {
        label: 'Subnet Mask',
        required: false,
        helpText: 'CIDR notation (16-32)',
        defaultValue: 32,
        placeholder: '32',
        tooltip: {
            title: 'Subnet Mask (CIDR)',
            description: 'CIDR notation for IP range whitelisting. Use /32 for a single IP.',
            range: 'Valid values: 16-32. Lower values allow larger IP ranges.',
            examples: '/32 = single IP, /24 = 256 IPs, /16 = 65,536 IPs'
        }
    },
    destination_ip: {
        label: 'Destination IP/FQDN',
        required: false,
        helpText: 'SIP server address for call routing',
        placeholder: '192.168.1.100 or sbc.example.com',
        tooltip: {
            title: 'Destination IP/FQDN',
            description: 'The IP address or fully qualified domain name of your SIP endpoint where calls should be routed.',
            usage: 'Exotel will send SIP INVITE messages to this address for outbound calls.',
            format: 'IPv4 address (192.168.1.100) or FQDN (sbc.example.com)'
        }
    },
    destination_port: {
        label: 'Destination Port',
        required: false,
        helpText: 'SIP port (1-65535)',
        placeholder: '5060',
        tooltip: {
            title: 'Destination Port',
            description: 'The SIP port on your endpoint. Standard SIP ports are 5060 (TCP/UDP) or 5061 (TLS).',
            range: 'Valid values: 1-65535',
            common: '5060 (TCP/UDP), 5061 (TLS), 443 (TLS over HTTPS)'
        }
    },
    transport: {
        label: 'Transport Protocol',
        required: false,
        helpText: 'SIP transport protocol',
        defaultValue: 'tcp',
        tooltip: {
            title: 'Transport Protocol',
            description: 'The transport protocol for SIP signaling.',
            options: [
                'TCP: Transmission Control Protocol - Reliable, ordered delivery. Recommended for most use cases.',
                'TLS: Transport Layer Security - Encrypted SIP signaling. Required for SRTP media encryption.',
                'UDP: User Datagram Protocol - Not recommended due to reliability issues.'
            ]
        }
    },
};

/**
 * Get all required fields
 */
export const getRequiredFields = () => {
    return Object.entries(FORM_FIELDS)
        .filter(([_, field]) => field.required)
        .map(([key, field]) => ({
            key,
            label: field.label,
        }));
};

/**
 * Get missing required fields
 */
export const getMissingRequiredFields = (formData) => {
    return getRequiredFields().filter(({ key }) => {
        const value = formData[key];
        return !value || (typeof value === 'string' && value.trim() === '');
    });
};

/**
 * Validate form and return errors
 */
export const validateExotrunkForm = (formData, options = {}) => {
    const errors = {};
    const { validateOnlyTouched = false, touchedFields = {} } = options;

    // Helper to check if field should be validated
    const shouldValidate = (field) => !validateOnlyTouched || touchedFields[field];

    // Trunk name validation
    if (shouldValidate('trunk_name')) {
        if (!formData.trunk_name || formData.trunk_name.trim() === '') {
            errors.trunk_name = 'Trunk name is required';
        } else if (formData.trunk_name.length > 16) {
            errors.trunk_name = 'Trunk name must be 16 characters or less';
        } else if (!/^[a-zA-Z0-9_]+$/.test(formData.trunk_name)) {
            errors.trunk_name = 'Only alphanumeric characters and underscores allowed';
        } else if (formData.trunk_name.includes(' ')) {
            errors.trunk_name = 'Spaces are not allowed';
        }
    }

    // Exophone validation (optional now)
    // Only validate routing_mode if a DID is selected
    if (shouldValidate('routing_mode') && formData.mobile_did) {
        if (!formData.routing_mode) {
            errors.routing_mode = 'Routing mode is required when a DID is selected';
        } else if (!['pstn', 'flow'].includes(formData.routing_mode)) {
            errors.routing_mode = 'Invalid routing mode. Must be PSTN or Flow';
        }
    }

    // IP validation (optional but must be valid if provided)
    if (shouldValidate('ip') && formData.ip) {
        if (!IPV4_REGEX.test(formData.ip)) {
            errors.ip = 'Invalid IPv4 address format (e.g., 192.168.1.100)';
        }
    }

    // Mask validation
    if (shouldValidate('mask') && formData.mask) {
        const mask = parseInt(formData.mask);
        if (isNaN(mask) || mask < 16 || mask > 32) {
            errors.mask = 'Subnet mask must be between 16 and 32';
        }
    }

    // Destination IP validation (accepts both IP addresses and FQDNs)
    if (shouldValidate('destination_ip') && formData.destination_ip) {
        if (!IPV4_REGEX.test(formData.destination_ip) && !FQDN_REGEX.test(formData.destination_ip)) {
            errors.destination_ip = 'Invalid IPv4 address or FQDN format';
        }
        
        // If destination IP is present and valid IPv4, port is required
        if (IPV4_REGEX.test(formData.destination_ip) && !formData.destination_port) {
            errors.destination_port = 'Port is required when destination IP is specified';
        }
    }

    // Destination port validation
    if (shouldValidate('destination_port') && formData.destination_port) {
        const port = parseInt(formData.destination_port);
        if (isNaN(port) || port < 1 || port > 65535) {
            errors.destination_port = 'Port must be between 1 and 65535';
        }
    }

    // Transport validation
    if (shouldValidate('transport') && formData.transport) {
        if (!['tcp', 'udp', 'tls'].includes(formData.transport.toLowerCase())) {
            errors.transport = 'Transport must be TCP, UDP, or TLS';
        }
    }

    return errors;
};

/**
 * Check if form is complete (all required fields filled)
 */
export const isFormComplete = (formData) => {
    const missingFields = getMissingRequiredFields(formData);
    return missingFields.length === 0;
};

/**
 * Check if form is valid (no errors)
 */
export const isFormValid = (formData) => {
    const errors = validateExotrunkForm(formData);
    return Object.keys(errors).length === 0;
};
