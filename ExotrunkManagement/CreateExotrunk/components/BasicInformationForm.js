import { Form, Input, Row, Col, Alert } from 'antd';
import { CardComponent } from '@exotel/uinix';
import { FORM_FIELDS } from '../validation';
import { RequiredLabel } from '../../shared/components';

export const BasicInformationForm = ({
    formData,
    updateFormData,
    errors,
    showValidationSummary = false,
}) => {
    const hasErrors = Object.keys(errors).filter(k => k === 'trunk_name').length > 0;
    
    return (
        <div className="basic-info-form">
            {/* Tab Description */}
            <div className="tab-description">
                <p>
                    <strong>Step 1:</strong> Enter a unique name for your SIP trunk. This name identifies 
                    the trunk across the dashboard, API calls, and SIP domain ({'{'}trunk_name{'}'}.pstn.exotel.com).
                </p>
            </div>

            {/* Required Fields Note */}
            <div className="required-fields-note">
                <span className="required-asterisk">*</span>
                <span>indicates required fields</span>
            </div>

            {/* Error Summary - shown when there are validation errors */}
            {hasErrors && (
                <Alert
                    type="error"
                    showIcon
                    className="error-summary-alert"
                    message="Please fix the following errors"
                    description={
                        <ul className="error-list">
                            {errors.trunk_name && (
                                <li>
                                    <strong>Trunk Name:</strong> {errors.trunk_name}
                                </li>
                            )}
                        </ul>
                    }
                />
            )}

            <CardComponent title="Trunk Information" className="form-section">
                <Row gutter={[16, 16]}>
                    <Col span={24}>
                        <Form.Item
                            label={
                                <RequiredLabel 
                                    label={FORM_FIELDS.trunk_name.label}
                                    tooltip={FORM_FIELDS.trunk_name.tooltip}
                                />
                            }
                            validateStatus={errors.trunk_name ? 'error' : ''}
                            help={errors.trunk_name || FORM_FIELDS.trunk_name.helpText}
                        >
                            <Input
                                value={formData.trunk_name}
                                onChange={e => updateFormData('trunk_name', e.target.value)}
                                placeholder={FORM_FIELDS.trunk_name.placeholder}
                                maxLength={FORM_FIELDS.trunk_name.maxLength}
                                status={errors.trunk_name ? 'error' : ''}
                                size="large"
                            />
                        </Form.Item>
                    </Col>
                </Row>
            </CardComponent>
        </div>
    );
};
