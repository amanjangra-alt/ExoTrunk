import { Form, Select, Row, Col, Alert, Button, Table, Tag, Space, Tooltip } from 'antd';
import { CardComponent } from '@exotel/uinix';
import { InfoIcon, AddIcon, DeleteIcon } from '@exotel/iconix';
import { useState, useCallback, useMemo } from 'react';
import { FieldLabel } from '../../shared/components';

const { Option } = Select;

export const PhoneNumberForm = ({
    formData,
    updateFormData,
    errors,
    exophones,
    exophonesLoading,
    exophonesError,
    exophonesErrorMessage,
    retryFetchExophones,
}) => {
    // Local state for adding new phones (multi-select)
    const [selectedPhones, setSelectedPhones] = useState([]);
    const [selectedMode, setSelectedMode] = useState('pstn');
    const [phoneError, setPhoneError] = useState('');

    // Get current phone numbers list
    const phonesList = formData.phone_numbers || [];

    // Get available phones (not already added)
    const availablePhones = useMemo(() => 
        exophones.filter(phone => !phonesList.some(p => p.number === phone)),
        [exophones, phonesList]
    );

    // Add multiple phones to list
    const handleAddPhones = useCallback(() => {
        if (selectedPhones.length === 0) {
            setPhoneError('Please select at least one phone number');
            return;
        }

        // Filter out any duplicates (shouldn't happen but be safe)
        const newPhonesToAdd = selectedPhones.filter(
            phone => !phonesList.some(p => p.number === phone)
        );

        if (newPhonesToAdd.length === 0) {
            setPhoneError('Selected phone numbers are already added');
            return;
        }

        const newEntries = newPhonesToAdd.map(phone => ({
            number: phone,
            mode: selectedMode,
        }));

        const updatedList = [...phonesList, ...newEntries];
        updateFormData('phone_numbers', updatedList);
        setSelectedPhones([]);
        setSelectedMode('pstn');
        setPhoneError('');
    }, [selectedPhones, selectedMode, phonesList, updateFormData]);

    // Add all available phones
    const handleAddAll = useCallback(() => {
        if (availablePhones.length === 0) return;

        const newEntries = availablePhones.map(phone => ({
            number: phone,
            mode: selectedMode,
        }));

        const updatedList = [...phonesList, ...newEntries];
        updateFormData('phone_numbers', updatedList);
        setSelectedPhones([]);
    }, [availablePhones, selectedMode, phonesList, updateFormData]);

    // Remove phone from list
    const handleRemovePhone = useCallback((index) => {
        const updatedList = phonesList.filter((_, i) => i !== index);
        updateFormData('phone_numbers', updatedList);
    }, [phonesList, updateFormData]);

    // Update phone mode
    const handleUpdateMode = useCallback((index, newMode) => {
        const updatedList = phonesList.map((item, i) => 
            i === index ? { ...item, mode: newMode } : item
        );
        updateFormData('phone_numbers', updatedList);
    }, [phonesList, updateFormData]);

    // Phone table columns
    const phoneColumns = [
        {
            title: 'Phone Number (DID)',
            dataIndex: 'number',
            key: 'number',
            render: (number) => <code className="phone-code">{number}</code>,
        },
        {
            title: 'Routing Mode',
            dataIndex: 'mode',
            key: 'mode',
            width: 180,
            render: (mode, record, index) => (
                <Select
                    value={mode}
                    onChange={(value) => handleUpdateMode(index, value)}
                    size="small"
                    style={{ width: '100%' }}
                >
                    <Option value="pstn">
                        <Tag color="blue">PSTN</Tag> Route to SIP
                    </Option>
                    <Option value="flow">
                        <Tag color="purple">Flow</Tag> Route to IVR
                    </Option>
                </Select>
            ),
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
                    onClick={() => handleRemovePhone(index)}
                />
            ),
        },
    ];

    return (
        <div className="phone-number-form">
            {/* Tab Description */}
            <div className="tab-description">
                <p>
                    <strong>Step 4 - Phone Numbers (DIDs):</strong> Attach phone numbers to enable inbound call routing. 
                    Select <strong>PSTN mode</strong> to route calls directly to your SIP endpoint, or <strong>Flow mode</strong> to 
                    route through Exotel IVR first. This step is optional - you can attach DIDs later from the Manage page.
                </p>
            </div>

            <Alert
                type="info"
                showIcon
                message="Optional Configuration"
                description="Phone number mapping is optional. You can skip this step and attach DIDs later from the Trunk Management page."
                style={{ marginBottom: 24 }}
            />

            {/* Add Phone Form */}
            <CardComponent title="Add Phone Number" className="form-section">
                {exophonesError ? (
                    <div className="exophone-error-container">
                        <Alert
                            type="error"
                            message="Failed to Load Phone Numbers"
                            description={exophonesErrorMessage}
                            showIcon
                        />
                        <Button
                            type="primary"
                            size="small"
                            onClick={retryFetchExophones}
                            loading={exophonesLoading}
                            style={{ marginTop: 12 }}
                        >
                            Retry
                        </Button>
                    </div>
                ) : (
                    <div className="add-entry-form">
                        <Row gutter={[12, 12]} align="bottom">
                            <Col flex="1">
                                <Form.Item
                                    label={
                                        <FieldLabel 
                                            label="Select Phone Numbers"
                                            tooltip={{
                                                title: 'Phone Numbers (DIDs)',
                                                description: 'Direct Inward Dialing numbers from your Exotel account.',
                                                usage: 'Inbound calls to these numbers will be routed through this trunk.'
                                            }}
                                        />
                                    }
                                    validateStatus={phoneError ? 'error' : ''}
                                    help={phoneError || 'You can select multiple numbers at once'}
                                >
                                    <Select
                                        mode="multiple"
                                        value={selectedPhones}
                                        onChange={value => { setSelectedPhones(value); setPhoneError(''); }}
                                        placeholder={
                                            exophonesLoading
                                                ? 'Loading...'
                                                : availablePhones.length === 0
                                                ? 'No more DIDs available'
                                                : 'Select one or more phone numbers'
                                        }
                                        showSearch
                                        loading={exophonesLoading}
                                        disabled={exophonesLoading || availablePhones.length === 0}
                                        filterOption={(input, option) =>
                                            option?.children?.toLowerCase().includes(input.toLowerCase())
                                        }
                                        style={{ width: '100%' }}
                                        maxTagCount={3}
                                        maxTagPlaceholder={(omitted) => `+${omitted.length} more`}
                                    >
                                        {availablePhones.map(phone => (
                                            <Option key={phone} value={phone}>
                                                {phone}
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col style={{ width: 200 }}>
                                <Form.Item
                                    label={
                                        <FieldLabel 
                                            label="Routing Mode"
                                            optional={false}
                                            tooltip={{
                                                title: 'Routing Mode',
                                                description: 'How inbound calls to these DIDs are handled.',
                                                options: [
                                                    'PSTN: Routes to your configured Origination destination',
                                                    'Flow: Routes to an Exotel IVR Flow'
                                                ]
                                            }}
                                        />
                                    }
                                >
                                    <Select
                                        value={selectedMode}
                                        onChange={setSelectedMode}
                                        style={{ width: '100%' }}
                                    >
                                        <Option value="pstn">PSTN - Route to SIP</Option>
                                        <Option value="flow">Flow - Route to IVR</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col>
                                <Form.Item label=" ">
                                    <Space>
                                        <Button 
                                            type="primary" 
                                            icon={<AddIcon width={14} height={14} color="#fff" />}
                                            onClick={handleAddPhones}
                                            disabled={availablePhones.length === 0 || selectedPhones.length === 0}
                                        >
                                            Add Selected ({selectedPhones.length})
                                        </Button>
                                        {availablePhones.length > 0 && (
                                            <Tooltip title="Add all available phone numbers">
                                                <Button 
                                                    onClick={handleAddAll}
                                                >
                                                    Add All ({availablePhones.length})
                                                </Button>
                                            </Tooltip>
                                        )}
                                    </Space>
                                </Form.Item>
                            </Col>
                        </Row>
                    </div>
                )}
            </CardComponent>

            {/* Phone Numbers List */}
            <CardComponent title="Attached Phone Numbers" className="form-section">
                {phonesList.length > 0 ? (
                    <div className="entries-table">
                        <Table
                            dataSource={phonesList.map((item, idx) => ({ ...item, key: idx }))}
                            columns={phoneColumns}
                            pagination={false}
                            size="small"
                        />
                    </div>
                ) : (
                    <div className="empty-list">
                        <InfoIcon width={20} height={20} color="#1890ff" />
                        <p>No phone numbers attached yet. This is optional - you can add DIDs after creating the trunk.</p>
                    </div>
                )}
            </CardComponent>

            {/* Phone Numbers Summary */}
            {phonesList.length > 0 && (
                <CardComponent title="Phone Numbers Summary" className="form-section summary-section">
                    <div className="config-summary">
                        <div className="summary-row">
                            <span className="summary-label">Total DIDs:</span>
                            <Tag color="green">{phonesList.length} attached</Tag>
                        </div>
                        <div className="summary-row">
                            <span className="summary-label">PSTN Routing:</span>
                            <span className="summary-value">
                                {phonesList.filter(p => p.mode === 'pstn').length} numbers
                            </span>
                        </div>
                        <div className="summary-row">
                            <span className="summary-label">Flow Routing:</span>
                            <span className="summary-value">
                                {phonesList.filter(p => p.mode === 'flow').length} numbers
                            </span>
                        </div>
                    </div>
                </CardComponent>
            )}
        </div>
    );
};
