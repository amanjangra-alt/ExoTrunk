/**
 * Exotel vSIP Configuration Constants
 * Centralized configuration for all SIP Trunking components
 * 
 * Naming Convention:
 * - SIP Trunking (product name)
 * - vSIP (lowercase 'v', uppercase 'SIP') - brand standard
 * 
 * Terminology:
 * - Termination: Inbound SIP traffic TO your trunk (authentication)
 * - Origination: Outbound SIP traffic FROM your trunk (routing destinations)
 */

// =============================================================================
// PAGE DESCRIPTIONS - Explains what each page is for
// =============================================================================
export const PAGE_DESCRIPTIONS = {
    trunkList: {
        title: 'SIP Trunking',
        subtitle: 'Manage your virtual SIP trunks',
        description: 'Connect your PBX, contact center, or SIP-enabled application (like ElevenLabs, Twilio, or custom solutions) to Exotel\'s cloud telephony platform for reliable voice communication.',
        features: [
            'Connect existing PBX, SBC, or AI voice platforms to Exotel',
            'Secure authentication via IP allowlist or username/password credentials',
            'Support for TCP and TLS transport protocols',
            'Attach DID numbers for inbound call routing',
            'Configure multiple origination endpoints for redundancy'
        ]
    },
    createTrunk: {
        title: 'Create SIP Trunk',
        subtitle: 'Set up a new trunk with termination and origination rules',
        description: 'Create a SIP trunk to connect your infrastructure to Exotel. Configure how inbound traffic is authenticated (Termination) and where outbound calls should be routed (Origination).',
        steps: [
            'Basic Info: Enter a unique trunk name (alphanumeric, max 16 chars)',
            'Termination: Set up inbound authentication (IP allowlist / credentials)',
            'Origination: Configure outbound routing destinations (IP/FQDN, port, transport)',
            'Phone Numbers: Optionally attach DIDs and set routing mode (PSTN/Flow)',
            'Config Reference: Review server IPs and transport options'
        ],
        tabs: {
            basic: 'Enter a unique trunk name to identify this trunk in API calls and the dashboard',
            termination: 'Configure how inbound SIP traffic is authenticated - IP-based allowlist, username/password credentials, or both for enhanced security',
            origination: 'Define where outbound calls are routed - add one or more destination endpoints with IP/FQDN, port, and transport protocol',
            phoneNumber: 'Attach DID phone numbers and configure routing mode - PSTN routes to your SIP endpoint, Flow routes to Exotel IVR',
            configReference: 'Review Exotel signaling server IPs, transport options, and quick reference for SIP URI formats'
        }
    },
    trunkDetails: {
        title: 'Trunk Configuration',
        subtitle: 'View and manage trunk settings',
        description: 'Manage all aspects of your SIP trunk - view configuration summary, add/remove IP allowlist entries, manage SIP credentials, configure origination destinations, and attach/detach phone numbers.',
        tabs: {
            overview: 'Summary of trunk configuration including termination, origination, and phone number counts',
            termination: 'Manage IP allowlist and SIP credentials for inbound authentication',
            origination: 'Manage destination URIs for outbound call routing',
            phoneNumbers: 'Manage attached DIDs and their routing modes (PSTN/Flow)',
            configReference: 'Reference for transport options, signaling servers, and configuration guides'
        }
    },
    apiReference: {
        title: 'vSIP Trunk API Reference',
        subtitle: 'REST API documentation for programmatic trunk management',
        description: 'Complete API documentation for creating, updating, and managing SIP trunks programmatically. Includes endpoints for trunk CRUD operations, phone number management, IP allowlist configuration, and SIP credentials.',
        authInfo: 'All API requests require HTTP Basic Authentication using your Account SID and API Token. Base URL varies by region (Mumbai: exotel.com, Singapore: exotel.com/sgp).',
        features: [
            'Full trunk lifecycle management (create, read, update, delete)',
            'Phone number attachment and routing mode configuration',
            'IP allowlist and subnet mask management',
            'SIP credentials generation and management',
            'Destination URI configuration for origination'
        ]
    },
    configReference: {
        title: 'vSIP Configuration Reference',
        subtitle: 'Network and firewall configuration guide',
        description: 'Essential configuration details for connecting your SIP infrastructure to Exotel. Includes signaling server IPs to whitelist, media server IP ranges for RTP, and transport protocol options.',
        sections: {
            regions: 'Exotel signaling server IPs and FQDNs by region (Mumbai, Singapore)',
            transport: 'Supported transport protocols - TCP (port 5060), TLS (port 5061/443)',
            media: 'Media server IP ranges for RTP traffic (ports 10000-60000 UDP)',
            authentication: 'Authentication methods - IP allowlist, digest auth, or combined',
            routing: 'Routing modes - PSTN (direct SIP) or Flow (IVR handling)',
            documentation: 'Links to detailed setup guides and troubleshooting resources'
        }
    }
};

