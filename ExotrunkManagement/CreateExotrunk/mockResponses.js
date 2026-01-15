import { addMockHandler } from '../../../config/mockResponses';

/**
 * Mock responses for ExoTrunk UAT Testing
 * 
 * Toggle MOCK_SCENARIOS to test different cases:
 * - 'success': All operations succeed
 * - 'error': Operations fail with error codes
 * - 'empty': Empty data states
 * - 'large': Large dataset pagination testing
 */
const MOCK_SCENARIOS = {
    CREATE_TRUNK: 'success', // 'success' | 'error' | 'validation_error'
    LIST_TRUNKS: 'success',  // 'success' | 'empty' | 'large'
    TRUNK_DETAILS: 'success', // 'success' | 'not_found'
    PHONE_NUMBERS: 'success', // 'success' | 'error'
    WHITELISTED_IPS: 'success', // 'success' | 'error'
    DESTINATION_URIS: 'success', // 'success' | 'error'
};

// Simulate network delay (ms)
const MOCK_DELAY = 500;

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock data generators
const generateTrunks = (count) => {
    const trunks = [];
    const sampleTerminationIPs = [
        ['129.154.231.198', '13.201.196.184'],
        ['192.168.1.100', '192.168.1.101'],
        ['203.0.113.10', '203.0.113.11'],
    ];
    const sampleOriginationURIs = [
        ['sip:sip.rtc.elevenlabs.io:5060;transport=tcp'],
        ['sip:192.168.1.200:5060;transport=tls'],
        ['sip:pbx.company.com:5061;transport=tls'],
    ];
    const sampleCredentials = [
        ['elevenlabs_user'],
        ['pbx_auth'],
        [],
    ];

    for (let i = 1; i <= count; i++) {
        trunks.push({
            id: `trmum${i}663958e491e86d4eb19a${String.fromCharCode(96 + (i % 26))}`,
            trunk_name: `Production Trunk ${i}`,
            status: i % 3 === 0 ? 'inactive' : 'active',
            domain_name: `trunk${i}.pstn.exotel.com`,
            auth_type: i % 2 === 0 ? 'ip' : 'credentials',
            date_created: new Date(Date.now() - i * 86400000).toISOString(),
            date_updated: new Date(Date.now() - i * 43200000).toISOString(),
            nso_code: 'IN',
            termination_ips: sampleTerminationIPs[i % 3],
            termination_credentials: sampleCredentials[i % 3],
            origination_uris: sampleOriginationURIs[i % 3],
        });
    }
    return trunks;
};

