import { Form, Input, Select, Row, Col, Tooltip } from 'antd';
import { CardComponent, Text } from '@exotel/uinix';
import { InfoIcon } from '@exotel/iconix';
import { FORM_FIELDS } from '../validation';

const { Option } = Select;

/**
 * Enhanced tooltip content renderer
 */
const TooltipContent = ({ tooltip }) => {
    if (!tooltip) return null;
    if (typeof tooltip === 'string') return tooltip;
    
    return (
        <div className="field-tooltip-content">
            {tooltip.title && <strong className="tooltip-title">{tooltip.title}</strong>}
            {tooltip.description && <p className="tooltip-desc">{tooltip.description}</p>}
            {tooltip.usage && <p className="tooltip-usage"><strong>Usage:</strong> {tooltip.usage}</p>}
            {tooltip.format && <p className="tooltip-format"><strong>Format:</strong> {tooltip.format}</p>}
            {tooltip.range && <p className="tooltip-range"><strong>Range:</strong> {tooltip.range}</p>}
            {tooltip.common && <p className="tooltip-common"><strong>Common values:</strong> {tooltip.common}</p>}
            {tooltip.options && (
                <div className="tooltip-options">
                    <strong>Options:</strong>
                    <ul>
                        {tooltip.options.map((opt, i) => <li key={i}>{opt}</li>)}
                    </ul>
                </div>
            )}
        </div>
    );
};

/**
 * Optional field label component with enhanced tooltip
 */
const OptionalLabel = ({ label, tooltip }) => (
    <span className="field-label">
        {label}
        <span className="optional-tag">(Optional)</span>
        {tooltip && (
            <Tooltip 
                title={<TooltipContent tooltip={tooltip} />}
                placement="topLeft"
                overlayStyle={{ maxWidth: 350 }}
                overlayClassName="field-info-tooltip"
            >
                <span className="info-icon">
                    <InfoIcon width={14} height={14} color="#1890ff" />
                </span>
            </Tooltip>
        )}
    </span>
);

export const DestinationURIsForm = ({
    formData,
    updateFormData,
    errors,
}) => {
    return (
        <>
            <div className="section-header">
                <Text label="Destination URIs" className="section-title" />
                <Text
                    label="Configure where calls should be routed for this trunk"
                    className="section-subtitle"
                />
            </div>
            <CardComponent
                title="Destination Configuration"
                className="form-section"
            >
                <Row gutter={[16, 16]}>
                    <Col span={8}>
                        <Form.Item 
                            label={
                                <OptionalLabel 
                                    label={FORM_FIELDS.transport.label}
                                    tooltip={FORM_FIELDS.transport.tooltip}
                                />
                            }
                        >
                            <Select
                                value={formData.transport}
                                onChange={value => updateFormData('transport', value)}
                                style={{ width: '100%' }}
                            >
                                <Option value="tcp">TCP</Option>
                                <Option value="udp">UDP</Option>
                                <Option value="tls">TLS</Option>
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item
                            label={
                                <OptionalLabel 
                                    label={FORM_FIELDS.destination_ip.label}
                                    tooltip={FORM_FIELDS.destination_ip.tooltip}
                                />
                            }
                            validateStatus={errors.destination_ip ? 'error' : ''}
                            help={errors.destination_ip || FORM_FIELDS.destination_ip.helpText}
                        >
                            <Input
                                value={formData.destination_ip}
                                onChange={e => updateFormData('destination_ip', e.target.value)}
                                placeholder={FORM_FIELDS.destination_ip.placeholder}
                                status={errors.destination_ip ? 'error' : ''}
                            />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item
                            label={
                                <OptionalLabel 
                                    label={FORM_FIELDS.destination_port.label}
                                    tooltip={FORM_FIELDS.destination_port.tooltip}
                                />
                            }
                            validateStatus={errors.destination_port ? 'error' : ''}
                            help={errors.destination_port || FORM_FIELDS.destination_port.helpText}
                        >
                            <Input
                                type="number"
                                value={formData.destination_port}
                                onChange={e => updateFormData('destination_port', e.target.value)}
                                placeholder={FORM_FIELDS.destination_port.placeholder}
                                min={1}
                                max={65535}
                                status={errors.destination_port ? 'error' : ''}
                            />
                        </Form.Item>
                    </Col>
                </Row>
            </CardComponent>
        </>
    );
};