// =============================================================================
// FIELD TOOLTIPS - Detailed explanations for each configuration field
// =============================================================================
export const FIELD_TOOLTIPS = {
    // Trunk Configuration
    trunk_name: {
        title: 'Trunk Name',
        description: 'A unique, human-readable identifier for this SIP trunk. Used throughout the dashboard and in all API calls.',
        requirements: 'Maximum 16 characters. Only alphanumeric characters and underscores allowed. No spaces or special characters.',
        example: 'elevenlabs_prod, sales_pbx_01, support_trunk'
    },
    trunk_sid: {
        title: 'Trunk SID',
        description: 'Auto-generated unique identifier for this trunk. Use this SID in API calls to reference this specific trunk.',
        format: 'Format: tr[region][hash] (e.g., trmum16fcda4873bf06f4d7118c9)',
        note: 'This is read-only and cannot be modified after trunk creation.'
    },
    domain_name: {
        title: 'Trunk Domain',
        description: 'The SIP domain assigned to this trunk. This appears in the From header of SIP INVITE messages from Exotel.',
        usage: 'Configure your SIP endpoint to recognize calls from this domain.',
        format: 'Format: [trunk_name].pstn.exotel.com'
    },
    auth_type: {
        title: 'Authentication Type',
        description: 'The method used to authenticate inbound SIP traffic to this trunk.',
        types: {
            ip_allowlist: 'Only traffic from whitelisted IP addresses is accepted',
            credentials: 'SIP REGISTER authentication with username/password',
            ip_and_credentials: 'Both IP whitelisting and credential-based authentication (most secure)'
        }
    },
    alias: {
        title: 'External Alias (Caller ID)',
        description: 'The Caller ID (CLI) displayed to recipients for outbound calls made through this trunk.',
        format: 'E.164 format recommended (e.g., +912247790125)',
        usage: 'Set this to customize the caller ID shown to call recipients.',
        note: 'Must be a verified number in your Exotel account.'
    },
    
    // Phone Number Configuration
    mobile_did: {
        title: 'Phone Number (DID)',
        description: 'Direct Inward Dialing number to attach to this trunk for inbound call routing.',
        usage: 'Inbound calls to this DID will be routed through this trunk to your SIP endpoint (PSTN mode) or IVR Flow (Flow mode).',
        note: 'You can attach multiple DIDs to a single trunk.'
    },
    routing_mode: {
        title: 'Routing Mode',
        description: 'Determines how inbound calls to this DID are handled.',
        options: {
            pstn: 'PSTN Mode: Calls are routed directly to your configured Origination destinations (SIP endpoint)',
            flow: 'Flow Mode: Calls are routed to an Exotel IVR Flow for automated handling before reaching your endpoint'
        },
        default: 'PSTN is the default mode for direct SIP routing.'
    },
    
    // Network Configuration (Termination)
    ip: {
        title: 'Allowlist IP Address',
        description: 'IPv4 address of your SIP endpoint that will send traffic to this trunk.',
        usage: 'Add your SBC, PBX, AI voice platform, or SIP server IP here. Only traffic from allowlisted IPs will be accepted.',
        format: 'Standard IPv4 format (e.g., 192.168.1.100, 13.201.196.184)',
        note: 'You can add multiple IPs for redundancy.'
    },
    mask: {
        title: 'Subnet Mask (CIDR)',
        description: 'CIDR notation for IP range allowlisting. Use /32 for a single IP address.',
        range: 'Valid values: 16-32. Lower values allow larger IP ranges.',
        examples: '/32 = 1 IP (single host), /24 = 256 IPs (Class C), /16 = 65,536 IPs (Class B)',
        recommendation: 'Use /32 for specific IPs. Use subnet ranges only if you have dynamic IPs within a known range.'
    },
    
    // SIP Credentials (Termination)
    sip_username: {
        title: 'SIP Username',
        description: 'Username for SIP REGISTER authentication. Your SIP endpoint will use this to authenticate.',
        usage: 'Configure this username in your PBX, SBC, or SIP client.',
        note: 'Can be auto-generated or manually specified.'
    },
    sip_password: {
        title: 'SIP Password',
        description: 'Password for SIP REGISTER authentication. Keep this secure.',
        usage: 'Configure this password in your PBX, SBC, or SIP client.',
        note: 'Passwords are stored securely and shown only once after generation.'
    },
    
    // Destination Configuration (Origination)
    destination_ip: {
        title: 'Destination IP/FQDN',
        description: 'The IP address or fully qualified domain name of your SIP endpoint where outbound calls should be routed.',
        usage: 'Exotel will send SIP INVITE messages to this address for calls in PSTN mode.',
        format: 'IPv4 address (192.168.1.100) or FQDN (sip.rtc.elevenlabs.io)',
        examples: 'ElevenLabs: sip.rtc.elevenlabs.io, Custom PBX: pbx.yourcompany.com'
    },
    destination_port: {
        title: 'Destination Port',
        description: 'The SIP signaling port on your endpoint. Standard ports: 5060 (TCP/UDP), 5061 (TLS).',
        range: 'Valid values: 1-65535',
        common: '5060 (default SIP), 5061 (SIP over TLS), 443 (TLS over HTTPS)',
        recommendation: 'Use 5060 for TCP, 5061 or 443 for TLS (secure).'
    },
    transport: {
        title: 'Transport Protocol',
        description: 'The transport protocol for SIP signaling.',
        options: {
            TCP: 'Transmission Control Protocol - Reliable, ordered delivery. Recommended for most use cases.',
            TLS: 'Transport Layer Security - Encrypted SIP signaling. Required for SRTP media encryption.',
            UDP: 'User Datagram Protocol - Not recommended due to reliability issues.'
        }
    },
    
    // API Configuration
    account_sid: {
        title: 'Account SID',
        description: 'Your Exotel account identifier. Found in your Exotel dashboard under Account Settings.',
        format: 'Alphanumeric string (e.g., exotel905)'
    },
    api_key: {
        title: 'API Key',
        description: 'Your API authentication key. Used as the username in HTTP Basic Authentication.',
        security: 'Keep this secret. Do not expose in client-side code.'
    },
    api_token: {
        title: 'API Token',
        description: 'Your API authentication token. Used as the password in HTTP Basic Authentication.',
        security: 'Keep this secret. Rotate periodically for security.'
    }
};

