import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';
import amplitudeService from '../../../../services/amplitudeService';
import { exotrunkService, exophonesService } from '../services';
import { validateExotrunkForm, getMissingRequiredFields, isFormComplete } from '../validation';

export const useExotrunkForm = () => {
    const navigate = useNavigate();

    // Form data state
    const [formData, setFormData] = useState({
        // Basic Info
        trunk_name: '',
        alias: '',
        nso_code: 'ANY-ANY',
        domain_name: '',
        
        // Termination (inbound) configuration
        termination_auth_type: 'ip_allowlist', // 'ip_allowlist', 'credentials', 'ip_and_credentials'
        allowlist_ips: [], // Array of { ip: string, mask: number }
        sip_username: '',
        sip_password: '',
        
        // Origination (outbound) configuration - Multiple URIs
        destination_uris: [], // Array of { destination, port, transport, type, uri }
        
        // Phone Numbers (optional) - Multiple DIDs
        phone_numbers: [], // Array of { number: string, mode: 'pstn' | 'flow' }
    });

    // Form state
    const [errors, setErrors] = useState({});
    const [touchedFields, setTouchedFields] = useState({});
    const [showValidationSummary, setShowValidationSummary] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submissionFailed, setSubmissionFailed] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [createdTrunkData, setCreatedTrunkData] = useState(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [errorDetails, setErrorDetails] = useState(null);

    // Exophones state
    const [exophones, setExophones] = useState([]);
    const [exophonesLoading, setExophonesLoading] = useState(false);
    const [exophonesError, setExophonesError] = useState(false);
    const [exophonesErrorMessage, setExophonesErrorMessage] = useState('');

    // Modal state
    const [modalCancelVisible, setModalCancelVisible] = useState(false);

    // Initialize form
    useEffect(() => {
        fetchExophones();
    }, []);

    // Fetch exophones
    const fetchExophones = async () => {
        try {
            setExophonesLoading(true);
            setExophonesError(false);
            setExophonesErrorMessage('');
            
            const response = await exophonesService.getExophones();
            
            if (response.data.code === 200) {
                setExophones(response.data.data.exophones || []);
                setExophonesError(false);
            } else {
                throw new Error(response.data.message || 'Failed to fetch exophones');
            }
        } catch (error) {
            console.error('❌ Error fetching exophones:', error);
            console.error('🔍 Error details:', {
                message: error.message,
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                config: {
                    url: error.config?.url,
                    method: error.config?.method,
                    headers: error.config?.headers
                }
            });
            
            setExophonesError(true);
            setExophones([]);
            
            let errorMessage = 'Failed to load exophones';
            if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
                errorMessage = 'Request timed out. Please check your connection and try again.';
            } else if (error.response?.status === 404) {
                errorMessage = 'Exophones service not found. Please contact support.';
            } else if (error.response?.status >= 500) {
                errorMessage = 'Server error. Please try again later.';
            } else if (error.response?.status === 401) {
                errorMessage = 'Authentication failed. Please refresh the page.';
            } else if (error.response?.status === 403) {
                errorMessage = 'Access denied. You may not have permission to view exophones.';
            } else if (!navigator.onLine) {
                errorMessage = 'No internet connection. Please check your network and try again.';
            }
            
            setExophonesErrorMessage(errorMessage);
            message.error(errorMessage);
        } finally {
            setExophonesLoading(false);
        }
    };

    const retryFetchExophones = () => {
        fetchExophones();
    };

    // Form validation
    const validateForm = useCallback((showSummary = true) => {
        const newErrors = validateExotrunkForm(formData);
        setErrors(newErrors);
        
        if (showSummary) {
            setShowValidationSummary(true);
        }
        
        // Mark all fields as touched on submit
        const allTouched = Object.keys(formData).reduce((acc, key) => {
            acc[key] = true;
            return acc;
        }, {});
        setTouchedFields(allTouched);
        
        return Object.keys(newErrors).length === 0;
    }, [formData]);

    // Validate single field (for real-time validation)
    const validateField = useCallback((field, value) => {
        const singleFieldData = { ...formData, [field]: value };
        const fieldErrors = validateExotrunkForm(singleFieldData, { 
            validateOnlyTouched: true, 
            touchedFields: { ...touchedFields, [field]: true } 
        });
        
        setErrors(prev => ({
            ...prev,
            [field]: fieldErrors[field] || null,
        }));
    }, [formData, touchedFields]);

    // Check form completeness
    const formComplete = isFormComplete(formData);
    const missingFields = getMissingRequiredFields(formData);

    // Form submission
    const handleSubmit = async () => {
        if (!validateForm()) return;

        try {
            setIsSubmitting(true);
            resetSubmissionState();

            const payload = buildSubmissionPayload(formData);
            const response = await exotrunkService.createExotrunk(payload);
            
            handleSubmissionSuccess(response);
        } catch (error) {
            handleSubmissionError(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Success handling
    const handleSubmissionSuccess = (response) => {
        setCreatedTrunkData(response.data.body);
        setShowSuccess(true);
        trackSuccessAnalytics(response);
    };

    const trackSuccessAnalytics = (response) => {
        amplitudeService.trackEvent('ExoTrunk Created', {
            trunk_id: response.data.body.id,
            trunk_name: response.data.body.trunk_name,
            creation_steps: response.data.body.creation_steps,
        });
    };

    // Error handling
    const handleSubmissionError = (error) => {
        trackErrorAnalytics(error);
        setSubmissionFailed(true);

        const status = error.response?.status;
        const errorData = error.response?.data;

        if (status === 400) {
            handleValidationError(errorData);
        } else if (status === 422) {
            handleConflictError(errorData);
        } else if (status === 429) {
            handleRateLimitError(errorData);
        } else if (status === 404) {
            handleNotFoundError(errorData);
        } else if (status >= 500) {
            handleServerError(errorData, status);
        } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
            handleTimeoutError(error);
        } else {
            handleGenericError(error, errorData);
        }
    };

    const trackErrorAnalytics = (error) => {
        amplitudeService.trackEvent('ExoTrunk Creation Failed', {
            error_message: error.message,
            error_type: error.response?.status || 'unknown',
            trunk_name: formData?.trunk_name,
        });
    };

    // Error handlers
    const handleValidationError = (errorData) => {
        setErrorMessage('Validation failed. Please check the form fields.');
        setErrorDetails({
            type: 'validation',
            details: errorData?.details || {},
            message: errorData?.error || 'Validation failed',
        });
        message.error('Please fix the validation errors below');
    };

    const handleConflictError = (errorData) => {
        setErrorMessage(errorData?.message || 'Resource conflict');
        setErrorDetails({
            type: 'conflict',
            message: errorData?.message,
            existingResourceId: errorData?.existing_resource_id,
            code: errorData?.code,
        });
        message.error(errorData?.message || 'Resource conflict');
    };

    const handleRateLimitError = (errorData) => {
        setErrorMessage('Too many requests. Please try again later.');
        setErrorDetails({
            type: 'rate_limit',
            retryAfter: errorData?.retry_after,
            limit: errorData?.limit,
            remaining: errorData?.remaining,
            resetTime: errorData?.reset_time,
        });
        message.error('Rate limit exceeded. Please wait before trying again.');
    };

    const handleNotFoundError = (errorData) => {
        setErrorMessage('Resource not found');
        setErrorDetails({
            type: 'not_found',
            message: errorData?.message,
            resourceType: errorData?.resource_type,
            resourceId: errorData?.resource_id,
        });
        message.error('Resource not found');
    };

    const handleServerError = (errorData, status) => {
        setErrorMessage('Server error. Please try again.');
        setErrorDetails({
            type: 'server_error',
            status: status,
            message: errorData?.message || 'Internal server error',
        });
        message.error('Server error. Please try again later.');
    };

    const handleTimeoutError = (error) => {
        setErrorMessage('Connection timeout. Please check your internet connection.');
        setErrorDetails({
            type: 'timeout',
            message: 'Request timed out. Please try again.',
        });
        message.error('Connection timeout. Please try again.');
    };

    const handleGenericError = (error, errorData) => {
        setErrorMessage(
            errorData?.message ||
                error.message ||
                'Failed to create ExoTrunk'
        );
        setErrorDetails({
            type: 'generic',
            message:
                errorData?.message ||
                error.message ||
                'An unexpected error occurred',
        });
        message.error(
            errorData?.message || 'Failed to create ExoTrunk'
        );
    };

    // Utility functions
    const buildSubmissionPayload = (formData) => {
        // Build full payload with all configuration
        const payload = {
            trunk_name: formData.trunk_name,
            nso_code: formData.nso_code || 'ANY-ANY',
        };

        // Add Termination (inbound) configuration
        if (formData.termination_auth_type) {
            payload.termination = {
                auth_type: formData.termination_auth_type,
            };

            // Add IP allowlist if applicable (multiple IPs)
            if (formData.termination_auth_type === 'ip_allowlist' || formData.termination_auth_type === 'ip_and_credentials') {
                if (formData.allowlist_ips && formData.allowlist_ips.length > 0) {
                    payload.termination.allowlist_ips = formData.allowlist_ips;
                }
            }

            // Add credentials if applicable
            if (formData.termination_auth_type === 'credentials' || formData.termination_auth_type === 'ip_and_credentials') {
                if (formData.sip_username && formData.sip_password) {
                    payload.termination.sip_username = formData.sip_username;
                    payload.termination.sip_password = formData.sip_password;
                }
            }
        }

        // Add Origination (outbound) configuration - Multiple URIs
        if (formData.destination_uris && formData.destination_uris.length > 0) {
            payload.origination = {
                destination_uris: formData.destination_uris.map(uri => ({
                    destination: uri.destination,
                    port: uri.port,
                    transport: uri.transport,
                    type: uri.type,
                })),
            };
        }

        // Add Phone Numbers configuration (optional) - Multiple DIDs
        if (formData.phone_numbers && formData.phone_numbers.length > 0) {
            payload.phone_numbers = formData.phone_numbers.map(phone => ({
                number: phone.number,
                mode: phone.mode,
            }));
        }

        return payload;
    };

    const resetSubmissionState = () => {
        setSubmissionFailed(false);
        setErrorMessage('');
        setErrorDetails(null);
    };

    // Modal handlers
    const handleCancel = () => {
        setModalCancelVisible(true);
    };

    const handleSuccessClose = () => {
        setShowSuccess(false);
        navigate('/exotrunk');
    };

    const handleErrorClose = () => {
        setSubmissionFailed(false);
        setErrorMessage('');
        setErrorDetails(null);
    };

    // Form field handlers
    const updateFormData = useCallback((field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value,
        }));
        
        // Mark field as touched
        setTouchedFields(prev => ({
            ...prev,
            [field]: true,
        }));
        
        // Real-time validation for touched fields
        validateField(field, value);
    }, [validateField]);

    // Mark field as touched (for blur events)
    const touchField = useCallback((field) => {
        setTouchedFields(prev => ({
            ...prev,
            [field]: true,
        }));
    }, []);

    return {
        // Form data
        formData,
        updateFormData,
        touchField,
        
        // Form state
        errors,
        touchedFields,
        isSubmitting,
        submissionFailed,
        showSuccess,
        createdTrunkData,
        errorMessage,
        errorDetails,
        
        // Form validation
        formComplete,
        missingFields,
        showValidationSummary,
        setShowValidationSummary,
        
        // Exophones
        exophones,
        exophonesLoading,
        exophonesError,
        exophonesErrorMessage,
        retryFetchExophones,
        
        // Modals
        modalCancelVisible,
        setModalCancelVisible,
        
        // Actions
        handleSubmit,
        handleCancel,
        handleSuccessClose,
        handleErrorClose,
        validateForm,
        validateField,
    };
};
