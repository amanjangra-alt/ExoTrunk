import { Tooltip } from 'antd';
import { InfoIcon } from '@exotel/iconix';

/**
 * Enhanced tooltip content renderer
 * Used across all form components for consistent tooltip display
 */
export const TooltipContent = ({ tooltip }) => {
    if (!tooltip) return null;
    if (typeof tooltip === 'string') return tooltip;
    
    return (
        <div className="field-tooltip-content">
            {tooltip.title && <strong className="tooltip-title">{tooltip.title}</strong>}
            {tooltip.description && <p className="tooltip-desc">{tooltip.description}</p>}
            {tooltip.requirements && <p className="tooltip-req"><strong>Requirements:</strong> {tooltip.requirements}</p>}
            {tooltip.usage && <p className="tooltip-usage"><strong>Usage:</strong> {tooltip.usage}</p>}
            {tooltip.format && <p className="tooltip-format"><strong>Format:</strong> {tooltip.format}</p>}
            {tooltip.range && <p className="tooltip-range"><strong>Range:</strong> {tooltip.range}</p>}
            {tooltip.common && <p className="tooltip-common"><strong>Common values:</strong> {tooltip.common}</p>}
            {tooltip.examples && <p className="tooltip-examples"><strong>Examples:</strong> {tooltip.examples}</p>}
            {tooltip.example && <p className="tooltip-example"><strong>Example:</strong> {tooltip.example}</p>}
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
 * Field label component with optional/required indicators and tooltip
 * Used for consistent form field labeling
 */
export const FieldLabel = ({ label, tooltip, optional = true, required = false }) => (
    <span className="field-label">
        {label}
        {required && <span className="required-asterisk">*</span>}
        {optional && !required && <span className="optional-tag">(Optional)</span>}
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

/**
 * Required field label (shorthand)
 */
export const RequiredLabel = ({ label, tooltip }) => (
    <FieldLabel label={label} tooltip={tooltip} optional={false} required={true} />
);

/**
 * Optional field label (shorthand)
 */
export const OptionalLabel = ({ label, tooltip }) => (
    <FieldLabel label={label} tooltip={tooltip} optional={true} required={false} />
);
