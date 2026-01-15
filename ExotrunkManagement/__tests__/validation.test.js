/**
 * ExoTrunk Validation Tests
 * Unit tests for form validation logic
 */

import { validateExotrunkForm, validateIPv4, validateFQDN, validatePort } from '../CreateExotrunk/validation';

// ============================================
// Network Validation Tests
// ============================================

describe('validateIPv4', () => {
    test('validates correct IPv4 addresses', () => {
        expect(validateIPv4('192.168.1.1')).toBe(true);
        expect(validateIPv4('10.0.0.1')).toBe(true);
        expect(validateIPv4('255.255.255.255')).toBe(true);
        expect(validateIPv4('0.0.0.0')).toBe(true);
        expect(validateIPv4('172.16.0.1')).toBe(true);
    });

    test('rejects invalid IPv4 addresses', () => {
        expect(validateIPv4('256.1.1.1')).toBe(false);
        expect(validateIPv4('192.168.1')).toBe(false);
        expect(validateIPv4('192.168.1.1.1')).toBe(false);
        expect(validateIPv4('abc.def.ghi.jkl')).toBe(false);
        expect(validateIPv4('')).toBe(false);
        expect(validateIPv4(null)).toBe(false);
        expect(validateIPv4(undefined)).toBe(false);
    });

    test('handles edge cases', () => {
        expect(validateIPv4('192.168.1.1 ')).toBe(false); // trailing space
        expect(validateIPv4(' 192.168.1.1')).toBe(false); // leading space
        expect(validateIPv4('192.168.01.1')).toBe(true); // leading zero
    });
});

describe('validateFQDN', () => {
    test('validates correct FQDNs', () => {
        expect(validateFQDN('example.com')).toBe(true);
        expect(validateFQDN('sbc.example.com')).toBe(true);
        expect(validateFQDN('my-server.example.co.uk')).toBe(true);
        expect(validateFQDN('server1.internal.example.com')).toBe(true);
    });

    test('rejects invalid FQDNs', () => {
        expect(validateFQDN('example')).toBe(false); // no TLD
        expect(validateFQDN('192.168.1.1')).toBe(false); // IP address
        expect(validateFQDN('example..com')).toBe(false); // double dot
        expect(validateFQDN('')).toBe(false);
        expect(validateFQDN(null)).toBe(false);
    });
});

describe('validatePort', () => {
    test('validates correct ports', () => {
        expect(validatePort(80)).toBe(true);
        expect(validatePort(443)).toBe(true);
        expect(validatePort(5060)).toBe(true);
        expect(validatePort(1)).toBe(true);
        expect(validatePort(65535)).toBe(true);
        expect(validatePort('5060')).toBe(true); // string
    });

    test('rejects invalid ports', () => {
        expect(validatePort(0)).toBe(false);
        expect(validatePort(-1)).toBe(false);
        expect(validatePort(65536)).toBe(false);
        expect(validatePort('abc')).toBe(false);
        expect(validatePort(null)).toBe(false);
        expect(validatePort(undefined)).toBe(false);
    });
});

// ============================================
// Form Validation Tests
// ============================================

