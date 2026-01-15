import React, { memo, useCallback } from 'react';
import { Button, Tooltip } from 'antd';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { CopyIcon } from '@exotel/iconix';
import { openNotification } from '@aesthetics/utils';

/**
 * Reusable copy-to-clipboard component with code styling
 * @param {string} value - The value to display and copy
 * @param {string} label - Optional label text
 * @param {boolean} inline - If true, renders inline without code styling
 * @param {function} onCopy - Optional callback after copy
 */
const CopyValue = memo(({ value, label, inline = false, onCopy }) => {
    const handleCopy = useCallback(() => {
        openNotification({ message: 'Copied to clipboard' });
        onCopy?.();
    }, [onCopy]);

    if (!value) return <span>-</span>;

    return (
        <span className={`copy-value ${inline ? 'inline' : ''}`}>
            {label && <span className="copy-label">{label}: </span>}
            <code>{value}</code>
            <CopyToClipboard text={value}>
                <Tooltip title="Copy">
                    <Button 
                        type="text" 
                        size="small" 
                        className="copy-btn"
                        icon={<CopyIcon width={12} height={12} color="#666" />} 
                        onClick={handleCopy} 
                    />
                </Tooltip>
            </CopyToClipboard>
        </span>
    );
});

CopyValue.displayName = 'CopyValue';

export default CopyValue;

