// Regex patterns for network validation
export const IPV4_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
export const FQDN_REGEX = /^(?:(?!-)[A-Za-z0-9-]{1,63}(?<!-)\.)+[A-Za-z]{2,}$/;

export const validateIPv4 = (ip) => {
    return IPV4_REGEX.test(ip);
};

export const validateFQDN = (fqdn) => {
    return FQDN_REGEX.test(fqdn);
};

export const validatePort = (port) => {
    const portNum = parseInt(port);
    return !isNaN(portNum) && portNum >= 1 && portNum <= 65535;
};

export const validateSubnetMask = (mask) => {
    const maskNum = parseInt(mask);
    return !isNaN(maskNum) && maskNum >= 16 && maskNum <= 32;
};