describe('validateExotrunkForm', () => {
    const validFormData = {
        trunk_name: 'my_trunk',
        mobile_did: '08044556688',
        routing_mode: 'pstn',
        ip: '192.168.1.1',
        mask: 32,
        transport: 'tcp',
        destination_ip: '10.0.0.1',
        destination_port: '5060',
    };

    test('passes with valid data', () => {
        const errors = validateExotrunkForm(validFormData);
        expect(Object.keys(errors)).toHaveLength(0);
    });

    // Trunk Name Validation
    describe('trunk_name validation', () => {
        test('requires trunk name', () => {
            const errors = validateExotrunkForm({ ...validFormData, trunk_name: '' });
            expect(errors.trunk_name).toBeDefined();
        });

        test('rejects trunk name over 16 characters', () => {
            const errors = validateExotrunkForm({ 
                ...validFormData, 
                trunk_name: 'this_is_too_long_name' 
            });
            expect(errors.trunk_name).toContain('16 characters');
        });

        test('rejects trunk name with special characters', () => {
            const errors = validateExotrunkForm({ 
                ...validFormData, 
                trunk_name: 'trunk@123' 
            });
            expect(errors.trunk_name).toContain('alphanumeric');
        });

        test('accepts valid trunk names', () => {
            const validNames = ['trunk1', 'my_trunk', 'MyTrunk123', 'a'];
            validNames.forEach(name => {
                const errors = validateExotrunkForm({ ...validFormData, trunk_name: name });
                expect(errors.trunk_name).toBeUndefined();
            });
        });
    });

    // Exophone Validation
    describe('mobile_did validation', () => {
        test('requires exophone', () => {
            const errors = validateExotrunkForm({ ...validFormData, mobile_did: '' });
            expect(errors.mobile_did).toBeDefined();
        });

        test('passes with valid exophone', () => {
            const errors = validateExotrunkForm({ ...validFormData, mobile_did: '08044556688' });
            expect(errors.mobile_did).toBeUndefined();
        });
    });

    // IP Validation
    describe('ip validation', () => {
        test('passes with valid IP', () => {
            const errors = validateExotrunkForm({ ...validFormData, ip: '192.168.1.1' });
            expect(errors.ip).toBeUndefined();
        });

        test('rejects invalid IP', () => {
            const errors = validateExotrunkForm({ ...validFormData, ip: '999.999.999.999' });
            expect(errors.ip).toBeDefined();
        });

        test('allows empty IP (optional field)', () => {
            const errors = validateExotrunkForm({ ...validFormData, ip: '' });
            expect(errors.ip).toBeUndefined();
        });
    });

    // Mask Validation
    describe('mask validation', () => {
        test('passes with valid mask', () => {
            [16, 24, 32].forEach(mask => {
                const errors = validateExotrunkForm({ ...validFormData, mask });
                expect(errors.mask).toBeUndefined();
            });
        });

        test('rejects mask below 16', () => {
            const errors = validateExotrunkForm({ ...validFormData, mask: 15 });
            expect(errors.mask).toBeDefined();
        });

        test('rejects mask above 32', () => {
            const errors = validateExotrunkForm({ ...validFormData, mask: 33 });
            expect(errors.mask).toBeDefined();
        });
    });

    // Destination IP Validation
    describe('destination_ip validation', () => {
        test('accepts valid IP', () => {
            const errors = validateExotrunkForm({ ...validFormData, destination_ip: '10.0.0.1' });
            expect(errors.destination_ip).toBeUndefined();
        });

        test('accepts valid FQDN', () => {
            const errors = validateExotrunkForm({ 
                ...validFormData, 
                destination_ip: 'sbc.example.com',
                destination_port: '' // FQDN doesn't require port
            });
            expect(errors.destination_ip).toBeUndefined();
        });

        test('rejects invalid destination', () => {
            const errors = validateExotrunkForm({ ...validFormData, destination_ip: 'invalid' });
            expect(errors.destination_ip).toBeDefined();
        });
    });

    // Destination Port Validation
    describe('destination_port validation', () => {
        test('requires port when IP is provided', () => {
            const errors = validateExotrunkForm({ 
                ...validFormData, 
                destination_ip: '10.0.0.1',
                destination_port: '' 
            });
            expect(errors.destination_port).toBeDefined();
        });

        test('rejects invalid port', () => {
            const errors = validateExotrunkForm({ ...validFormData, destination_port: '99999' });
            expect(errors.destination_port).toBeDefined();
        });

        test('passes with valid port', () => {
            const errors = validateExotrunkForm({ ...validFormData, destination_port: '5060' });
            expect(errors.destination_port).toBeUndefined();
        });
    });
});