// Region Configuration
export const REGIONS = {
    'mumbai-dc': {
        name: 'Mumbai DC',
        type: 'Data Center',
        fqdn: 'pstn.in2.exotel.com',
        sigIPs: ['182.76.143.61', '14.142.38.122'],
        mediaIPs: ['182.76.143.61', '14.142.38.122'],
        ports: { tcp: 5070, tls: 443 },
    },
    'bangalore-dc': {
        name: 'Bangalore DC',
        type: 'Data Center',
        fqdn: 'pstn.blr.exotel.com',
        sigIPs: ['14.194.10.247', '61.246.82.75'],
        mediaIPs: ['14.194.10.247', '61.246.82.75', '141.148.205.58', '144.24.101.99'],
        ports: { tcp: 5070, tls: 443 },
    },
    'hyderabad-aws': {
        name: 'Hyderabad AWS',
        type: 'Cloud',
        fqdn: 'pstn.hyd.exotel.com',
        sigIPs: ['13.203.182.84', '13.203.81.133', '3.7.34.113'],
        mediaIPs: ['13.203.182.84', '13.203.81.133', '3.7.34.113', '13.126.206.147', '35.154.177.121'],
        ports: { tcp: 5070, tls: 443 },
    },
    'mumbai-aws': {
        name: 'Mumbai AWS',
        type: 'Cloud',
        fqdn: 'pstn.in4.exotel.com',
        sigIPs: ['16.112.55.190', '13.200.170.137'],
        mediaIPs: ['35.154.118.78', '18.61.247.215', '18.61.59.229', '98.130.110.113', '98.130.29.151', '16.112.90.0'],
        ports: { tcp: 5070, tls: 443 },
    },
};

