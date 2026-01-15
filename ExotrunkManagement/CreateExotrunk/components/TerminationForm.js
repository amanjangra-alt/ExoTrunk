import { Form, Input, Select, Row, Col, Button, Alert, Tag, Table } from 'antd';
import { CardComponent } from '@exotel/uinix';
import { AddIcon, DeleteIcon } from '@exotel/iconix';
import { useState, useCallback } from 'react';
import { FieldLabel } from '../../shared/components';

const { Option } = Select;

export const TerminationForm = ({
    formData,
    updateFormData,
    errors,
    onGenerateCredentials,
    credentialsLoading = false,
}) => {
    const authType = formData.termination_auth_type || 'ip_allowlist';
    
    // Local state for adding new IP
    const [newIp, setNewIp] = useState('');
    const [newMask, setNewMask] = useState(32);
    const [ipError, setIpError] = useState('');

    // Get current IPs list
    const ipsList = formData.allowlist_ips || [];

    // Validate IP address
    const validateIP = (ip) => {
        const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        return ipRegex.test(ip);
    };

    // Add IP to list
    const handleAddIP = useCallback(() => {
        if (!newIp.trim()) {
            setIpError('Please enter an IP address');
            return;
        }
        if (!validateIP(newIp.trim())) {
            setIpError('Invalid IP address format');
            return;
        }
        // Check for duplicates
        if (ipsList.some(item => item.ip === newIp.trim())) {
            setIpError('This IP is already in the list');
            return;
        }

        const updatedList = [...ipsList, { ip: newIp.trim(), mask: newMask }];
        updateFormData('allowlist_ips', updatedList);
        setNewIp('');
        setNewMask(32);
        setIpError('');
    }, [newIp, newMask, ipsList, updateFormData]);

    // Remove IP from list
    const handleRemoveIP = useCallback((index) => {
        const updatedList = ipsList.filter((_, i) => i !== index);
        updateFormData('allowlist_ips', updatedList);
    }, [ipsList, updateFormData]);

    // IP table columns
    const ipColumns = [
        {
            title: 'IP Address',
            dataIndex: 'ip',
            key: 'ip',
            render: (ip) => <code className="ip-code">{ip}</code>,
        },
        {
            title: 'Subnet Mask',
            dataIndex: 'mask',
            key: 'mask',
            width: 120,
            render: (mask) => <Tag color="blue">/{mask}</Tag>,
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
                    onClick={() => handleRemoveIP(index)}
                />
            ),
        },
    ];

    return (
        <div className="termination-form">
            {/* Tab Description */}
            <div className="tab-description">
                <p>
                    <strong>Step 2 - Termination (Inbound):</strong> Configure how inbound SIP traffic is authenticated. 
                    Choose IP allowlist for known static IPs (e.g., your PBX or ElevenLabs servers), 
                    username/password for dynamic environments, or both for maximum security.
                </p>
            </div>

            {/* Authentication Type Selection */}
            <CardComponent title="Authentication Method" className="form-section">
                <div className="auth-type-selector">
                    <div className="auth-type-info">
                        <FieldLabel 
                            label="Select Authentication Type"
                            optional={false}
                            required={true}
                            tooltip={{
                                title: 'Authentication Type',
                                description: 'Choose how inbound SIP traffic to your trunk will be authenticated.',
                                options: [
                                    'IP Allowlist: Only traffic from whitelisted IP addresses is accepted',
                                    'Username/Password: SIP REGISTER authentication with credentials',
                                    'IP + Auth: Both IP whitelisting and credential-based authentication'
                                ]
                            }}
                        />
                    </div>
                    <Select
                        value={authType}
                        onChange={value => updateFormData('termination_auth_type', value)}
                        style={{ width: '100%', maxWidth: 400 }}
                        size="large"
                    >
                        <Option value="ip_allowlist">
                            <div className="auth-option">
                                <span className="auth-option-title">IP Allowlist Only</span>
                                <span className="auth-option-desc">Whitelist specific IP addresses</span>
                            </div>
                        </Option>
                        <Option value="credentials">
                            <div className="auth-option">
                                <span className="auth-option-title">Username & Password</span>
                                <span className="auth-option-desc">Generate authentication credentials</span>
                            </div>
                        </Option>
                        <Option value="ip_and_credentials">
                            <div className="auth-option">
                                <span className="auth-option-title">IP Allowlist + Credentials</span>
                                <span className="auth-option-desc">Both IP whitelisting and authentication</span>
                            </div>
                        </Option>
                    </Select>
                </div>
            </CardComponent>

            {/* IP Allowlist Section - Show if ip_allowlist or ip_and_credentials */}
            {(authType === 'ip_allowlist' || authType === 'ip_and_credentials') && (
                <CardComponent title="IP Allowlist Configuration" className="form-section">
                    <Alert
                        type="info"
                        showIcon
                        message="Multiple IP Addresses Supported"
                        description="Add one or more IP addresses of your SIP endpoints. Only traffic from these IPs will be accepted."
                        style={{ marginBottom: 24 }}
                    />
                    
                    {/* Add IP Form */}
                    <div className="add-entry-form">
                        <Row gutter={[12, 12]} align="bottom">
                            <Col flex="1">
                                <Form.Item
                                    label={<FieldLabel label="IP Address" optional={false} />}
                                    validateStatus={ipError ? 'error' : ''}
                                    help={ipError || 'IPv4 format (e.g., 192.168.1.100)'}
                                >
                                    <Input
                                        value={newIp}
                                        onChange={e => { setNewIp(e.target.value); setIpError(''); }}
                                        placeholder="e.g., 192.168.1.100"
                                        onPressEnter={handleAddIP}
                                    />
                                </Form.Item>
                            </Col>
                            <Col style={{ width: 140 }}>
                                <Form.Item label={<FieldLabel label="Subnet Mask" optional={false} />}>
                                    <Select
                                        value={newMask}
                                        onChange={setNewMask}
                                        style={{ width: '100%' }}
                                    >
                                        <Option value={32}>/32 - Single IP</Option>
                                        <Option value={30}>/30 - 4 IPs</Option>
                                        <Option value={28}>/28 - 16 IPs</Option>
                                        <Option value={24}>/24 - 256 IPs</Option>
                                        <Option value={16}>/16 - 65,536 IPs</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col>
                                <Form.Item label=" ">
                                    <Button 
                                        type="primary" 
                                        icon={<AddIcon width={14} height={14} color="#fff" />}
                                        onClick={handleAddIP}
                                    >
                                        Add IP
                                    </Button>
                                </Form.Item>
                            </Col>
                        </Row>
                    </div>

                    {/* IP List Table */}
                    {ipsList.length > 0 ? (
                        <div className="entries-table">
                            <Table
                                dataSource={ipsList.map((item, idx) => ({ ...item, key: idx }))}
                                columns={ipColumns}
                                pagination={false}
                                size="small"
                            />
                        </div>
                    ) : (
                        <div className="empty-list">
                            <p>No IP addresses added yet. Add at least one IP to enable IP-based authentication.</p>
                        </div>
                    )}
                </CardComponent>
            )}

            {/* Credentials Section - Show if credentials or ip_and_credentials */}
            {(authType === 'credentials' || authType === 'ip_and_credentials') && (
                <CardComponent title="Authentication Credentials" className="form-section">
                    <Alert
                        type="info"
                        showIcon
                        message="SIP Authentication"
                        description="Generate username and password credentials for SIP REGISTER authentication. These credentials will be automatically assigned to your trunk."
                        style={{ marginBottom: 24 }}
                    />
                    
                    {formData.sip_username && formData.sip_password ? (
                        <div className="credentials-display">
                            <div className="credential-row">
                                <span className="credential-label">Username:</span>
                                <code className="credential-value">{formData.sip_username}</code>
                            </div>
                            <div className="credential-row">
                                <span className="credential-label">Password:</span>
                                <code className="credential-value">{formData.sip_password}</code>
                            </div>
                            <Button 
                                type="default" 
                                onClick={onGenerateCredentials}
                                loading={credentialsLoading}
                                style={{ marginTop: 16 }}
                            >
                                Regenerate Credentials
                            </Button>
                        </div>
                    ) : (
                        <div className="generate-credentials">
                            <p className="generate-info">
                                Click the button below to generate SIP authentication credentials for this trunk.
                            </p>
                            <Button 
                                type="primary" 
                                onClick={onGenerateCredentials}
                                loading={credentialsLoading}
                                size="large"
                            >
                                Generate Username & Password
                            </Button>
                        </div>
                    )}
                </CardComponent>
            )}

            {/* Termination Summary */}
            <CardComponent title="Termination Summary" className="form-section summary-section">
                <div className="config-summary">
                    <div className="summary-row">
                        <span className="summary-label">Authentication Type:</span>
                        <Tag color="blue">
                            {authType === 'ip_allowlist' && 'IP Allowlist Only'}
                            {authType === 'credentials' && 'Username & Password'}
                            {authType === 'ip_and_credentials' && 'IP Allowlist + Credentials'}
                        </Tag>
                    </div>
                    {(authType === 'ip_allowlist' || authType === 'ip_and_credentials') && (
                        <div className="summary-row">
                            <span className="summary-label">Whitelisted IPs:</span>
                            <span className="summary-value">
                                {ipsList.length > 0 ? (
                                    ipsList.map((item, i) => (
                                        <Tag key={i} color="green">{item.ip}/{item.mask}</Tag>
                                    ))
                                ) : (
                                    <Tag color="orange">No IPs configured</Tag>
                                )}
                            </span>
                        </div>
                    )}
                    {(authType === 'credentials' || authType === 'ip_and_credentials') && (
                        <div className="summary-row">
                            <span className="summary-label">Credentials:</span>
                            <span className="summary-value">
                                {formData.sip_username ? (
                                    <Tag color="green">Generated ({formData.sip_username})</Tag>
                                ) : (
                                    <Tag color="orange">Not generated</Tag>
                                )}
                            </span>
                        </div>
                    )}
                </div>
            </CardComponent>
        </div>
    );
};
