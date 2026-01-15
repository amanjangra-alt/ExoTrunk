import { Form, Input, Select, Row, Col, Alert, Radio, Button, Table, Tag } from 'antd';
import { CardComponent } from '@exotel/uinix';
import { AddIcon, DeleteIcon } from '@exotel/iconix';
import { useState, useCallback } from 'react';
import { FieldLabel } from '../../shared/components';

const { Option } = Select;

export const OriginationForm = ({
    formData,
    updateFormData,
    errors,
}) => {
    // Local state for adding new URI
    const [newDestination, setNewDestination] = useState('');
    const [newPort, setNewPort] = useState('5060');
    const [newTransport, setNewTransport] = useState('tcp');
    const [destinationType, setDestinationType] = useState('ip');
    const [uriError, setUriError] = useState('');

    // Get current URIs list
    const urisList = formData.destination_uris || [];

    // Validate IP address
    const validateIP = (ip) => {
        const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        return ipRegex.test(ip);
    };

    // Validate FQDN
    const validateFQDN = (fqdn) => {
        const fqdnRegex = /^(?!:\/\/)([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
        return fqdnRegex.test(fqdn);
    };

    // Build SIP URI
    const buildSipUri = (dest, port, transport) => {
        return `sip:${dest}:${port};transport=${transport}`;
    };

    // Add URI to list
    const handleAddURI = useCallback(() => {
        if (!newDestination.trim()) {
            setUriError('Please enter a destination');
            return;
        }

        if (destinationType === 'ip' && !validateIP(newDestination.trim())) {
            setUriError('Invalid IP address format');
            return;
        }

        if (destinationType === 'fqdn' && !validateFQDN(newDestination.trim())) {
            setUriError('Invalid domain name format');
            return;
        }

        const port = newPort || '5060';
        const sipUri = buildSipUri(newDestination.trim(), port, newTransport);

        // Check for duplicates
        if (urisList.some(item => item.uri === sipUri)) {
            setUriError('This destination is already in the list');
            return;
        }

        const newEntry = {
            destination: newDestination.trim(),
            port: port,
            transport: newTransport,
            type: destinationType,
            uri: sipUri,
        };

        const updatedList = [...urisList, newEntry];
        updateFormData('destination_uris', updatedList);
        setNewDestination('');
        setNewPort('5060');
        setUriError('');
    }, [newDestination, newPort, newTransport, destinationType, urisList, updateFormData]);

    // Remove URI from list
    const handleRemoveURI = useCallback((index) => {
        const updatedList = urisList.filter((_, i) => i !== index);
        updateFormData('destination_uris', updatedList);
    }, [urisList, updateFormData]);

    // URI table columns
    const uriColumns = [
        {
            title: 'Destination',
            dataIndex: 'destination',
            key: 'destination',
            render: (dest, record) => (
                <div className="destination-cell">
                    <code className="dest-code">{dest}</code>
                    <Tag color={record.type === 'ip' ? 'blue' : 'purple'}>{record.type.toUpperCase()}</Tag>
                </div>
            ),
        },
        {
            title: 'Port',
            dataIndex: 'port',
            key: 'port',
            width: 80,
            render: (port) => <code>{port}</code>,
        },
        {
            title: 'Transport',
            dataIndex: 'transport',
            key: 'transport',
            width: 100,
            render: (transport) => <Tag color="green">{transport.toUpperCase()}</Tag>,
        },
        {
            title: 'SIP URI',
            dataIndex: 'uri',
            key: 'uri',
            render: (uri) => <code className="uri-code">{uri}</code>,
        },
        {
            title: 'Action',
            key: 'action',
            width: 80,
            render: (_, record, index) => (
                <Button 
                    type="text" 
                    danger 
                    size="small"
                    icon={<DeleteIcon width={14} height={14} />}
                    onClick={() => handleRemoveURI(index)}
                />
            ),
        },
    ];

    return (
        <div className="origination-form">
            {/* Tab Description */}
            <div className="tab-description">
                <p>
                    <strong>Step 3 - Origination (Outbound):</strong> Configure where outbound calls are routed when using PSTN mode. 
                    Add your SIP endpoint (PBX, SBC, or voice platform like ElevenLabs). You can add multiple destinations for redundancy - 
                    calls will be attempted in order of priority.
                </p>
            </div>

            {/* Add Destination Form */}
            <CardComponent title="Add Destination URI" className="form-section">
                <Alert
                    type="info"
                    showIcon
                    message="Multiple Destinations Supported"
                    description="Add one or more SIP endpoints. Calls will be routed to these destinations based on priority (first added = highest priority)."
                    style={{ marginBottom: 24 }}
                />

                {/* Destination Type Selection */}
                <div className="destination-type-selector">
                    <FieldLabel 
                        label="Destination Type"
                        optional={false}
                        required={true}
                        tooltip={{
                            title: 'Destination Type',
                            description: 'Choose whether to route calls to an IP address or FQDN.',
                            options: [
                                'IP Address: Direct routing to a specific IPv4 address',
                                'FQDN: Routing to a domain name (recommended for HA)'
                            ]
                        }}
                    />
                    <Radio.Group
                        value={destinationType}
                        onChange={e => setDestinationType(e.target.value)}
                        buttonStyle="solid"
                        style={{ marginTop: 8, marginBottom: 16 }}
                    >
                        <Radio.Button value="ip">IP Address</Radio.Button>
                        <Radio.Button value="fqdn">FQDN (Domain Name)</Radio.Button>
                    </Radio.Group>
                </div>
                
                {/* Add Entry Form */}
                <div className="add-entry-form">
                    <Row gutter={[12, 12]} align="bottom">
                        <Col flex="1">
                            <Form.Item
                                label={<FieldLabel label={destinationType === 'ip' ? 'IP Address' : 'Domain Name'} optional={false} />}
                                validateStatus={uriError ? 'error' : ''}
                                help={uriError || (destinationType === 'ip' ? 'IPv4 format' : 'Domain format')}
                            >
                                <Input
                                    value={newDestination}
                                    onChange={e => { setNewDestination(e.target.value); setUriError(''); }}
                                    placeholder={destinationType === 'ip' ? 'e.g., 192.168.1.100' : 'e.g., sbc.example.com'}
                                    onPressEnter={handleAddURI}
                                />
                            </Form.Item>
                        </Col>
                        <Col style={{ width: 100 }}>
                            <Form.Item label={<FieldLabel label="Port" optional={false} />}>
                                <Input
                                    type="number"
                                    value={newPort}
                                    onChange={e => setNewPort(e.target.value)}
                                    placeholder="5060"
                                    min={1}
                                    max={65535}
                                />
                            </Form.Item>
                        </Col>
                        <Col style={{ width: 120 }}>
                            <Form.Item label={<FieldLabel label="Transport" optional={false} />}>
                                <Select
                                    value={newTransport}
                                    onChange={setNewTransport}
                                    style={{ width: '100%' }}
                                >
                                    <Option value="tcp">TCP</Option>
                                    <Option value="tls">TLS</Option>
                                    <Option value="udp">UDP</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col>
                            <Form.Item label=" ">
                                <Button 
                                    type="primary" 
                                    icon={<AddIcon width={14} height={14} color="#fff" />}
                                    onClick={handleAddURI}
                                >
                                    Add URI
                                </Button>
                            </Form.Item>
                        </Col>
                    </Row>
                </div>
            </CardComponent>

            {/* Destination URIs List */}
            <CardComponent title="Configured Destination URIs" className="form-section">
                {urisList.length > 0 ? (
                    <div className="entries-table">
                        <Table
                            dataSource={urisList.map((item, idx) => ({ ...item, key: idx }))}
                            columns={uriColumns}
                            pagination={false}
                            size="small"
                        />
                    </div>
                ) : (
                    <div className="empty-list">
                        <p>No destination URIs added yet. Add at least one destination for outbound call routing.</p>
                    </div>
                )}
            </CardComponent>

            {/* Origination Summary */}
            <CardComponent title="Origination Summary" className="form-section summary-section">
                <div className="config-summary">
                    <div className="summary-row">
                        <span className="summary-label">Total Destinations:</span>
                        <Tag color={urisList.length > 0 ? 'green' : 'orange'}>
                            {urisList.length} {urisList.length === 1 ? 'URI' : 'URIs'} configured
                        </Tag>
                    </div>
                    {urisList.length > 0 && (
                        <>
                            <div className="summary-row">
                                <span className="summary-label">Primary Destination:</span>
                                <code className="summary-uri">{urisList[0].uri}</code>
                            </div>
                            <div className="summary-row">
                                <span className="summary-label">Transport Protocols:</span>
                                <span className="summary-value">
                                    {[...new Set(urisList.map(u => u.transport))].map((t, i) => (
                                        <Tag key={i} color="blue">{t.toUpperCase()}</Tag>
                                    ))}
                                </span>
                            </div>
                        </>
                    )}
                </div>
            </CardComponent>
        </div>
    );
};