// Transport Protocols - SIP signaling transport options
export const TRANSPORTS = [
    { 
        value: 'TCP', 
        port: 5060, 
        encryption: 'No', 
        useCase: 'Standard SIP signaling - reliable, ordered delivery. Recommended for most use cases.',
        recommendation: 'Use for internal networks or when TLS is not available.'
    },
    { 
        value: 'TLS', 
        port: 5061, 
        encryption: 'Yes (TLS 1.2+)', 
        useCase: 'Encrypted SIP signaling - required for SRTP media encryption. Recommended for production.',
        recommendation: 'Use for secure communications, especially over public internet.'
    },
    { 
        value: 'UDP', 
        port: 5060, 
        encryption: 'No', 
        useCase: 'Connectionless SIP signaling - lower latency but less reliable.',
        recommendation: 'Not recommended. Use only for legacy systems that require UDP.'
    },
];

// Routing Modes - How inbound calls to DIDs are handled
export const ROUTING_MODES = [
    { 
        value: 'pstn', 
        label: 'PSTN', 
        description: 'Route directly to SIP endpoint',
        detail: 'Calls are sent directly to your configured Origination destinations (your PBX, SBC, or voice platform).'
    },
    { 
        value: 'flow', 
        label: 'Flow', 
        description: 'Route to Exotel IVR Flow',
        detail: 'Calls are processed by an Exotel IVR Flow first (for menus, recordings, routing logic) before reaching your endpoint.'
    },
];

// Media Configuration
export const MEDIA_CONFIG = {
    portRange: '10000-40000',
    protocol: 'UDP',
    codecs: ['PCMA', 'PCMU'],
    dtmf: 'RFC 2833',
};

// Rate Limits
export const RATE_LIMITS = {
    callsPerMinute: 200,
    maxTrunksPerAccount: 100,
    maxIPsPerTrunk: 50,
};

// Documentation Links
export const DOCS = [
    { label: 'vSIP Overview', path: 'exotel-virtual-sip-trunking-overview' },
    { label: 'TCP Configuration', path: 'exotel-virtual-sip-trunking-tcp-mumbai' },
    { label: 'TLS Configuration', path: 'exotel-virtual-sip-trunking-tls-mumbai' },
    { label: 'FQDN Configuration', path: 'exotel-virtual-sip-trunking-fqdn-based' },
    { label: 'Flow Integration', path: 'exotel-virtual-sip-trunking-to-flow-integration-guide' },
];

export const getDocUrl = (path) => `https://docs.exotel.com/dynamic-sip-trunking/${path}`;

// Best Practices - Recommendations for optimal SIP trunk configuration
export const BEST_PRACTICES = [
    { 
        category: 'Network', 
        items: [
            'Use FQDN for cloud/high-availability infrastructure',
            'Keep DNS TTL between 30-60 seconds for failover',
            'Ensure stable, low-latency network connectivity'
        ]
    },
    { 
        category: 'Firewall', 
        items: [
            'Disable SIP ALG (Application Layer Gateway) on your firewall',
            'Open UDP ports 10000-60000 for RTP media traffic',
            'Whitelist Exotel signaling server IPs for SIP traffic'
        ]
    },
    { 
        category: 'Codec', 
        items: [
            'Use PCMA (G.711 A-law) as primary codec for best compatibility',
            'PCMU (G.711 µ-law) as fallback codec'
        ]
    },
    { 
        category: 'Security', 
        items: [
            'Use TLS transport for encrypted SIP signaling',
            'Enable SRTP for encrypted media (voice) traffic',
            'Use IP allowlist + credentials for maximum security'
        ]
    },
];

