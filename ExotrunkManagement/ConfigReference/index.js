import React, { useState, useCallback, useMemo, memo } from 'react';
import { Tabs, Card, Button, Select, Tag, Tooltip, Table, Alert } from 'antd';
import { useNavigate } from 'react-router-dom';
import { BackIcon, InfoIcon } from '@exotel/iconix';

// Shared imports
import { CopyIcon } from '@exotel/iconix';
import { CopyValue, TransportBadge, RegionTypeBadge } from '../shared/components';
import { REGIONS, TRANSPORTS, BEST_PRACTICES, TROUBLESHOOTING, DOCS, getDocUrl, MEDIA_CONFIG, RATE_LIMITS, PAGE_DESCRIPTIONS } from '../shared/constants';

import './styles.scss';

// Memoized Tab Components
const RegionConfigTab = memo(({ regions, onSelectAll }) => {
    const [selected, setSelected] = useState(['mumbai-aws']);
    const [copied, setCopied] = useState('');

    const handleCopy = useCallback((text) => {
        setCopied(text);
        setTimeout(() => setCopied(''), 2000);
    }, []);

    const data = useMemo(() => selected.map(r => ({ key: r, ...REGIONS[r] })), [selected]);
    const options = useMemo(() => Object.entries(REGIONS).map(([k, v]) => ({ value: k, label: v.name })), []);

    const CopyCell = memo(({ text }) => (
        <div className="copy-cell">
            <code>{text}</code>
            <Tooltip title={copied === text ? 'Copied!' : 'Copy'}>
                <span className="copy-icon" onClick={() => handleCopy(text)}>
                    <CopyIcon width={14} height={14} color={copied === text ? '#52c41a' : '#666'} />
                </span>
            </Tooltip>
        </div>
    ));

    const signalingColumns = [
        { title: 'Region', dataIndex: 'name', render: (t, r) => <div><strong>{t}</strong><RegionTypeBadge type={r.type} /></div> },
        { title: 'FQDN', dataIndex: 'fqdn', render: t => <CopyCell text={t} /> },
        { title: 'IPs', dataIndex: 'sigIPs', render: ips => <div className="ip-list">{ips.map((ip, i) => <Tag key={i}>{ip}</Tag>)}</div> },
        { title: 'TCP', render: (_, r) => <Tag color="blue">{r.ports?.tcp || 5070}</Tag> },
        { title: 'TLS', render: (_, r) => <Tag color="green">{r.ports?.tls || 443}</Tag> },
    ];

    const mediaColumns = [
        { title: 'Region', dataIndex: 'name', render: (t, r) => <div><strong>{t}</strong><RegionTypeBadge type={r.type} /></div> },
        { title: 'Media IPs', dataIndex: 'mediaIPs', render: ips => <div className="ip-grid">{ips.map((ip, i) => <Tag key={i}>{ip}</Tag>)}</div> },
        { title: 'Port Range', render: () => <Tag color="orange">{MEDIA_CONFIG.portRange}</Tag> },
        { title: 'Protocol', render: () => <Tag color="purple">{MEDIA_CONFIG.protocol}</Tag> },
    ];

    return (
        <div className="tab-content">
            <div className="region-selector">
                <label>Select Regions:</label>
                <Select mode="multiple" value={selected} onChange={setSelected} style={{ minWidth: 300 }} options={options} />
                <Button type="link" onClick={() => setSelected(Object.keys(REGIONS))}>Select All</Button>
            </div>
            
            {selected.length === 0 ? <Alert message="Select at least one region" type="info" showIcon /> : (
                <>
                    <div className="config-section">
                        <h3>Signaling Servers</h3>
                        <Table columns={signalingColumns} dataSource={data} pagination={false} rowKey="key" />
                    </div>
                    <div className="config-section">
                        <h3>Media Servers</h3>
                        <Table columns={mediaColumns} dataSource={data} pagination={false} rowKey="key" />
                    </div>
                    <div className="config-section">
                        <h3>SIP URI Formats</h3>
                        <div className="uri-cards">
                            {data.map(cfg => (
                                <Card key={cfg.key} title={cfg.name} size="small" className="uri-card">
                                    <div className="uri-item"><Tag color="blue">TCP</Tag><code>sip:&lt;number&gt;@{cfg.fqdn}:{cfg.ports?.tcp || 5070};transport=tcp</code></div>
                                    <div className="uri-item"><Tag color="green">TLS</Tag><code>sip:&lt;number&gt;@{cfg.fqdn}:{cfg.ports?.tls || 443};transport=tls</code></div>
                                </Card>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
});

const TransportTab = memo(() => {
    const columns = [
        { title: 'Transport', dataIndex: 'value', render: t => <TransportBadge transport={t} /> },
        { title: 'Port', dataIndex: 'port', render: t => <code>{t}</code> },
        { title: 'Encryption', dataIndex: 'encryption' },
        { title: 'Use Case', dataIndex: 'useCase' },
    ];

    return (
        <div className="tab-content">
            <div className="config-section">
                <h3>Supported Protocols</h3>
                <Table columns={columns} dataSource={TRANSPORTS} pagination={false} rowKey="value" />
            </div>
            <div className="config-section">
                <h3>Not Supported</h3>
                <div className="not-supported">
                    <Tag color="red">SIP over UDP</Tag>
                    <Tag color="red">Registration Auth</Tag>
                </div>
            </div>
        </div>
    );
});

const BestPracticesTab = memo(() => (
    <div className="tab-content">
        <div className="best-practices-grid">
            {BEST_PRACTICES.map((bp, i) => (
                <Card key={i} title={bp.category} size="small" className="practice-card">
                    <ul>{bp.items.map((item, j) => <li key={j}>{item}</li>)}</ul>
                </Card>
            ))}
        </div>
    </div>
));

const TroubleshootingTab = memo(() => {
    const columns = [
        { title: 'Issue', dataIndex: 'issue', render: t => <strong>{t}</strong> },
        { title: 'Cause', dataIndex: 'cause' },
        { title: 'Resolution', dataIndex: 'resolution' },
    ];

    return (
        <div className="tab-content">
            <Table columns={columns} dataSource={TROUBLESHOOTING} pagination={false} rowKey="issue" />
        </div>
    );
});

const DocsTab = memo(() => (
    <div className="tab-content">
        <div className="docs-grid">
            {DOCS.map((doc, i) => (
                <a key={i} href={getDocUrl(doc.path)} target="_blank" rel="noopener noreferrer" className="doc-card">
                    <span>{doc.label}</span><span>→</span>
                </a>
            ))}
        </div>
        <div className="support-info">
            <Card size="small">
                <h4>Support</h4>
                <p>Email: <a href="mailto:hello@exotel.com">hello@exotel.com</a></p>
            </Card>
        </div>
    </div>
));

const ConfigReference = () => {
    const navigate = useNavigate();
    const pageInfo = PAGE_DESCRIPTIONS.configReference;

    const tabs = useMemo(() => [
        { key: 'regions', label: 'Region Configuration', children: <RegionConfigTab /> },
        { key: 'transport', label: 'Transport Options', children: <TransportTab /> },
        { key: 'best-practices', label: 'Best Practices', children: <BestPracticesTab /> },
        { key: 'troubleshooting', label: 'Troubleshooting', children: <TroubleshootingTab /> },
        { key: 'docs', label: 'Documentation', children: <DocsTab /> },
    ], []);

    return (
        <div className="config-reference-page">
            <div className="page-header">
                <div className="header-left">
                    <Button type="text" icon={<BackIcon width={16} height={16} />} onClick={() => navigate('/exotrunk')} className="back-btn">Back</Button>
                    <div className="header-info">
                        <div className="title-row">
                            <h1>{pageInfo.title}</h1>
                            <Tooltip 
                                title={
                                    <div className="page-tooltip">
                                        <p>{pageInfo.description}</p>
                                        <div className="sections-info">
                                            <strong>Sections:</strong>
                                            <ul>
                                                {Object.entries(pageInfo.sections).map(([key, desc]) => (
                                                    <li key={key}><strong>{key}:</strong> {desc}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                }
                                placement="bottomLeft"
                                overlayStyle={{ maxWidth: 450 }}
                            >
                                <span className="info-icon-wrapper">
                                    <InfoIcon width={16} height={16} color="#666" />
                                </span>
                            </Tooltip>
                        </div>
                        <p>{pageInfo.subtitle}</p>
                    </div>
                </div>
            </div>

            <Card className="info-card">
                <div className="info-bar">
                    <div className="info-item"><span className="info-label">Auth</span><code>IP Whitelisting</code></div>
                    <div className="info-item"><span className="info-label">Rate Limit</span><code>{RATE_LIMITS.callsPerMinute} CPM/trunk</code></div>
                    <div className="info-item"><span className="info-label">Codecs</span><code>{MEDIA_CONFIG.codecs.join(', ')}</code></div>
                    <div className="info-item"><span className="info-label">DTMF</span><code>{MEDIA_CONFIG.dtmf}</code></div>
                </div>
            </Card>

            <Card className="main-content-card">
                <Tabs items={tabs} defaultActiveKey="regions" />
            </Card>
        </div>
    );
};

export default memo(ConfigReference);
