import { Form, Input, Row, Col } from 'antd';
import { CardComponent, Text } from '@exotel/uinix';
import { FORM_FIELDS } from '../validation';
import { OptionalLabel } from '../../shared/components';

export const WhitelistIPsForm = ({
    formData,
    updateFormData,
    errors,
}) => {
    return (
        <>
            <div className="section-header">
                <Text label="Whitelist IPs" className="section-title" />
                <Text
                    label="Configure IP addresses that are allowed to connect to this trunk"
                    className="section-subtitle"
                />
            </div>
            <CardComponent
                title="Network Configuration"
                className="form-section"
            >
                <Row gutter={[16, 16]}>
                    <Col span={12}>
                        <Form.Item
                            label={
                                <OptionalLabel 
                                    label={FORM_FIELDS.ip.label}
                                    tooltip={FORM_FIELDS.ip.tooltip}
                                />
                            }
                            validateStatus={errors.ip ? 'error' : ''}
                            help={errors.ip || FORM_FIELDS.ip.helpText}
                        >
                            <Input
                                value={formData.ip}
                                onChange={e => updateFormData('ip', e.target.value)}
                                placeholder={FORM_FIELDS.ip.placeholder}
                                status={errors.ip ? 'error' : ''}
                            />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label={
                                <OptionalLabel 
                                    label={FORM_FIELDS.mask.label}
                                    tooltip={FORM_FIELDS.mask.tooltip}
                                />
                            }
                            validateStatus={errors.mask ? 'error' : ''}
                            help={errors.mask || FORM_FIELDS.mask.helpText}
                        >
                            <Input
                                type="number"
                                value={formData.mask}
                                onChange={e => updateFormData('mask', parseInt(e.target.value))}
                                min={16}
                                max={32}
                                placeholder={FORM_FIELDS.mask.placeholder}
                                status={errors.mask ? 'error' : ''}
                            />
                        </Form.Item>
                    </Col>
                </Row>
            </CardComponent>
        </>
    );
};