// Troubleshooting Guide
export const TROUBLESHOOTING = [
    { issue: 'No INVITE received', cause: 'IP not whitelisted', resolution: 'Add IP to trunk whitelist' },
    { issue: 'Call drops in 30s', cause: 'NAT binding lost', resolution: 'Enable symmetric RTP' },
    { issue: 'One-way audio', cause: 'Media ports blocked', resolution: 'Open UDP 10000-40000' },
    { issue: '403 Forbidden', cause: 'Wrong domain/auth', resolution: 'Check fromDomain, verify IP whitelist' },
];

// API Error Codes
export const ERROR_CODES = [
    { code: 1000, http: 404, message: 'Resource not found', resolution: 'Verify trunk SID exists' },
    { code: 1001, http: 400, message: 'Missing parameter', resolution: 'Include all required fields' },
    { code: 1002, http: 400, message: 'Invalid parameter', resolution: 'Validate input format' },
    { code: 1003, http: 403, message: 'Invalid trunk access', resolution: 'Check permissions' },
    { code: 1008, http: 409, message: 'Duplicate resource', resolution: 'Use unique names/IDs' },
    { code: 1010, http: 401, message: 'Authorization failed', resolution: 'Check API credentials' },
];

// API Endpoint Categories
export const API_ENDPOINT_LABELS = {
    trunk: 'Trunk Operations',
    phoneNumbers: 'Phone Numbers',
    whitelistedIPs: 'Termination (IP Allowlist)',
    destinationURIs: 'Origination (URIs)',
    credentials: 'SIP Credentials',
    settings: 'Settings',
};

