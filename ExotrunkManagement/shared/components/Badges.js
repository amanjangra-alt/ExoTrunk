import React, { memo } from 'react';
import { Tag } from 'antd';

// Routing mode configuration
const ROUTING_MODES = {
    pstn: { label: 'PSTN', color: '#1565C0', bg: '#E3F2FD' },
    flow: { label: 'Flow', color: '#7B1FA2', bg: '#F3E5F5' },
};

// HTTP method colors for API documentation
const METHOD_COLORS = {
    GET: 'method-get',
    POST: 'method-post',
    PUT: 'method-put',
    DELETE: 'method-delete',
    PATCH: 'method-patch',
};

/**
 * Routing mode badge (PSTN/Flow)
 */
export const RoutingBadge = memo(({ mode }) => {
    const cfg = ROUTING_MODES[mode?.toLowerCase()] || ROUTING_MODES.pstn;
    return (
        <Tag 
            style={{ 
                backgroundColor: cfg.bg, 
                color: cfg.color, 
                border: 'none', 
                fontWeight: 500 
            }}
        >
            {cfg.label}
        </Tag>
    );
});
RoutingBadge.displayName = 'RoutingBadge';

/**
 * Status badge (Active/Inactive)
 */
export const StatusBadge = memo(({ status }) => (
    <Tag color={status === 'active' ? 'success' : status === 'inactive' ? 'error' : 'default'}>
        {status === 'active' ? 'Active' : status === 'inactive' ? 'Inactive' : status || 'Unknown'}
    </Tag>
));
StatusBadge.displayName = 'StatusBadge';

/**
 * HTTP Method badge for API documentation
 */
export const MethodBadge = memo(({ method }) => (
    <span className={`method-badge ${METHOD_COLORS[method?.toUpperCase()] || 'method-default'}`}>
        {method?.toUpperCase()}
    </span>
));
MethodBadge.displayName = 'MethodBadge';

/**
 * HTTP Status badge
 */
export const HttpStatusBadge = memo(({ status }) => {
    const getClass = (s) => {
        if (s >= 500) return 'status-500';
        if (s >= 400) return 'status-400';
        if (s >= 200) return 'status-200';
        return 'status-default';
    };
    return <span className={`status-badge ${getClass(status)}`}>{status}</span>;
});
HttpStatusBadge.displayName = 'HttpStatusBadge';

/**
 * Transport protocol badge
 */
export const TransportBadge = memo(({ transport }) => {
    const colors = { TCP: 'blue', TLS: 'green', UDP: 'orange', FQDN: 'purple' };
    return <Tag color={colors[transport?.toUpperCase()] || 'default'}>{transport?.toUpperCase()}</Tag>;
});
TransportBadge.displayName = 'TransportBadge';

/**
 * Region type badge (Cloud/Data Center)
 */
export const RegionTypeBadge = memo(({ type }) => (
    <Tag color={type === 'Cloud' ? 'blue' : 'green'}>{type}</Tag>
));
RegionTypeBadge.displayName = 'RegionTypeBadge';

export default {
    RoutingBadge,
    StatusBadge,
    MethodBadge,
    HttpStatusBadge,
    TransportBadge,
    RegionTypeBadge,
};

