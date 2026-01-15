import { useState, useEffect, useCallback, useMemo } from 'react';
import { Tabs, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { setPageTitle } from '@aesthetics/utils';
import { BackIcon, InfoIcon } from '@exotel/iconix';
import { useExotrunkForm } from './hooks/useExotrunkForm';
import { 
    BasicInformationForm, 
    TerminationForm, 
    OriginationForm, 
    PhoneNumberForm,
    ConfigReferenceForm 
} from './components';
import ExotrunkCancelModal from './ExotrunkCancelModal';
import { ExotrunkCreateModal } from './ExotrunkCreateModal';
import './mockResponses';
import './styles.scss';

// Tab keys
const TABS = {
    BASIC: 'basic',
    TERMINATION: 'termination',
    ORIGINATION: 'origination',
    PHONE_NUMBER: 'phone_number',
    CONFIG_REF: 'config_ref',
};

// Tab descriptions - Clear explanation of each configuration step
const TAB_INFO = {
    [TABS.BASIC]: {
        title: 'Basic Information',
        description: 'Enter a unique trunk name (alphanumeric, max 16 chars). This identifies your trunk across the dashboard and API.',
        whyImportant: 'Required to create the trunk. Name must be unique within your account.',
    },
    [TABS.TERMINATION]: {
        title: 'Termination (Inbound)',
        description: 'Configure how inbound SIP traffic is authenticated before reaching your trunk.',
        whyImportant: 'Security layer for incoming calls. Choose IP allowlist for known static IPs, or credentials for dynamic environments.',
        options: ['IP Allowlist: Whitelist specific IPs (e.g., your PBX, ElevenLabs servers)', 'Username/Password: SIP REGISTER authentication', 'Both: Maximum security with dual verification'],
    },
    [TABS.ORIGINATION]: {
        title: 'Origination (Outbound)',
        description: 'Define where outbound calls are routed when using PSTN mode.',
        whyImportant: 'Tells Exotel where to send calls. Add your SIP endpoint (PBX, SBC, or voice platform like ElevenLabs).',
        options: ['Add multiple destinations for redundancy', 'Supports IP addresses and FQDNs', 'Configure transport (TCP/TLS) and port per destination'],
    },
    [TABS.PHONE_NUMBER]: {
        title: 'Phone Numbers (DIDs)',
        description: 'Attach phone numbers to this trunk for inbound call routing. Optional step.',
        whyImportant: 'DIDs are how callers reach your trunk. You can also attach numbers later from the Manage page.',
        options: ['PSTN Mode: Routes calls directly to your SIP endpoint', 'Flow Mode: Routes calls through Exotel IVR first'],
    },
    [TABS.CONFIG_REF]: {
        title: 'Configuration Reference',
        description: 'Review Exotel server IPs, transport options, and SIP URI formats before creating.',
        whyImportant: 'Helps you configure your firewall and SIP endpoint correctly.',
        options: ['Signaling server IPs to whitelist', 'Media server IP ranges for RTP', 'Authentication and routing mode reference'],
    },
};

export default function CreateExotrunk({
    setHeaderContent = () => null,
    pageTitle,
}) {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState(TABS.BASIC);
    const formHook = useExotrunkForm();

    useEffect(() => {
        setHeaderContent({
            content: 'Create SIP Trunk',
            headerIcons: true,
        });
        setPageTitle(pageTitle);
    }, [setHeaderContent, pageTitle]);

    // Generate credentials handler
    const handleGenerateCredentials = useCallback(() => {
        const username = `trunk_${Date.now().toString(36)}`;
        const password = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12);
        formHook.updateFormData('sip_username', username);
        formHook.updateFormData('sip_password', password);
    }, [formHook]);

    // Tab navigation
    const tabOrder = [TABS.BASIC, TABS.TERMINATION, TABS.ORIGINATION, TABS.PHONE_NUMBER, TABS.CONFIG_REF];
    
    const goToNextTab = useCallback(() => {
        const currentIndex = tabOrder.indexOf(activeTab);
        if (currentIndex < tabOrder.length - 1) {
            setActiveTab(tabOrder[currentIndex + 1]);
        }
    }, [activeTab, tabOrder]);

    const goToPrevTab = useCallback(() => {
        const currentIndex = tabOrder.indexOf(activeTab);
        if (currentIndex > 0) {
            setActiveTab(tabOrder[currentIndex - 1]);
        }
    }, [activeTab, tabOrder]);

    const isFirstTab = activeTab === TABS.BASIC;
    const isLastTab = activeTab === TABS.CONFIG_REF;

    // Tab items
    const tabItems = useMemo(() => [
        {
            key: TABS.BASIC,
            label: (
                <span className="tab-label">
                    <span className="tab-number">1</span>
                    Basic Info
                </span>
            ),
            children: (
                <div className="tab-content">
                    <BasicInformationForm
                        formData={formHook.formData}
                        updateFormData={formHook.updateFormData}
                        errors={formHook.errors}
                        showValidationSummary={formHook.showValidationSummary}
                    />
                </div>
            ),
        },
        {
            key: TABS.TERMINATION,
            label: (
                <span className="tab-label">
                    <span className="tab-number">2</span>
                    Termination
                </span>
            ),
            children: (
                <div className="tab-content">
                    <TerminationForm
                        formData={formHook.formData}
                        updateFormData={formHook.updateFormData}
                        errors={formHook.errors}
                        onGenerateCredentials={handleGenerateCredentials}
                    />
                </div>
            ),
        },
        {
            key: TABS.ORIGINATION,
            label: (
                <span className="tab-label">
                    <span className="tab-number">3</span>
                    Origination
                </span>
            ),
            children: (
                <div className="tab-content">
                    <OriginationForm
                        formData={formHook.formData}
                        updateFormData={formHook.updateFormData}
                        errors={formHook.errors}
                    />
                </div>
            ),
        },
        {
            key: TABS.PHONE_NUMBER,
            label: (
                <span className="tab-label">
                    <span className="tab-number">4</span>
                    Phone Numbers
                </span>
            ),
            children: (
                <div className="tab-content">
                    <PhoneNumberForm
                        formData={formHook.formData}
                        updateFormData={formHook.updateFormData}
                        errors={formHook.errors}
                        exophones={formHook.exophones}
                        exophonesLoading={formHook.exophonesLoading}
                        exophonesError={formHook.exophonesError}
                        exophonesErrorMessage={formHook.exophonesErrorMessage}
                        retryFetchExophones={formHook.retryFetchExophones}
                    />
                </div>
            ),
        },
        {
            key: TABS.CONFIG_REF,
            label: (
                <span className="tab-label">
                    <span className="tab-number">5</span>
                    Config Reference
                </span>
            ),
            children: (
                <div className="tab-content">
                    <ConfigReferenceForm />
                </div>
            ),
        },
    ], [formHook, handleGenerateCredentials]);

    return (
        <div className="create-trunk-page">
            {/* Page Header */}
            <div className="page-header">
                <div className="header-left">
                    <Button 
                        type="text" 
                        icon={<BackIcon width={14} height={14} />} 
                        onClick={() => navigate('/exotrunk')}
                        className="back-btn"
                    >
                        Back to Manage
                    </Button>
                </div>
                <div className="header-content">
                    <h1>Create New SIP Trunk</h1>
                    <p>Configure your trunk with termination, origination, and phone number settings</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="create-trunk-content">
                {/* Tab Info Banner */}
                <div className="tab-info-banner">
                    <InfoIcon width={16} height={16} color="#1890ff" />
                    <span>{TAB_INFO[activeTab]?.description}</span>
                </div>

                {/* Tabs */}
                <div className="tabs-container">
                    <Tabs
                        activeKey={activeTab}
                        onChange={setActiveTab}
                        items={tabItems}
                        tabPosition="top"
                        className="create-trunk-tabs"
                    />
                </div>

                {/* Action Buttons - Always Visible */}
                <div className="form-actions">
                    <div className="action-left">
                        <Button 
                            size="large"
                            onClick={formHook.handleCancel}
                        >
                            Cancel
                        </Button>
                    </div>
                    <div className="action-right">
                        {!isFirstTab && (
                            <Button 
                                size="large"
                                onClick={goToPrevTab}
                            >
                                Previous
                            </Button>
                        )}
                        {!isLastTab ? (
                            <Button 
                                type="primary" 
                                size="large"
                                onClick={goToNextTab}
                            >
                                Next
                            </Button>
                        ) : (
                            <Button 
                                type="primary" 
                                size="large"
                                onClick={formHook.handleSubmit}
                                loading={formHook.isSubmitting}
                            >
                                Create Trunk
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Modals */}
            <ExotrunkCancelModal
                visible={formHook.modalCancelVisible}
                onCancel={() => formHook.setModalCancelVisible(false)}
            />

            <ExotrunkCreateModal
                isSubmitting={formHook.isSubmitting}
                submissionFailed={formHook.submissionFailed}
                showSuccess={formHook.showSuccess}
                trunkName={formHook.formData.trunk_name}
                createdTrunkData={formHook.createdTrunkData}
                errorMessage={formHook.errorMessage}
                errorDetails={formHook.errorDetails}
                onSuccessClose={formHook.handleSuccessClose}
                onErrorClose={formHook.handleErrorClose}
            />
        </div>
    );
}
