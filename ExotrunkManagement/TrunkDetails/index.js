import React, { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader, HeaderTitle } from '@exotel/uinix';
import { Alert, Button, Modal, Input, Select, Popconfirm, Tooltip, Tabs, Tag, Collapse, Card, Switch, Form, Divider } from 'antd';
import { EditIcon, DeleteIcon, RefreshIcon, BackIcon, AddIcon, InfoIcon, CopyIcon } from '@exotel/iconix';
import { openNotification, setPageTitle } from '@aesthetics/utils';

// Shared imports
import { CopyValue, DataList, RoutingBadge, StatusBadge, ErrorBoundary, TrunkDetailsSkeleton } from '../shared/components';
import { useModal, useFetch } from '../shared/hooks';
import { REGIONS, DOCS, getDocUrl, PAGE_DESCRIPTIONS, FIELD_TOOLTIPS } from '../shared/constants';
import exotrunkService from '../services/exotrunkService';

import './styles.scss';

const { Option } = Select;
const { Panel } = Collapse;

const TRANSPORT_PROTOCOLS = ['TCP', 'TLS', 'UDP'];

// ================================
// DUMMY DATA FOR DEVELOPMENT
// ================================
const DUMMY_CREDENTIALS = [
    {
        id: 'cred-001',
        user_name: 'elevenlabs_user',
        friendly_name: 'ElevenLabs Integration',
        date_created: '2025-12-30T12:40:13Z',
        trunk_sid: 'trsgp1ff1bc5a4ec027ea3b219cb'
    }
];

const DUMMY_PHONE_NUMBERS = [
    { id: 'pn-001', phone_number: '+918044656967', mode: 'pstn', date_created: '2025-12-28T10:00:00Z' },
    { id: 'pn-002', phone_number: '+919386007292', mode: 'flow', date_created: '2025-12-29T14:30:00Z' },
];

const DUMMY_DESTINATION_URIS = [
    { destination: 'sip:sip.rtc.elevenlabs.io:5060;transport=tcp', ip: 'sip.rtc.elevenlabs.io', port: '5060', transport: 'TCP' },
    { destination: 'sip:192.168.1.100:5060;transport=tls', ip: '192.168.1.100', port: '5060', transport: 'TLS' },
];

const DUMMY_WHITELISTED_IPS = [
    { ip: '129.154.231.198', mask: 32 },
    { ip: '13.201.196.184', mask: 32 },
    { ip: '13.126.162.13', mask: 32 },
    { ip: '125.18.69.174', mask: 32 },
];

// Enhanced tooltip content renderer
const TooltipContent = ({ tooltip }) => {
    if (!tooltip) return null;
    if (typeof tooltip === 'string') return tooltip;
    
        return (
        <div className="field-tooltip-content">
            {tooltip.title && <strong className="tooltip-title">{tooltip.title}</strong>}
            {tooltip.description && <p className="tooltip-desc">{tooltip.description}</p>}
            {tooltip.usage && <p className="tooltip-usage"><strong>Usage:</strong> {tooltip.usage}</p>}
            {tooltip.format && <p className="tooltip-format"><strong>Format:</strong> {tooltip.format}</p>}
        </div>
    );
};

// Info icon with tooltip for field labels
const FieldInfo = ({ fieldKey }) => {
    const tooltip = FIELD_TOOLTIPS[fieldKey];
    if (!tooltip) return null;
    
        return (
        <Tooltip 
            title={<TooltipContent tooltip={tooltip} />}
            placement="top"
            overlayStyle={{ maxWidth: 350 }}
        >
            <span className="field-info-icon">
                <InfoIcon width={12} height={12} color="#1890ff" />
            </span>
        </Tooltip>
    );
};

// ================================
// TAB COMPONENTS
// ================================

