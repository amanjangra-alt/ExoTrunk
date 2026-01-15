import { Alert, Table, Tag, Collapse, Divider } from 'antd';
import { CardComponent } from '@exotel/uinix';
import { InfoIcon, CopyIcon } from '@exotel/iconix';
import { REGIONS, DOCS, getDocUrl } from '../../shared/constants';

const { Panel } = Collapse;

/**
 * Configuration Reference Form - Shows transport options, signaling servers, and documentation
 */
export const ConfigReferenceForm = () => {
    // Transport options table data
    const transportData = [
        {
            key: 'tcp',
            transport: 'TCP',
            port: '5060',
            encryption: 'No',
            useCase: 'Default, legacy systems, internal networks',
        },
        {
            key: 'tls',
            transport: 'TLS',
            port: '5061 / 443',
            encryption: 'Yes (TLS 1.2+)',
            useCase: 'Secure SIP signaling, recommended for production',
        },
        {
            key: 'udp',
            transport: 'UDP',
            port: '5060',
            encryption: 'No',
            useCase: 'Low latency requirements, legacy systems',
        },
    ];

    const transportColumns = [
        {
            title: 'Transport',
            dataIndex: 'transport',
            key: 'transport',
            render: (text) => <Tag color="blue">{text}</Tag>,
        },
        {
            title: 'Default Port',
            dataIndex: 'port',
            key: 'port',
            render: (text) => <code>{text}</code>,
        },
        {
            title: 'Encryption',
            dataIndex: 'encryption',
            key: 'encryption',
            render: (text) => (
                <Tag color={text.startsWith('Yes') ? 'green' : 'default'}>{text}</Tag>
            ),
        },
        {
            title: 'Use Case',
            dataIndex: 'useCase',
            key: 'useCase',
        },
    ];

    // Signaling servers table data
    const signalingData = Object.entries(REGIONS).map(([key, value]) => ({
        key,
        region: value.name,
        fqdn: value.fqdn,
        ips: value.sigIPs,
    }));

    const signalingColumns = [
        {
            title: 'Region',
            dataIndex: 'region',
            key: 'region',
            render: (text) => <strong>{text}</strong>,
        },
        {
            title: 'FQDN',
            dataIndex: 'fqdn',
            key: 'fqdn',
            render: (text) => <code className="fqdn-code">{text}</code>,
        },
        {
            title: 'Signaling IPs',
            dataIndex: 'ips',
            key: 'ips',
            render: (ips) => (
                <div className="ip-tags">
                    {ips.map((ip, i) => (
                        <Tag key={i} color="blue">{ip}</Tag>
                    ))}
                </div>
            ),
        },
    ];

    return (
        <div className="config-reference-form">
            {/* Tab Description */}
            <div className="tab-description">
                <p>
                    <strong>Step 5 - Configuration Reference:</strong> Review Exotel's signaling server IPs, 
                    media server IP ranges, and transport options. Use this information to configure your firewall 
                    and SIP endpoint before creating the trunk.
                </p>
            </div>

            <Alert
                type="info"
                showIcon
                message="Firewall & Network Setup"
                description="Whitelist Exotel's signaling IPs for SIP traffic and media server IP ranges for RTP (voice). This ensures reliable call connectivity."
                style={{ marginBottom: 24 }}
            />

            {/* Transport Options */}
            <CardComponent title="Transport Protocol Options" className="form-section">
                <p className="section-intro">
                    Choose the appropriate transport protocol based on your security requirements and network setup.
                </p>
                <Table
                    dataSource={transportData}
                    columns={transportColumns}
                    pagination={false}
                    size="small"
                />
            </CardComponent>

            {/* Signaling Servers */}
            <CardComponent title="Exotel Signaling Servers" className="form-section">
                <p className="section-intro">
                    Whitelist these IP addresses in your firewall for inbound SIP traffic from Exotel.
                </p>
                <Table
                    dataSource={signalingData}
                    columns={signalingColumns}
                    pagination={false}
                    size="small"
                />
            </CardComponent>

            {/* Media Servers */}
            <CardComponent title="Media Server IPs (RTP)" className="form-section">
                <Alert
                    type="warning"
                    showIcon
                    message="Firewall Configuration Required"
                    description="Allow UDP traffic on ports 10000-60000 from these IP ranges for RTP media."
                    style={{ marginBottom: 16 }}
                />
                <div className="media-ips">
                    <div className="ip-group">
                        <span className="group-label">Mumbai Region:</span>
                        <Tag>141.148.205.0/24</Tag>
                        <Tag>13.126.0.0/16</Tag>
                    </div>
                    <div className="ip-group">
                        <span className="group-label">Singapore Region:</span>
                        <Tag>129.154.231.0/24</Tag>
                        <Tag>13.201.0.0/16</Tag>
                    </div>
                </div>
            </CardComponent>

            {/* Quick Reference */}
            <CardComponent title="Quick Reference" className="form-section">
                <Collapse defaultActiveKey={['sip-uri', 'auth']}>
                    <Panel header="SIP URI Format" key="sip-uri">
                        <div className="reference-content">
                            <p><strong>Inbound Calls (To your trunk):</strong></p>
                            <code className="code-block">sip:&lt;DID&gt;@&lt;trunk_domain&gt;.pstn.exotel.com</code>
                            
                            <p style={{ marginTop: 16 }}><strong>Outbound Calls (From your PBX):</strong></p>
                            <code className="code-block">sip:&lt;destination_number&gt;@&lt;your_sip_endpoint&gt;:&lt;port&gt;;transport=&lt;tcp|tls&gt;</code>
                        </div>
                    </Panel>
                    <Panel header="Authentication Methods" key="auth">
                        <div className="reference-content">
                            <p><strong>IP Allowlist:</strong> Only traffic from whitelisted IP addresses is accepted.</p>
                            <p><strong>Digest Auth:</strong> SIP REGISTER with username/password credentials.</p>
                            <p><strong>IP + Digest:</strong> Both IP whitelisting and credential authentication (recommended for highest security).</p>
                        </div>
                    </Panel>
                    <Panel header="Routing Modes" key="routing">
                        <div className="reference-content">
                            <p><strong>PSTN Mode:</strong> Calls are routed directly to your configured Origination destination (SIP endpoint).</p>
                            <p><strong>Flow Mode:</strong> Calls are routed to an Exotel IVR Flow for automated handling before reaching your endpoint.</p>
                        </div>
                    </Panel>
                </Collapse>
            </CardComponent>

            {/* Documentation Links */}
            <CardComponent title="Documentation" className="form-section">
                <div className="docs-grid">
                    {DOCS.map((doc, i) => (
                        <a 
                            key={i} 
                            href={getDocUrl(doc.path)} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="doc-link-card"
                        >
                            <span className="doc-label">{doc.label}</span>
                            <span className="doc-arrow">→</span>
                        </a>
                    ))}
                </div>
            </CardComponent>
        </div>
    );
};
