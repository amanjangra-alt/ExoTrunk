import React from 'react';
import { Modal } from 'antd';
import { LottieAnimation, CopyIcon } from '@exotel/iconix';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { openNotification } from '@aesthetics/utils';
import './styles.scss';

export const ExotrunkCreateModal = ({
    isSubmitting,
    submissionFailed,
    showSuccess,
    trunkName,
    createdTrunkData,
    errorMessage,
    errorDetails,
    onSuccessClose,
    onErrorClose,
}) => {
    // Loading Modal
    if (isSubmitting) {
        return (
            <Modal
                className="exotrunk-create-modal"
                footer={null}
                closable={true}
                centered
                open={isSubmitting}
                visible={isSubmitting}
                width={'557px'}
                height={'379px'}
            >
                <div className="successiconExotrunk">
                    <LottieAnimation type="LOADER" width={'90px'} />
                </div>
                <p className="modalTextExotrunk">Creating "{trunkName}"...</p>
            </Modal>
        );
    }

    // Error Modal
    if (submissionFailed) {
        const renderErrorDetails = () => {
            if (!errorDetails) return null;

            switch (errorDetails.type) {
                case 'validation':
                    return (
                        <div className="error-details">
                            <h4>Validation Errors:</h4>
                            <ul>
                                {Object.entries(errorDetails.details).map(
                                    ([field, errors]) => (
                                        <li key={field}>
                                            <strong>{field}:</strong>{' '}
                                            {Array.isArray(errors)
                                                ? errors.join(', ')
                                                : errors}
                                        </li>
                                    ),
                                )}
                            </ul>
                        </div>
                    );
                case 'conflict':
                    return (
                        <div className="error-details">
                            <p>
                                <strong>Conflict:</strong>{' '}
                                {errorDetails.message}
                            </p>
                            {errorDetails.existingResourceId && (
                                <p>
                                    <strong>Existing Resource ID:</strong>{' '}
                                    {errorDetails.existingResourceId}
                                </p>
                            )}
                        </div>
                    );
                case 'rate_limit':
                    return (
                        <div className="error-details">
                            <p>
                                <strong>Rate Limit Exceeded</strong>
                            </p>
                            <p>
                                Limit: {errorDetails.limit} requests per minute
                            </p>
                            <p>Remaining: {errorDetails.remaining}</p>
                            {errorDetails.retryAfter && (
                                <p>
                                    Please wait {errorDetails.retryAfter}{' '}
                                    seconds before trying again.
                                </p>
                            )}
                        </div>
                    );
                case 'timeout':
                    return (
                        <div className="error-details">
                            <p>
                                <strong>Connection Timeout</strong>
                            </p>
                            <p>
                                Please check your internet connection and try
                                again.
                            </p>
                        </div>
                    );
                case 'server_error':
                    return (
                        <div className="error-details">
                            <p>
                                <strong>
                                    Server Error ({errorDetails.status})
                                </strong>
                            </p>
                            <p>Please try again later or contact support.</p>
                        </div>
                    );
                default:
                    return null;
            }
        };

        return (
            <Modal
                className="exotrunk-create-modal"
                footer={null}
                closable={true}
                centered
                visible={submissionFailed}
                width={'600px'}
                height={'auto'}
                onCancel={onErrorClose}
            >
                <div className="successiconExotrunk">
                    <LottieAnimation type="FAILED" width={'90px'} />
                </div>
                <p className="modalTextExotrunk">
                    {errorMessage ||
                        'Uh oh! We encountered an error. Please contact support at hello@exotel.com'}
                </p>

                {renderErrorDetails()}
            </Modal>
        );
    }

    // Success Modal
    if (showSuccess) {
        return (
            <Modal
                className="exotrunk-create-modal"
                footer={null}
                closable={true}
                centered
                open={showSuccess}
                visible={showSuccess}
                width={'557px'}
                height={'379px'}
                onCancel={onSuccessClose}
            >
                <div className="successiconExotrunk">
                    <LottieAnimation type="SUCCESS" width={'90px'} />
                </div>
                <p className="modalTextExotrunk">
                    Exotrunk "{trunkName}" created successfully
                    <br />
                    <br />
                    {createdTrunkData && (
                        <>
                            <span style={{ fontWeight: 'bold' }}>
                                TRUNK ID:
                            </span>{' '}
                            <span className="trunk-id-container">
                                {createdTrunkData.id}
                                <CopyToClipboard text={createdTrunkData.id}>
                                    <span
                                        className="copy-icon"
                                        onClick={() =>
                                            openNotification({
                                                message: 'Link Copied',
                                            })
                                        }
                                    >
                                        <CopyIcon
                                            width={16}
                                            height={16}
                                            color="#276FF3"
                                        />
                                    </span>
                                </CopyToClipboard>
                            </span>
                            {/* <br />
                            <br />
                            <div style={{ textAlign: 'left', marginTop: '16px' }}>
                                <span style={{fontWeight: 'bold' }}>
                                    ACTION REQUIRED:
                                </span>{' '}
                                Please save this Trunk ID for your records. You can continue with the next steps here.
                            </div> */}
                        </>
                    )}
                </p>
            </Modal>
        );
    }

    return null;
};