// Overview Tab - Enhanced with Termination/Origination summary
const OverviewTab = memo(({ trunk, ips, uris, credentials, phones, onEditAlias }) => {
    // Build Termination URL (SIP INVITE to trunk)
    const terminationUrl = trunk.domain_name ? 
        `sip:<number>@${trunk.domain_name}` : 'Not configured';
    
    // Get primary Origination URI
    const primaryUri = uris && uris.length > 0 ? uris[0].destination : 'Not configured';
    
    // Determine Termination Type
    const hasIPs = ips && ips.length > 0;
    const hasCreds = credentials && credentials.length > 0;
    let terminationType = 'Not configured';
    if (hasIPs && hasCreds) {
        terminationType = 'IP Allowlist + Credentials';
    } else if (hasIPs) {
        terminationType = 'IP Allowlist Only';
    } else if (hasCreds) {
        terminationType = 'Credentials Only';
    }
    
        return (
        <div className="tab-content overview-tab">
            <p className="tab-description">
                View the configuration summary of your SIP trunk including termination, origination, and connectivity details.
            </p>
            
            {/* Basic Information */}
            <Card title="Basic Information" className="config-card overview-card">
                <div className="info-grid">
                    <div className="info-row">
                        <span className="info-label">Trunk Name <FieldInfo fieldKey="trunk_name" /></span>
                        <span className="info-value">{trunk.trunk_name}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Trunk SID <FieldInfo fieldKey="trunk_sid" /></span>
                        <CopyValue value={trunk.id} />
                    </div>
                    <div className="info-row">
                        <span className="info-label">Domain <FieldInfo fieldKey="domain_name" /></span>
                        <CopyValue value={trunk.domain_name} />
                    </div>
                    <div className="info-row">
                        <span className="info-label">Alias <FieldInfo fieldKey="alias" /></span>
                        <span className="info-value">
                            {trunk.alias || '-'}
                            <Tooltip title="Edit"><Button type="text" size="small" icon={<EditIcon width={12} height={12} color="#666" />} onClick={onEditAlias} /></Tooltip>
            </span>
            </div>
                    <div className="info-row">
                        <span className="info-label">Status</span>
                        <StatusBadge status={trunk.status || 'active'} />
        </div>
                    <div className="info-row">
                        <span className="info-label">Created</span>
                        <span className="info-value">
                            {trunk.date_created ? new Date(trunk.date_created).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'}
                        </span>
                    </div>
                </div>
            </Card>

            {/* Termination Configuration Summary */}
            <Card title="Termination Configuration (Inbound)" className="config-card overview-card termination-summary">
                <div className="config-summary-grid">
                    <div className="summary-item">
                        <div className="summary-label">Termination URL</div>
                        <div className="summary-value uri-box">
                            <CopyValue value={terminationUrl} monospace />
                        </div>
                        <div className="summary-help">SIP endpoint address for incoming calls to this trunk</div>
                        </div>
                    <div className="summary-item">
                        <div className="summary-label">Authentication Type</div>
                        <div className="summary-value">
                            <Tag color={hasIPs || hasCreds ? 'green' : 'orange'}>{terminationType}</Tag>
                        </div>
                        <div className="summary-help">How inbound SIP traffic is authenticated</div>
                        </div>
                    <div className="summary-item">
                        <div className="summary-label">Allowlisted IPs</div>
                        <div className="summary-value">
                            {hasIPs ? (
                                <span className="ip-count">
                                    <Tag color="blue">{ips.length} IP{ips.length !== 1 ? 's' : ''}</Tag>
                                    {ips.slice(0, 3).map((ip, i) => (
                                        <Tag key={i}>{ip.ip}/{ip.mask || 32}</Tag>
                                    ))}
                                    {ips.length > 3 && <Tag>+{ips.length - 3} more</Tag>}
                                </span>
                            ) : <Tag color="orange">None</Tag>}
                        </div>
                    </div>
                    <div className="summary-item">
                        <div className="summary-label">SIP Credentials</div>
                        <div className="summary-value">
                            {hasCreds ? (
                                <Tag color="green">{credentials.length} credential{credentials.length !== 1 ? 's' : ''}</Tag>
                            ) : <Tag color="orange">None</Tag>}
                        </div>
                    </div>
                        </div>
            </Card>

            {/* Origination Configuration Summary */}
            <Card title="Origination Configuration (Outbound)" className="config-card overview-card origination-summary">
                <div className="config-summary-grid">
                    <div className="summary-item">
                        <div className="summary-label">Primary Origination URI</div>
                        <div className="summary-value uri-box">
                            <CopyValue value={primaryUri} monospace />
                        </div>
                        <div className="summary-help">Where outbound calls are routed to</div>
                        </div>
                    <div className="summary-item">
                        <div className="summary-label">Total Destinations</div>
                        <div className="summary-value">
                            <Tag color={uris && uris.length > 0 ? 'green' : 'orange'}>
                                {uris ? uris.length : 0} destination{uris?.length !== 1 ? 's' : ''}
                            </Tag>
                        </div>
                        </div>
                    {uris && uris.length > 0 && (
                        <div className="summary-item">
                            <div className="summary-label">Transports Used</div>
                            <div className="summary-value">
                                {[...new Set(uris.map(u => u.transport || 'TCP'))].map((t, i) => (
                                    <Tag key={i} color={t === 'TLS' ? 'green' : t === 'TCP' ? 'blue' : 'purple'}>{t}</Tag>
                                ))}
                        </div>
                        </div>
                    )}
                        </div>
            </Card>

            {/* Phone Numbers Summary */}
            <Card title="Phone Numbers (DIDs)" className="config-card overview-card">
                <div className="config-summary-grid">
                    <div className="summary-item">
                        <div className="summary-label">Attached Numbers</div>
                        <div className="summary-value">
                            <Tag color={phones && phones.length > 0 ? 'green' : 'orange'}>
                                {phones ? phones.length : 0} DID{phones?.length !== 1 ? 's' : ''}
                            </Tag>
                        </div>
                                                </div>
                    {phones && phones.length > 0 && (
                        <>
                            <div className="summary-item">
                                <div className="summary-label">PSTN Mode</div>
                                <div className="summary-value">
                                    <Tag color="blue">{phones.filter(p => p.mode === 'pstn' || !p.mode).length} numbers</Tag>
                                </div>
                            </div>
                            <div className="summary-item">
                                <div className="summary-label">Flow Mode</div>
                                <div className="summary-value">
                                    <Tag color="purple">{phones.filter(p => p.mode === 'flow').length} numbers</Tag>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </Card>
        </div>
    );
});

// Termination Tab - IP Allowlist + Credentials
const TerminationTab = memo(({ ips, credentials, onAddIP, onDeleteIP, onGenerateCredentials, onDeleteCredential }) => (
    <div className="tab-content termination-tab">
        <p className="tab-description">
            <strong>Termination</strong> controls how inbound calls are authenticated. You can use IP Allowlisting, 
            Credential-based authentication (Username/Password), or both for enhanced security.
        </p>
        
        {/* IP Allowlist Section */}
        <Card title="IP Allowlist" className="config-card" extra={
            <Button type="primary" size="small" icon={<AddIcon width={12} height={12} color="#fff" />} onClick={onAddIP}>
                Add IP
            </Button>
        }>
            <p className="section-description">
                Allow inbound SIP traffic only from specific IP addresses. Add your PBX, SBC, or provider IPs here.
            </p>
            <DataList
                items={ips}
                columns={[
                    { key: 'ip', title: 'IP Address', render: (ip) => <CopyValue value={ip.ip} inline /> },
                    { key: 'mask', title: 'Subnet Mask', render: (ip) => <Tag>/{ip.mask || 32}</Tag> },
                    { key: 'actions', title: 'Actions', render: (ip) => (
                        <Popconfirm title="Remove this IP?" onConfirm={() => onDeleteIP(ip)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
                            <Tooltip title="Remove"><Button type="text" size="small" danger icon={<DeleteIcon width={12} height={12} color="#ff4d4f" />} /></Tooltip>
                        </Popconfirm>
                    )}
                ]}
                emptyText="No IPs allowlisted. Add IPs to enable IP-based authentication."
            />
        </Card>

        <Divider />

        {/* Credentials Section */}
        <Card title="SIP Credentials" className="config-card" extra={
            <Button type="primary" size="small" icon={<AddIcon width={12} height={12} color="#fff" />} onClick={onGenerateCredentials}>
                Generate Credentials
            </Button>
        }>
            <p className="section-description">
                Generate username/password for SIP authentication. Use this when your provider requires credential-based auth.
            </p>
            <DataList
                items={credentials}
                columns={[
                    { key: 'user_name', title: 'Username', render: (c) => <CopyValue value={c.user_name} inline /> },
                    { key: 'friendly_name', title: 'Friendly Name', render: (c) => c.friendly_name || '-' },
                    { key: 'date_created', title: 'Created', render: (c) => new Date(c.date_created).toLocaleDateString() },
                    { key: 'actions', title: 'Actions', render: (c) => (
                        <Popconfirm title="Delete credentials?" onConfirm={() => onDeleteCredential(c)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
                            <Tooltip title="Delete"><Button type="text" size="small" danger icon={<DeleteIcon width={12} height={12} color="#ff4d4f" />} /></Tooltip>
                        </Popconfirm>
                    )}
                ]}
                emptyText="No credentials generated. Generate credentials for authentication."
            />
        </Card>
    </div>
));

// Origination Tab - Destination URIs
const OriginationTab = memo(({ uris, onAdd, onDelete }) => (
    <div className="tab-content origination-tab">
        <p className="tab-description">
            <strong>Origination</strong> defines where outbound calls are routed. Configure your destination endpoints 
            (FQDN or IP), transport protocol (TCP, TLS, UDP), and port.
        </p>
        
        <Card title="Destination URIs" className="config-card" extra={
            <Button type="primary" size="small" icon={<AddIcon width={12} height={12} color="#fff" />} onClick={onAdd}>
                Add Destination
            </Button>
        }>
            <p className="section-description">
                Add destination URIs for outbound call routing. These are the endpoints where Exotel sends calls.
            </p>
            <DataList
                items={uris}
                columns={[
                    { key: 'ip', title: 'Destination (FQDN/IP)', render: (u) => <CopyValue value={u.ip} inline /> },
                    { key: 'port', title: 'Port', render: (u) => <Tag>{u.port || '5060'}</Tag> },
                    { key: 'transport', title: 'Transport', render: (u) => (
                        <Tag color={u.transport === 'TLS' ? 'green' : u.transport === 'TCP' ? 'blue' : 'purple'}>
                            {u.transport || 'TCP'}
                        </Tag>
                    ) },
                    { key: 'uri', title: 'Full URI', render: (u) => <CopyValue value={u.destination} inline monospace /> },
                    { key: 'actions', title: 'Actions', render: (u) => (
                        <Popconfirm title="Remove this destination?" onConfirm={() => onDelete(u)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
                            <Tooltip title="Remove"><Button type="text" size="small" danger icon={<DeleteIcon width={12} height={12} color="#ff4d4f" />} /></Tooltip>
                        </Popconfirm>
                    )}
                ]}
                emptyText="No destination URIs configured. Add destinations for outbound routing."
            />
        </Card>
    </div>
));

// Phone Numbers Tab
const PhoneNumbersTab = memo(({ phones, onAttach, onEdit, onDetach }) => (
    <div className="tab-content phone-numbers-tab">
        <p className="tab-description">
            Attach phone numbers (DIDs) to this trunk. Configure each number as <strong>PSTN</strong> (default, 
            for direct SIP routing) or <strong>Flow</strong> (for IVR/call flow processing).
        </p>
        
        <Card title="Attached DIDs" className="config-card" extra={
            <Button type="primary" size="small" icon={<AddIcon width={12} height={12} color="#fff" />} onClick={onAttach}>
                Attach Number
            </Button>
        }>
            <Alert 
                type="info" 
                message="PSTN is the default mode for direct SIP routing. Use Flow mode when you need IVR or call processing."
                style={{ marginBottom: 16 }}
                showIcon
            />
            <DataList
                items={phones}
                columns={[
                    { key: 'number', title: 'Phone Number', render: (p) => <CopyValue value={p.phone_number} inline /> },
                    { key: 'mode', title: 'Mode', render: (p) => (
                        <Tag color={p.mode === 'pstn' ? 'blue' : 'green'}>
                            {p.mode?.toUpperCase() || 'PSTN'}
                        </Tag>
                    ) },
                    { key: 'date', title: 'Attached', render: (p) => p.date_created ? new Date(p.date_created).toLocaleDateString() : '-' },
                    { key: 'actions', title: 'Actions', render: (p) => (
                        <>
                            <Tooltip title="Change Mode"><Button type="text" size="small" icon={<EditIcon width={12} height={12} color="#666" />} onClick={() => onEdit(p)} /></Tooltip>
                            <Popconfirm title="Detach this number?" onConfirm={() => onDetach(p)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
                                <Tooltip title="Detach"><Button type="text" size="small" danger icon={<DeleteIcon width={12} height={12} color="#ff4d4f" />} /></Tooltip>
                            </Popconfirm>
                        </>
                    )}
                ]}
                emptyText="No phone numbers attached. Attach DIDs to enable inbound/outbound calls."
            />
        </Card>
    </div>
));

// Config Reference Tab
const ConfigReferenceTab = memo(() => (
    <div className="tab-content config-reference">
        <p className="tab-description">
            Reference documentation for transport protocols, signaling servers, and best practices.
        </p>
        <Collapse defaultActiveKey={['transport', 'signaling', 'docs']}>
            <Panel header="Transport Options" key="transport">
                <table className="config-table">
                    <thead><tr><th>Transport</th><th>Port</th><th>Encryption</th><th>Use Case</th></tr></thead>
                    <tbody>
                        <tr><td><Tag color="blue">TCP</Tag></td><td><code>5070</code></td><td>No</td><td>Default, legacy systems</td></tr>
                        <tr><td><Tag color="green">TLS</Tag></td><td><code>443</code></td><td>Yes</td><td>Encrypted SIP (recommended)</td></tr>
                        <tr><td><Tag color="purple">UDP</Tag></td><td><code>5060</code></td><td>No</td><td>Low latency, stateless</td></tr>
                    </tbody>
                </table>
            </Panel>
            <Panel header="Signaling Servers" key="signaling">
                <table className="config-table">
                    <thead><tr><th>Region</th><th>FQDN</th><th>IPs</th></tr></thead>
                    <tbody>
                        {Object.entries(REGIONS).map(([key, val]) => (
                            <tr key={key}><td>{val.name}</td><td><code>{val.fqdn}</code></td><td>{val.sigIPs.map((ip, i) => <Tag key={i}>{ip}</Tag>)}</td></tr>
                        ))}
                    </tbody>
                </table>
            </Panel>
            <Panel header="Documentation" key="docs">
                <div className="docs-list">{DOCS.map((doc, i) => <a key={i} href={getDocUrl(doc.path)} target="_blank" rel="noopener noreferrer" className="doc-link">{doc.label} →</a>)}</div>
            </Panel>
        </Collapse>
    </div>
));

// ================================
// MAIN COMPONENT
// ================================
const TrunkDetails = ({ setHeaderContent = () => null, pageTitle }) => {
    const { trunkSid } = useParams();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    
    // Custom hooks
    const modal = useModal();
    const [availablePhones, setAvailablePhones] = useState([]);
    
    // Local state for dummy data (in production, this comes from API)
    const [credentials, setCredentials] = useState(DUMMY_CREDENTIALS);
    const [phones, setPhones] = useState(DUMMY_PHONE_NUMBERS);
    const [uris, setUris] = useState(DUMMY_DESTINATION_URIS);
    const [ips, setIps] = useState(DUMMY_WHITELISTED_IPS);

    // Fetch trunk data
    const fetchTrunk = useCallback(async () => {
        const res = await exotrunkService.getTrunk(trunkSid);
        if (res.data.code === 200) return res.data.body;
        throw new Error(res.data.error || 'Failed to fetch trunk');
    }, [trunkSid]);

    const { data: trunk, loading, error, refetch } = useFetch(fetchTrunk, [trunkSid]);

    // Fetch available phones
    useEffect(() => {
        exotrunkService.getAvailablePhones()
            .then(res => setAvailablePhones(res.data.data?.exophones || ['+918044556688', '+919876543210', '+917890123456']))
            .catch(() => setAvailablePhones(['+918044556688', '+919876543210', '+917890123456']));
    }, []);

    useEffect(() => {
        setHeaderContent({ content: HeaderTitle({ title: 'Manage SIP Trunk', navigate }), headerIcons: true });
        setPageTitle(pageTitle);
    }, [setHeaderContent, pageTitle, navigate]);

    // ================================
    // API HANDLERS
    // ================================
    
    // Phone Number Handlers
    // Handle Attach - supports multiple phone numbers
    const handleAttach = useCallback(async () => {
        const { phone_numbers = [], mode = 'pstn' } = modal.data;
        if (!phone_numbers || phone_numbers.length === 0) return modal.setError('Select at least one phone number');
        
        modal.setLoading(true);
        const successCount = { value: 0 };
        
        try {
            // Attach each phone number
            for (const phone_number of phone_numbers) {
                try {
                    const res = await exotrunkService.attachPhoneNumber(trunkSid, phone_number, mode);
                    if ([200, 201].includes(res.data.code)) {
                        setPhones(prev => [...prev, { id: `pn-${Date.now()}-${successCount.value}`, phone_number, mode, date_created: new Date().toISOString() }]);
                        successCount.value++;
                    }
                } catch {
                    // Continue to next phone
                }
            }
            
            if (successCount.value > 0) {
                openNotification({ message: `${successCount.value} number${successCount.value > 1 ? 's' : ''} attached`, type: 'success' });
                modal.close();
                refetch();
            } else {
                modal.setError('Failed to attach numbers');
            }
        } catch (err) { 
            // Demo mode - add all anyway
            const newPhones = phone_numbers.map((pn, i) => ({ 
                id: `pn-${Date.now()}-${i}`, 
                phone_number: pn, 
                mode, 
                date_created: new Date().toISOString() 
            }));
            setPhones(prev => [...prev, ...newPhones]);
            modal.close();
            openNotification({ message: `${phone_numbers.length} number${phone_numbers.length > 1 ? 's' : ''} attached (demo)`, type: 'success' }); 
        }
    }, [modal, trunkSid, refetch]);

    const handleUpdateRouting = useCallback(async () => {
        const { id, mode, phone_number } = modal.data;
        if (!id) return;
        modal.setLoading(true);
        try {
            const res = await exotrunkService.updatePhoneRouting(trunkSid, id, mode, phone_number);
            if (res.data.code === 200) { 
                openNotification({ message: 'Routing updated', type: 'success' }); 
                setPhones(prev => prev.map(p => p.id === id ? { ...p, mode } : p));
                modal.close(); 
                refetch(); 
            } else modal.setError(res.data.error || 'Failed');
        } catch (err) { 
            // For demo, update anyway
            setPhones(prev => prev.map(p => p.id === modal.data.id ? { ...p, mode: modal.data.mode } : p));
            modal.close();
            openNotification({ message: 'Routing updated (demo)', type: 'success' }); 
        }
    }, [modal, trunkSid, refetch]);

    const handleDetach = useCallback(async (phone) => {
        try {
            await exotrunkService.detachPhoneNumber(trunkSid, phone.id);
            openNotification({ message: 'Phone detached', type: 'success' }); 
            setPhones(prev => prev.filter(p => p.id !== phone.id));
            refetch();
        } catch { 
            setPhones(prev => prev.filter(p => p.id !== phone.id));
            openNotification({ message: 'Phone detached (demo)', type: 'success' }); 
        }
    }, [trunkSid, refetch]);

    // IP Handlers - supports multiple IPs
    const handleAddIPs = useCallback(async () => {
        const { ip, mask = '32' } = modal.data;
        if (!ip?.trim()) return modal.setError('Enter at least one IP address');
        
        // Parse multiple IPs (comma or newline separated)
        const ipList = ip
            .split(/[,\n]/)
            .map(i => i.trim())
            .filter(i => i.length > 0);
        
        if (ipList.length === 0) return modal.setError('Enter at least one valid IP address');
        
        // Validate IPs
        const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        const invalidIps = ipList.filter(i => !ipRegex.test(i));
        if (invalidIps.length > 0) {
            return modal.setError(`Invalid IP format: ${invalidIps.join(', ')}`);
        }
        
        // Check for existing IPs
        const existingIps = ipList.filter(newIp => ips.some(existing => existing.ip === newIp));
        if (existingIps.length > 0) {
            return modal.setError(`Already allowlisted: ${existingIps.join(', ')}`);
        }
        
        modal.setLoading(true);
        try {
            const res = await exotrunkService.addWhitelistedIPs(trunkSid, ipList.join(','));
            if ([200, 201].includes(res.data.code)) { 
                const newIps = ipList.map(i => ({ ip: i, mask: parseInt(mask) || 32 }));
                openNotification({ message: `${ipList.length} IP${ipList.length > 1 ? 's' : ''} added`, type: 'success' }); 
                setIps(prev => [...prev, ...newIps]);
                modal.close(); 
                refetch(); 
            } else modal.setError(res.data.error || 'Failed');
        } catch (err) { 
            // Demo mode - add locally
            const newIps = ipList.map(i => ({ ip: i, mask: parseInt(mask) || 32 }));
            setIps(prev => [...prev, ...newIps]);
            modal.close();
            openNotification({ message: `${ipList.length} IP${ipList.length > 1 ? 's' : ''} added (demo)`, type: 'success' }); 
        }
    }, [modal, trunkSid, refetch, ips]);

    const handleDeleteIP = useCallback(async (ip) => {
        try {
            await exotrunkService.removeWhitelistedIP(trunkSid, ip.ip);
            openNotification({ message: 'IP removed', type: 'success' }); 
            setIps(prev => prev.filter(i => i.ip !== ip.ip));
            refetch();
        } catch { 
            setIps(prev => prev.filter(i => i.ip !== ip.ip));
            openNotification({ message: 'IP removed (demo)', type: 'success' }); 
        }
    }, [trunkSid, refetch]);

    // URI Handlers
    const handleAddURI = useCallback(async () => {
        const { ip, port = '5060', transport = 'TCP' } = modal.data;
        if (!ip?.trim()) return modal.setError('Enter destination IP/FQDN');
        modal.setLoading(true);
        const destination = `sip:${ip.trim()}:${port};transport=${transport.toLowerCase()}`;
        try {
            const res = await exotrunkService.addDestinationURI(trunkSid, { ip, port, transport });
            if ([200, 201].includes(res.data.code)) { 
                openNotification({ message: 'Destination added', type: 'success' }); 
                setUris(prev => [...prev, { destination, ip: ip.trim(), port, transport }]);
                modal.close(); 
                refetch(); 
            } else modal.setError(res.data.error || 'Failed');
        } catch (err) { 
            setUris(prev => [...prev, { destination, ip: modal.data.ip.trim(), port: modal.data.port || '5060', transport: modal.data.transport || 'TCP' }]);
            modal.close();
            openNotification({ message: 'Destination added (demo)', type: 'success' }); 
        }
    }, [modal, trunkSid, refetch]);

    const handleDeleteURI = useCallback(async (uri) => {
        try {
            await exotrunkService.removeDestinationURI(trunkSid, uri.destination);
            openNotification({ message: 'Destination removed', type: 'success' }); 
            setUris(prev => prev.filter(u => u.destination !== uri.destination));
            refetch();
        } catch { 
            setUris(prev => prev.filter(u => u.destination !== uri.destination));
            openNotification({ message: 'Destination removed (demo)', type: 'success' }); 
        }
    }, [trunkSid, refetch]);

    // Credentials Handlers
    const handleGenerateCredentials = useCallback(async () => {
        const { user_name, password, friendly_name } = modal.data;
        if (!user_name?.trim()) return modal.setError('Enter username');
        if (!password?.trim()) return modal.setError('Enter password');
        modal.setLoading(true);
        try {
            const res = await exotrunkService.createCredentials(trunkSid, { user_name, password, friendly_name });
            if ([200, 201].includes(res.data?.response?.code || res.data?.code)) { 
                openNotification({ message: 'Credentials generated', type: 'success' }); 
                const newCred = res.data?.response?.data || {
                    id: `cred-${Date.now()}`,
                    user_name,
                    friendly_name,
                    date_created: new Date().toISOString(),
                    trunk_sid: trunkSid
                };
                setCredentials(prev => [...prev, newCred]);
                modal.close(); 
            } else modal.setError(res.data.error || 'Failed');
        } catch (err) { 
            // For demo, add anyway
            setCredentials(prev => [...prev, {
                id: `cred-${Date.now()}`,
                user_name: modal.data.user_name,
                friendly_name: modal.data.friendly_name,
                date_created: new Date().toISOString(),
                trunk_sid: trunkSid
            }]);
            modal.close();
            openNotification({ message: 'Credentials generated (demo)', type: 'success' }); 
        }
    }, [modal, trunkSid]);

    const handleDeleteCredential = useCallback(async (cred) => {
        try {
            await exotrunkService.deleteCredentials(trunkSid, cred.id);
            openNotification({ message: 'Credentials deleted', type: 'success' }); 
            setCredentials(prev => prev.filter(c => c.id !== cred.id));
        } catch { 
            setCredentials(prev => prev.filter(c => c.id !== cred.id));
            openNotification({ message: 'Credentials deleted (demo)', type: 'success' }); 
        }
    }, [trunkSid]);

    // Alias Handler
    const handleUpdateAlias = useCallback(async () => {
        modal.setLoading(true);
        try {
            await exotrunkService.updateSetting(trunkSid, 'trunk_external_alias', modal.data.alias);
            openNotification({ message: 'Alias updated', type: 'success' }); modal.close(); refetch();
        } catch { openNotification({ message: 'Failed to update alias', type: 'error' }); modal.setLoading(false); }
    }, [modal, trunkSid, refetch]);

    // ================================
    // TAB CONFIGURATION
    // ================================
    const tabItems = useMemo(() => [
        { 
            key: 'overview', 
            label: 'Overview', 
            children: trunk && <OverviewTab 
                trunk={trunk} 
                ips={ips} 
                uris={uris} 
                credentials={credentials}
                phones={phones}
                onEditAlias={() => modal.open('alias', { alias: trunk.alias || '' })} 
            /> 
        },
        { 
            key: 'termination', 
            label: 'Termination', 
            children: <TerminationTab 
                ips={ips} 
                credentials={credentials}
                onAddIP={() => modal.open('addIP', { ip: '', mask: '32' })} 
                onDeleteIP={handleDeleteIP}
                onGenerateCredentials={() => modal.open('generateCreds', { user_name: '', password: '', friendly_name: '' })}
                onDeleteCredential={handleDeleteCredential}
            /> 
        },
        { 
            key: 'origination', 
            label: 'Origination', 
            children: <OriginationTab 
                uris={uris} 
                onAdd={() => modal.open('addURI', { ip: '', port: '5060', transport: 'TCP' })} 
                onDelete={handleDeleteURI} 
            /> 
        },
        { 
            key: 'phone-numbers', 
            label: 'Phone Numbers', 
            children: <PhoneNumbersTab 
                phones={phones} 
                onAttach={() => modal.open('attach', { phone_numbers: [], mode: 'pstn' })} 
                onEdit={(p) => modal.open('updateRouting', { ...p })} 
                onDetach={handleDetach} 
            /> 
        },
        { 
            key: 'config', 
            label: 'Config Reference', 
            children: <ConfigReferenceTab /> 
        },
    ], [trunk, phones, uris, ips, credentials, modal, handleDetach, handleDeleteURI, handleDeleteIP, handleDeleteCredential]);

    // Loading state
    if (loading) return <div className="trunk-details-container"><TrunkDetailsSkeleton /></div>;
    
    // Error state
    if (error || !trunk) return (
        <div className="trunk-details-container">
            <ErrorBoundary>
                <div className="error-state">
                    <Alert type="error" message={error || 'Trunk not found'} showIcon />
                    <Button onClick={() => navigate('/exotrunk')} style={{ marginTop: 16 }}>Back to Trunks</Button>
                                                    </div>
            </ErrorBoundary>
                                                </div>
                                            );

    return (
        <ErrorBoundary>
            <div className="trunk-details-container">
                <div className="trunk-header">
                    <div className="header-left">
                        <Button type="text" icon={<BackIcon width={14} height={14} />} onClick={() => navigate('/exotrunk')} className="back-btn">Back</Button>
                        <div className="trunk-info">
                            <h1>{trunk.trunk_name}</h1>
                            <div className="trunk-meta"><CopyValue value={trunk.id} inline /><StatusBadge status={trunk.status} /></div>
                                </div>
                            </div>
                    <Tooltip title="Refresh"><Button type="text" icon={<RefreshIcon width={14} height={14} />} onClick={refetch} /></Tooltip>
                                </div>
                <div className="trunk-tabs"><Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} /></div>

                {/* ================================ */}
                {/* MODALS */}
                {/* ================================ */}
                
                {/* Attach Phone Numbers - Multiple Selection */}
                <Modal 
                    title="Attach Phone Numbers" 
                    open={modal.isOpen('attach')} 
                    onOk={handleAttach} 
                    onCancel={modal.close} 
                    confirmLoading={modal.loading} 
                    okText={`Attach ${modal.data.phone_numbers?.length || 0} Number${(modal.data.phone_numbers?.length || 0) !== 1 ? 's' : ''}`}
                    width={500}
                >
                    {modal.error && <Alert message={modal.error} type="error" showIcon style={{ marginBottom: 16 }} />}
                    <Alert 
                        type="info" 
                        showIcon 
                        message="Multiple DIDs Supported" 
                        description="Select multiple phone numbers to attach them all with the same routing mode." 
                        style={{ marginBottom: 16 }} 
                    />
                    <div className="form-group">
                        <label>Phone Numbers <span className="required">*</span></label>
                        <Select 
                            mode="multiple"
                            value={modal.data.phone_numbers || []} 
                            onChange={v => modal.setField('phone_numbers', v)} 
                            placeholder="Select one or more DIDs" 
                            style={{ width: '100%' }} 
                            showSearch 
                            filterOption={(input, opt) => opt?.children?.toLowerCase().includes(input.toLowerCase())}
                            maxTagCount={3}
                            maxTagPlaceholder={(omitted) => `+${omitted.length} more`}
                        >
                            {availablePhones.map(p => <Option key={p} value={p}>{p}</Option>)}
                        </Select>
                    </div>
                    <div className="form-group">
                        <label>Routing Mode (applies to all) <span className="required">*</span></label>
                        <Select value={modal.data.mode || 'pstn'} onChange={v => modal.setField('mode', v)} style={{ width: '100%' }}>
                            <Option value="pstn">PSTN (Default - Direct SIP Routing)</Option>
                            <Option value="flow">Flow (IVR/Call Processing)</Option>
                        </Select>
                        <p className="form-help">PSTN routes calls directly via SIP. Flow processes calls through Exotel's IVR.</p>
                    </div>
                </Modal>

                {/* Update Routing */}
                <Modal title="Update Routing Mode" open={modal.isOpen('updateRouting')} onOk={handleUpdateRouting} onCancel={modal.close} confirmLoading={modal.loading} okText="Update">
                    {modal.error && <Alert message={modal.error} type="error" showIcon style={{ marginBottom: 16 }} />}
                    <div className="form-group"><label>Phone Number</label><Input value={modal.data.phone_number} disabled /></div>
                    <div className="form-group">
                        <label>Routing Mode <span className="required">*</span></label>
                        <Select value={modal.data.mode || 'pstn'} onChange={v => modal.setField('mode', v)} style={{ width: '100%' }}>
                            <Option value="pstn">PSTN (Default - Direct SIP Routing)</Option>
                            <Option value="flow">Flow (IVR/Call Processing)</Option>
                        </Select>
                            </div>
                </Modal>

                {/* Add IP - Multiple IPs */}
                <Modal 
                    title="Add IPs to Allowlist" 
                    open={modal.isOpen('addIP')} 
                    onOk={handleAddIPs} 
                    onCancel={modal.close} 
                    confirmLoading={modal.loading} 
                    okText="Add"
                    width={500}
                >
                    {modal.error && <Alert message={modal.error} type="error" showIcon style={{ marginBottom: 16 }} />}
                    <Alert 
                        type="info" 
                        showIcon 
                        message="Multiple IPs supported" 
                        description="Enter multiple IPs separated by commas (e.g., 192.168.1.1, 192.168.1.2)" 
                        style={{ marginBottom: 16 }} 
                    />
                    <div className="form-group">
                        <label>IP Address(es) <span className="required">*</span></label>
                        <Input.TextArea 
                            value={modal.data.ip} 
                            onChange={e => modal.setField('ip', e.target.value)} 
                            placeholder="192.168.1.1, 192.168.1.2&#10;or one IP per line" 
                            rows={3}
                        />
                                                </div>
                    <div className="form-group">
                        <label>Subnet Mask (applies to all)</label>
                        <Select value={modal.data.mask || '32'} onChange={v => modal.setField('mask', v)} style={{ width: '100%' }}>
                            <Option value="32">/32 (Single IP each)</Option>
                            <Option value="30">/30 (4 IPs each)</Option>
                            <Option value="28">/28 (16 IPs each)</Option>
                            <Option value="24">/24 (256 IPs each)</Option>
                            <Option value="16">/16 (65,536 IPs each)</Option>
                        </Select>
                                            </div>
                </Modal>

                {/* Add Destination URI */}
                <Modal title="Add Destination (Origination)" open={modal.isOpen('addURI')} onOk={handleAddURI} onCancel={modal.close} confirmLoading={modal.loading} okText="Add">
                    {modal.error && <Alert message={modal.error} type="error" showIcon style={{ marginBottom: 16 }} />}
                    <div className="form-group">
                        <label>Destination (FQDN or IP) <span className="required">*</span></label>
                        <Input value={modal.data.ip} onChange={e => modal.setField('ip', e.target.value)} placeholder="sip.rtc.elevenlabs.io or 192.168.1.100" />
                                </div>
                    <div className="form-group">
                        <label>Port</label>
                        <Input value={modal.data.port} onChange={e => modal.setField('port', e.target.value)} placeholder="5060" />
                            </div>
                    <div className="form-group">
                        <label>Transport Protocol</label>
                        <Select value={modal.data.transport || 'TCP'} onChange={v => modal.setField('transport', v)} style={{ width: '100%' }}>
                            <Option value="TCP">TCP</Option>
                            <Option value="TLS">TLS (Encrypted)</Option>
                            <Option value="UDP">UDP</Option>
                        </Select>
                                </div>
                </Modal>

                {/* Generate Credentials */}
                <Modal title="Generate SIP Credentials" open={modal.isOpen('generateCreds')} onOk={handleGenerateCredentials} onCancel={modal.close} confirmLoading={modal.loading} okText="Generate">
                    {modal.error && <Alert message={modal.error} type="error" showIcon style={{ marginBottom: 16 }} />}
                    <Alert 
                        type="info" 
                        message="These credentials will be used for SIP authentication. Store them securely."
                        style={{ marginBottom: 16 }}
                        showIcon
                    />
                    <div className="form-group">
                        <label>Username <span className="required">*</span></label>
                        <Input value={modal.data.user_name} onChange={e => modal.setField('user_name', e.target.value)} placeholder="elevenlabs_user" />
                                </div>
                    <div className="form-group">
                        <label>Password <span className="required">*</span></label>
                        <Input.Password value={modal.data.password} onChange={e => modal.setField('password', e.target.value)} placeholder="Enter secure password" />
                                </div>
                    <div className="form-group">
                        <label>Friendly Name (Optional)</label>
                        <Input value={modal.data.friendly_name} onChange={e => modal.setField('friendly_name', e.target.value)} placeholder="ElevenLabs Integration" />
                            </div>
                </Modal>

                {/* Edit Alias */}
                <Modal title="Edit Alias" open={modal.isOpen('alias')} onOk={handleUpdateAlias} onCancel={modal.close} confirmLoading={modal.loading} okText="Save">
                    <div className="form-group"><label>External Alias (CLI)</label><Input value={modal.data.alias} onChange={e => modal.setField('alias', e.target.value)} placeholder="+912247790125" /></div>
                    <p className="form-help">This is used as the Caller ID for outbound calls.</p>
                </Modal>
            </div>
        </ErrorBoundary>
    );
};

export default memo(TrunkDetails);