// Enhanced API Endpoints with Swagger-like documentation
export const API_ENDPOINTS = {
    trunk: [
        {
            method: 'POST',
            path: '/v2/accounts/{account_sid}/trunks',
            name: 'Create Trunk',
            desc: 'Create a new vSIP trunk for the account',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' }
            ],
            body: [
                { name: 'trunk_name', type: 'string', required: true, desc: 'Unique trunk name (max 16 chars)', example: 'my_sip_trunk' },
                { name: 'nso_code', type: 'string', required: false, desc: 'NSO code for routing', example: 'ANY-ANY' }
            ],
            exampleRequest: '{\n  "trunk_name": "my_sip_trunk",\n  "nso_code": "ANY-ANY"\n}',
            exampleResponse: '{\n  "code": 200,\n  "status": "success",\n  "body": {\n    "id": "trmum16fcda4873bf06f4d7118c9",\n    "trunk_name": "my_sip_trunk",\n    "status": "active"\n  }\n}',
            responses: [{ code: 200, desc: 'Trunk created' }, { code: 400, desc: 'Invalid parameters' }, { code: 409, desc: 'Trunk name exists' }]
        },
        {
            method: 'GET',
            path: '/v2/accounts/{account_sid}/trunks',
            name: 'List Trunks',
            desc: 'Get all trunks for the account with pagination',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' }
            ],
            query: [
                { name: 'page_size', type: 'integer', required: false, desc: 'Items per page', example: '50' },
                { name: 'offset', type: 'integer', required: false, desc: 'Pagination offset', example: '0' }
            ],
            exampleResponse: '{\n  "code": 200,\n  "body": {\n    "trunks": [\n      { "id": "trmum16fc...", "trunk_name": "trunk1" }\n    ],\n    "pagination": { "page_size": 50, "offset": 0 }\n  }\n}',
            responses: [{ code: 200, desc: 'Success' }, { code: 401, desc: 'Unauthorized' }]
        },
        {
            method: 'DELETE',
            path: '/v2/accounts/{account_sid}/trunks',
            name: 'Delete Trunk',
            desc: 'Delete a trunk permanently',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' }
            ],
            query: [
                { name: 'trunk_sid', type: 'string', required: true, desc: 'Trunk SID to delete', example: 'trmum16fcda4873bf06f4d7118c9' }
            ],
            exampleResponse: '{\n  "code": 200,\n  "status": "success",\n  "message": "Trunk deleted"\n}',
            responses: [{ code: 200, desc: 'Deleted' }, { code: 404, desc: 'Trunk not found' }]
        }
    ],
    phoneNumbers: [
        {
            method: 'POST',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/phone-numbers',
            name: 'Attach DID',
            desc: 'Attach a phone number (DID) to the trunk',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' }
            ],
            body: [
                { name: 'phone_number', type: 'string', required: true, desc: 'Phone number to attach', example: '08044556688' },
                { name: 'mode', type: 'string', required: true, desc: 'Routing mode', example: 'pstn', enum: ['pstn', 'flow'] }
            ],
            exampleRequest: '{\n  "phone_number": "08044556688",\n  "mode": "pstn"\n}',
            exampleResponse: '{\n  "code": 200,\n  "body": {\n    "id": "phn123...",\n    "phone_number": "08044556688",\n    "mode": "pstn"\n  }\n}',
            responses: [{ code: 200, desc: 'Attached' }, { code: 400, desc: 'Invalid phone' }, { code: 409, desc: 'Already attached' }]
        },
        {
            method: 'GET',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/phone-numbers',
            name: 'Get Phone Numbers',
            desc: 'List all phone numbers attached to the trunk',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' }
            ],
            exampleResponse: '{\n  "code": 200,\n  "body": [\n    { "id": "phn123", "phone_number": "08044556688", "mode": "pstn" }\n  ]\n}',
            responses: [{ code: 200, desc: 'Success' }]
        },
        {
            method: 'PUT',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/phone-numbers/{id}',
            name: 'Update Routing',
            desc: 'Update the routing mode for an attached phone number',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' },
                { name: 'id', type: 'string', desc: 'Phone mapping ID', example: 'phn123' }
            ],
            body: [
                { name: 'mode', type: 'string', required: true, desc: 'New routing mode', example: 'flow', enum: ['pstn', 'flow'] }
            ],
            exampleRequest: '{\n  "mode": "flow"\n}',
            exampleResponse: '{\n  "code": 200,\n  "body": { "id": "phn123", "mode": "flow" }\n}',
            responses: [{ code: 200, desc: 'Updated' }, { code: 404, desc: 'Not found' }]
        },
        {
            method: 'DELETE',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/phone-numbers/{id}',
            name: 'Detach DID',
            desc: 'Detach a phone number from the trunk',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' },
                { name: 'id', type: 'string', desc: 'Phone mapping ID', example: 'phn123' }
            ],
            exampleResponse: '{\n  "code": 200,\n  "message": "Detached"\n}',
            responses: [{ code: 200, desc: 'Detached' }, { code: 404, desc: 'Not found' }]
        }
    ],
    whitelistedIPs: [
        {
            method: 'POST',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/whitelisted-ips',
            name: 'Add Whitelisted IP',
            desc: 'Whitelist an IP address for SIP traffic',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' }
            ],
            body: [
                { name: 'ip', type: 'string', required: true, desc: 'IPv4 address', example: '203.0.113.10' },
                { name: 'mask', type: 'integer', required: false, desc: 'Subnet mask (16-32)', example: '32' }
            ],
            exampleRequest: '{\n  "ip": "203.0.113.10",\n  "mask": 32\n}',
            exampleResponse: '{\n  "code": 200,\n  "body": { "ip": "203.0.113.10/32" }\n}',
            responses: [{ code: 200, desc: 'Added' }, { code: 400, desc: 'Invalid IP' }, { code: 409, desc: 'Already exists' }]
        },
        {
            method: 'GET',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/whitelisted-ips',
            name: 'Get Whitelisted IPs',
            desc: 'List all whitelisted IP addresses',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' }
            ],
            exampleResponse: '{\n  "code": 200,\n  "body": [\n    { "ip": "203.0.113.10", "mask": 32 }\n  ]\n}',
            responses: [{ code: 200, desc: 'Success' }]
        },
        {
            method: 'DELETE',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/whitelisted-ips',
            name: 'Remove Whitelisted IP',
            desc: 'Remove an IP from whitelist',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' }
            ],
            body: [
                { name: 'ip', type: 'string', required: true, desc: 'IP to remove', example: '203.0.113.10' }
            ],
            exampleRequest: '{\n  "ip": "203.0.113.10"\n}',
            exampleResponse: '{\n  "code": 200,\n  "message": "Removed"\n}',
            responses: [{ code: 200, desc: 'Removed' }, { code: 404, desc: 'Not found' }]
        }
    ],
    destinationURIs: [
        {
            method: 'POST',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/destination-uris',
            name: 'Add Destination URI',
            desc: 'Add a SIP destination for outbound routing',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' }
            ],
            body: [
                { name: 'destinations', type: 'array', required: true, desc: 'Array of destination objects' },
                { name: 'destinations[].ip', type: 'string', required: true, desc: 'Destination IP or FQDN', example: '192.168.1.100' },
                { name: 'destinations[].port', type: 'integer', required: true, desc: 'SIP port', example: '5060' },
                { name: 'destinations[].transport', type: 'string', required: true, desc: 'Transport protocol', example: 'TCP', enum: ['TCP', 'UDP', 'TLS'] }
            ],
            exampleRequest: '{\n  "destinations": [\n    {\n      "ip": "192.168.1.100",\n      "port": 5060,\n      "transport": "TCP"\n    }\n  ]\n}',
            exampleResponse: '{\n  "code": 200,\n  "body": {\n    "destination": "sip:192.168.1.100:5060;transport=tcp"\n  }\n}',
            responses: [{ code: 200, desc: 'Added' }, { code: 400, desc: 'Invalid params' }]
        },
        {
            method: 'GET',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/destination-uris',
            name: 'Get Destination URIs',
            desc: 'List all destination URIs configured',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' }
            ],
            exampleResponse: '{\n  "code": 200,\n  "body": [\n    { "destination": "sip:192.168.1.100:5060;transport=tcp" }\n  ]\n}',
            responses: [{ code: 200, desc: 'Success' }]
        },
        {
            method: 'DELETE',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/destination-uris',
            name: 'Remove Destination URI',
            desc: 'Remove a destination URI',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' }
            ],
            body: [
                { name: 'destination', type: 'string', required: true, desc: 'Full SIP URI', example: 'sip:192.168.1.100:5060;transport=tcp' }
            ],
            exampleRequest: '{\n  "destination": "sip:192.168.1.100:5060;transport=tcp"\n}',
            exampleResponse: '{\n  "code": 200,\n  "message": "Removed"\n}',
            responses: [{ code: 200, desc: 'Removed' }, { code: 404, desc: 'Not found' }]
        }
    ],
    credentials: [
        {
            method: 'GET',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/credentials',
            name: 'Get Trunk Credentials',
            desc: 'Get SIP authentication credentials for the trunk',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' }
            ],
            exampleResponse: '{\n  "code": 200,\n  "body": {\n    "username": "trunk_user",\n    "realm": "sip.exotel.com"\n  }\n}',
            responses: [{ code: 200, desc: 'Success' }, { code: 404, desc: 'Not found' }]
        }
    ],
    settings: [
        {
            method: 'POST',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/settings',
            name: 'Update Settings',
            desc: 'Update trunk configuration settings',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' }
            ],
            body: [
                { name: 'settings', type: 'array', required: true, desc: 'Settings array' },
                { name: 'settings[].name', type: 'string', required: true, desc: 'Setting name', example: 'trunk_external_alias' },
                { name: 'settings[].value', type: 'string', required: true, desc: 'Setting value', example: '+912247790125' }
            ],
            exampleRequest: '{\n  "settings": [\n    { "name": "trunk_external_alias", "value": "+912247790125" }\n  ]\n}',
            exampleResponse: '{\n  "code": 200,\n  "message": "Settings updated"\n}',
            responses: [{ code: 200, desc: 'Updated' }, { code: 400, desc: 'Invalid setting' }]
        },
        {
            method: 'GET',
            path: '/v2/accounts/{account_sid}/trunks/{trunk_sid}/settings',
            name: 'Get Settings',
            desc: 'Get current trunk settings',
            contentType: 'application/json',
            pathParams: [
                { name: 'account_sid', type: 'string', desc: 'Account SID', example: 'exotel905' },
                { name: 'trunk_sid', type: 'string', desc: 'Trunk SID', example: 'trmum16fc...' }
            ],
            exampleResponse: '{\n  "code": 200,\n  "body": {\n    "trunk_external_alias": "+912247790125"\n  }\n}',
            responses: [{ code: 200, desc: 'Success' }]
        }
    ]
};