if (process.env.NODE_ENV === 'development') {
    console.log('ExoTrunk Mock Responses Loaded - UAT Mode');
    console.log('Current Scenarios:', MOCK_SCENARIOS);
    
    addMockHandler(async (config, next) => {
        const { url, method, data } = config;
        
        // ============================================
        // TRUNK LIST API
        // ============================================
        if (url === '/api/exotrunk/list' && method === 'get') {
            await delay(MOCK_DELAY);
            
            if (MOCK_SCENARIOS.LIST_TRUNKS === 'empty') {
                return {
                    status: 200,
                    data: {
                        code: 200,
                        message: 'OK',
                        body: { trunks: [], pagination: { page_size: 50, offset: 0 } }
                    }
                };
            }
            
            const trunkCount = MOCK_SCENARIOS.LIST_TRUNKS === 'large' ? 100 : 5;
            return {
                status: 200,
                data: {
                    code: 200,
                    message: 'OK',
                    body: {
                        trunks: generateTrunks(trunkCount),
                        pagination: { page_size: 50, offset: 0, total: trunkCount }
                    }
                }
            };
        }
        
        // ============================================
        // CREATE TRUNK API
        // ============================================
        if (url === '/api/exotrunk' && method === 'post') {
            await delay(2000); // Longer delay for creation
            
            if (MOCK_SCENARIOS.CREATE_TRUNK === 'validation_error') {
                return {
                    status: 400,
                    data: {
                        code: 400,
                        message: 'Validation failed',
                        error: 'ERR_INVALID_TRUNK_NAME',
                        details: 'Trunk name must be 3-16 alphanumeric characters'
                    }
                };
            }
            
            if (MOCK_SCENARIOS.CREATE_TRUNK === 'error') {
                return {
                    status: 500,
                    data: {
                        code: 500,
                        message: 'Failed to create trunk',
                        error: 'ERR_API_FAILURE',
                        requestId: `req_${Date.now()}`
                    }
                };
            }
            
            return {
                status: 201,
                data: {
                    code: 201,
                    message: 'Trunk created successfully',
                    body: {
                        id: `trunk_${Date.now()}`,
                        trunk_name: data?.trunk_name || 'NewTrunk',
                        status: 'active',
                        date_created: new Date().toISOString(),
                        nso_code: data?.nso_code || 'IN'
                    }
                }
            };
        }
        
        // ============================================
        // TRUNK DETAILS API
        // ============================================
        if (url.match(/^\/api\/exotrunk\/[^/]+$/) && method === 'get') {
            await delay(MOCK_DELAY);
            const trunkSid = url.split('/').pop();
            
            if (MOCK_SCENARIOS.TRUNK_DETAILS === 'not_found') {
                return {
                    status: 404,
                    data: {
                        code: 404,
                        message: 'Trunk not found',
                        error: 'ERR_TRUNK_NOT_FOUND'
                    }
                };
            }
            
            return {
                status: 200,
                data: {
                    code: 200,
                    message: 'OK',
                    body: {
                        id: trunkSid,
                        trunk_name: 'Production Sales Trunk',
                        status: 'active',
                        domain_name: 'Exotel.pstn.exotel.com',
                        auth_type: 'IP-WHITELIST',
                        date_created: '2024-01-15T10:30:00Z',
                        date_updated: '2024-01-20T14:45:00Z',
                        nso_code: 'IN',
                        registration_enabled: 'enabled',
                        edge_preference: 'Mumbai',
                        secure_trunking: 'enabled'
                    }
                }
            };
        }
        
        // ============================================
        // DELETE TRUNK API
        // ============================================
        if (url.match(/^\/api\/exotrunk\/[^/]+$/) && method === 'delete') {
            await delay(MOCK_DELAY);
            return {
                status: 200,
                data: {
                    code: 200,
                    message: 'Trunk deleted successfully'
                }
            };
        }
        
        // ============================================
        // PHONE NUMBERS APIs
        // ============================================
        if (url.match(/\/phone-numbers$/) && method === 'get') {
            await delay(MOCK_DELAY);
            return {
                status: 200,
                data: {
                    code: 200,
                    body: {
                        phone_numbers: [
                            { id: 'pn1', phone_number: '+91-8068912345', mode: 'pstn', date_created: '2024-01-15T10:30:00Z' },
                            { id: 'pn2', phone_number: '+91-8068912346', mode: 'flow', date_created: '2024-01-16T11:00:00Z' },
                            { id: 'pn3', phone_number: '+91-8068912347', mode: 'pstn', date_created: '2024-01-17T09:15:00Z' }
                        ]
                    }
                }
            };
        }
        
        if (url.match(/\/phone-numbers$/) && method === 'post') {
            await delay(MOCK_DELAY);
            if (MOCK_SCENARIOS.PHONE_NUMBERS === 'error') {
                return { status: 400, data: { code: 400, message: 'Invalid phone number format', error: 'ERR_INVALID_PHONE' } };
            }
            return {
                status: 201,
                data: { code: 201, message: 'Phone number attached successfully', body: { id: `pn_${Date.now()}`, ...data } }
            };
        }
        
        if (url.match(/\/phone-numbers\/[^/]+$/) && method === 'put') {
            await delay(MOCK_DELAY);
            return { status: 200, data: { code: 200, message: 'Phone number routing updated' } };
        }
        
        if (url.match(/\/phone-numbers\/[^/]+$/) && method === 'delete') {
            await delay(MOCK_DELAY);
            return { status: 200, data: { code: 200, message: 'Phone number detached' } };
        }
        
        // ============================================
        // WHITELISTED IPs APIs
        // ============================================
        if (url.match(/\/whitelisted-ips$/) && method === 'get') {
            await delay(MOCK_DELAY);
            return {
                status: 200,
                data: {
                    code: 200,
                    body: {
                        whitelisted_ips: [
                            { data: { ip: '203.0.113.10', mask: '32', friendly_name: 'Office Mumbai', date_created: '2024-01-15T10:30:00Z' } },
                            { data: { ip: '203.0.113.11', mask: '32', friendly_name: 'Office Delhi', date_created: '2024-01-16T11:00:00Z' } },
                            { data: { ip: '198.51.100.50', mask: '24', friendly_name: 'VPN Range', date_created: '2024-01-17T09:15:00Z' } }
                        ]
                    }
                }
            };
        }
        
        if (url.match(/\/whitelisted-ips$/) && method === 'post') {
            await delay(MOCK_DELAY);
            if (MOCK_SCENARIOS.WHITELISTED_IPS === 'error') {
                return { status: 400, data: { code: 400, message: 'Invalid IP format', error: 'ERR_INVALID_IP' } };
            }
            return { status: 201, data: { code: 201, message: 'IP whitelisted successfully' } };
        }
        
        if (url.match(/\/whitelisted-ips$/) && method === 'delete') {
            await delay(MOCK_DELAY);
            return { status: 200, data: { code: 200, message: 'IP removed from whitelist' } };
        }
        
        // ============================================
        // DESTINATION URIs APIs
        // ============================================
        if (url.match(/\/destination-uris$/) && method === 'get') {
            await delay(MOCK_DELAY);
            return {
                status: 200,
                data: {
                    code: 200,
                    body: {
                        destination_uris: [
                            { destination: 'sip:192.168.1.100:5060', transport: 'UDP' },
                            { destination: 'sip:192.168.1.101:5060;transport=tcp', transport: 'TCP' },
                            { destination: 'sips:192.168.1.102:5061;transport=tls', transport: 'TLS' }
                        ]
                    }
                }
            };
        }
        
        if (url.match(/\/destination-uris$/) && method === 'post') {
            await delay(MOCK_DELAY);
            if (MOCK_SCENARIOS.DESTINATION_URIS === 'error') {
                return { status: 400, data: { code: 400, message: 'Invalid URI format', error: 'ERR_INVALID_URI' } };
            }
            return { status: 201, data: { code: 201, message: 'Destination URI added' } };
        }
        
        if (url.match(/\/destination-uris$/) && method === 'delete') {
            await delay(MOCK_DELAY);
            return { status: 200, data: { code: 200, message: 'Destination URI removed' } };
        }
        
        // ============================================
        // TRUNK SETTINGS APIs
        // ============================================
        if (url.match(/\/settings$/) && method === 'get') {
            await delay(MOCK_DELAY);
            return {
                status: 200,
                data: {
                    code: 200,
                    body: {
                        settings: [
                            { name: 'trunk_external_alias', value: '+912247790125' },
                            { name: 'dtmf_mode', value: 'rfc2833' },
                            { name: 'max_channels', value: '100' }
                        ]
                    }
                }
            };
        }
        
        if (url.match(/\/settings$/) && method === 'post') {
            await delay(MOCK_DELAY);
            return { status: 200, data: { code: 200, message: 'Setting updated' } };
        }
        
        if (url.match(/\/settings$/) && method === 'delete') {
            await delay(MOCK_DELAY);
            return { status: 200, data: { code: 200, message: 'Setting deleted' } };
        }
        
        // ============================================
        // TRUNK CREDENTIALS API
        // ============================================
        if (url.match(/\/credentials$/) && method === 'get') {
            await delay(MOCK_DELAY);
            return {
                status: 200,
                data: {
                    code: 200,
                    body: {
                        credentials: [
                            {
                                id: 'cred_001',
                                user_name: 'trunk_user_abc123',
                                friendly_name: 'ElevenLabs Integration',
                                date_created: '2025-12-30T12:40:13Z',
                                trunk_sid: 'trsgp1ff1bc5a4ec027ea3b219cb'
                            }
                        ]
                    }
                }
            };
        }
        
        if (url.match(/\/credentials$/) && method === 'post') {
            await delay(MOCK_DELAY);
            const reqData = typeof data === 'string' ? JSON.parse(data) : data;
            return {
                status: 200,
                data: {
                    request_id: `req_${Date.now()}`,
                    method: 'POST',
                    http_code: 200,
                    response: {
                        code: 200,
                        error_data: null,
                        status: 'success',
                        data: {
                            id: `cred_${Date.now()}`,
                            user_name: reqData?.user_name || 'generated_user',
                            friendly_name: reqData?.friendly_name || 'API Generated',
                            date_created: new Date().toISOString(),
                            date_updated: new Date().toISOString(),
                            trunk_sid: url.split('/')[3] || 'trunk_mock'
                        }
                    }
                }
            };
        }
        
        if (url.match(/\/credentials\/[^/]+$/) && method === 'delete') {
            await delay(MOCK_DELAY);
            return {
                status: 200,
                data: {
                    code: 200,
                    message: 'Credentials deleted successfully'
                }
            };
        }
        
        // ============================================
        // EXOPHONES (Available DIDs) API
        // ============================================
        if (url.match(/\/exophones/) && method === 'get') {
            await delay(MOCK_DELAY);
            return {
                status: 200,
                data: {
                    ExoPhones: [
                        { PhoneNumberSid: 'ex1', IncomingPhoneNumber: '+91-8068912345', Capabilities: { voice: true } },
                        { PhoneNumberSid: 'ex2', IncomingPhoneNumber: '+91-8068912346', Capabilities: { voice: true } },
                        { PhoneNumberSid: 'ex3', IncomingPhoneNumber: '+91-8068912347', Capabilities: { voice: true } },
                        { PhoneNumberSid: 'ex4', IncomingPhoneNumber: '+91-8068912348', Capabilities: { voice: true } },
                        { PhoneNumberSid: 'ex5', IncomingPhoneNumber: '+91-8068912349', Capabilities: { voice: true } }
                    ]
                }
            };
        }
        
        // Pass through to real API if no mock matches
        return next();
    });
}
