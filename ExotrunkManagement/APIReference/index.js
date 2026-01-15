import React, { useState, memo } from 'react';
import { Tabs, Button, Tooltip, message, Tag, Modal, Popover, Divider } from 'antd';
import { useNavigate } from 'react-router-dom';
import { CopyIcon, BackIcon, InfoIcon } from '@exotel/iconix';
import { API_ENDPOINTS, API_ENDPOINT_LABELS, ERROR_CODES, PAGE_DESCRIPTIONS } from '../shared/constants';
import './styles.scss';

// Copy button helper
const CopyBtn = ({ text }) => {
    const handleCopy = (e) => {
        e.stopPropagation();
        try {
            navigator.clipboard.writeText(text);
            message.success('Copied!');
        } catch {
            const el = document.createElement('textarea');
            el.value = text;
            document.body.appendChild(el);
            el.select();
            document.execCommand('copy');
            document.body.removeChild(el);
            message.success('Copied!');
        }
    };
    return (
        <Tooltip title="Copy">
            <button className="copy-btn" onClick={handleCopy}>
                <CopyIcon width={14} height={14} />
            </button>
        </Tooltip>
    );
};

// API Key Popover Content
const APIKeyPopover = () => {
    // In production, these would come from the authenticated user's account
    const credentials = {
        account_sid: 'your_account_sid',
        api_key: 'your_api_key_here',
        api_token: '••••••••••••••••'
    };
    
    const [showToken, setShowToken] = useState(false);

    return (
        <div className="api-key-popover">
            <h4>API Authentication</h4>
            <p className="popover-desc">
                Use HTTP Basic Auth with API Key as username and API Token as password.
            </p>
            
            <div className="cred-row">
                <span className="cred-label">Account SID</span>
                <div className="cred-value">
                    <code>{credentials.account_sid}</code>
                    <CopyBtn text={credentials.account_sid} />
                </div>
            </div>
            
            <div className="cred-row">
                <span className="cred-label">API Key</span>
                <div className="cred-value">
                    <code>{credentials.api_key}</code>
                    <CopyBtn text={credentials.api_key} />
                </div>
            </div>
            
            <div className="cred-row">
                <span className="cred-label">API Token</span>
                <div className="cred-value">
                    <code>{showToken ? 'actual_token_value' : credentials.api_token}</code>
                    <Button size="small" type="link" onClick={() => setShowToken(!showToken)}>
                        {showToken ? 'Hide' : 'Show'}
                    </Button>
                </div>
            </div>
            
            <Divider style={{ margin: '12px 0' }} />
            
            <div className="usage-example">
                <span className="example-label">Usage in cURL:</span>
                <code className="example-code">
                    -u "api_key:api_token"
                </code>
            </div>
        </div>
    );
};

// Single endpoint component with Swagger-style design
const Endpoint = memo(({ ep }) => {
    const [expanded, setExpanded] = useState(false);
    
    const methodClass = {
        GET: 'get', POST: 'post', PUT: 'put', DELETE: 'delete', PATCH: 'patch'
    }[ep.method] || 'get';

    const copyEndpoint = (e) => {
        e.stopPropagation();
        const text = `${ep.method} ${ep.path}`;
        try {
            navigator.clipboard.writeText(text);
            message.success('Endpoint copied!');
        } catch {
            const el = document.createElement('textarea');
            el.value = text;
            document.body.appendChild(el);
            el.select();
            document.execCommand('copy');
            document.body.removeChild(el);
            message.success('Endpoint copied!');
        }
    };

    return (
        <div className={`endpoint ${methodClass} ${expanded ? 'expanded' : ''}`}>
            <div className="endpoint-header" onClick={() => setExpanded(!expanded)}>
                <span className={`method-tag ${methodClass}`}>{ep.method}</span>
                <span className="path">{ep.path}</span>
                <Tooltip title="Copy endpoint">
                    <button className="copy-endpoint-btn" onClick={copyEndpoint}>
                        <CopyIcon width={14} height={14} />
                    </button>
                </Tooltip>
                <span className="name">{ep.name}</span>
                <span className="chevron">{expanded ? '▲' : '▼'}</span>
            </div>

            {expanded && (
                <div className="endpoint-content">
                    <p className="description">{ep.desc}</p>

                    {/* Path Parameters */}
                    {ep.pathParams?.length > 0 && (
                        <div className="section">
                            <h4>Path Parameters</h4>
                            <p className="param-type-desc">The following parameters are part of the URL path:</p>
                            <table>
                                <thead><tr><th>Name</th><th>Type</th><th>Description</th><th>Example</th></tr></thead>
                                <tbody>
                                    {ep.pathParams.map((p, i) => (
                                        <tr key={i}>
                                            <td><code>{'{' + p.name + '}'}</code></td>
                                            <td><Tag>{p.type}</Tag></td>
                                            <td>{p.desc}</td>
                                            <td><code>{p.example}</code></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Query Parameters */}
                    {ep.query?.length > 0 && (
                        <div className="section">
                            <h4>Query Parameters</h4>
                            <p className="param-type-desc">
                                The following are the <strong>{ep.method}</strong> parameters sent as <code>query string</code> in the URL:
                            </p>
                            <table>
                                <thead><tr><th>Name</th><th>Type</th><th>Required</th><th>Description</th></tr></thead>
                                <tbody>
                                    {ep.query.map((p, i) => (
                                        <tr key={i}>
                                            <td><code>{p.name}</code></td>
                                            <td><Tag>{p.type}</Tag></td>
                                            <td>{p.required ? <Tag color="red">Required</Tag> : <Tag>Optional</Tag>}</td>
                                            <td>{p.desc}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Request Body */}
                    {ep.body?.length > 0 && (
                        <div className="section">
                            <h4>Request Body</h4>
                            <p className="param-type-desc">
                                The following are the <strong>{ep.method}</strong> parameters sent as <code>application/json</code> in the Body of the Request:
                            </p>
                            <table>
                                <thead><tr><th>Name</th><th>Type</th><th>Required</th><th>Description</th></tr></thead>
                                <tbody>
                                    {ep.body.map((p, i) => (
                                        <tr key={i}>
                                            <td><code>{p.name}</code></td>
                                            <td><Tag>{p.type}</Tag>{p.enum && <span className="enum-vals"> ({p.enum.join(' | ')})</span>}</td>
                                            <td>{p.required ? <Tag color="red">Required</Tag> : <Tag>Optional</Tag>}</td>
                                            <td>{p.desc}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Example Request & Response */}
                    <div className="examples">
                        {ep.exampleRequest && (
                            <div className="example-block">
                                <div className="example-header">
                                    <span>Example Request</span>
                                    <CopyBtn text={ep.exampleRequest} />
                                </div>
                                <pre>{ep.exampleRequest}</pre>
                            </div>
                        )}
                        {ep.exampleResponse && (
                            <div className="example-block">
                                <div className="example-header">
                                    <span>Example Response</span>
                                    <CopyBtn text={ep.exampleResponse} />
                                </div>
                                <pre>{ep.exampleResponse}</pre>
                            </div>
                        )}
                    </div>

                    {/* Response Codes */}
                    {ep.responses?.length > 0 && (
                        <div className="section responses">
                            <h4>Responses</h4>
                            <div className="response-list">
                                {ep.responses.map((r, i) => (
                                    <div key={i} className={`response-item status-${Math.floor(r.code/100)}xx`}>
                                        <span className="code">{r.code}</span>
                                        <span className="desc">{r.desc}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
});

// Error codes table
const ErrorCodesTable = memo(() => (
    <div className="error-codes">
        <table>
            <thead><tr><th>Code</th><th>HTTP</th><th>Message</th><th>Resolution</th></tr></thead>
            <tbody>
                {ERROR_CODES.map((e, i) => (
                    <tr key={i}>
                        <td><code>{e.code}</code></td>
                        <td><span className={`http-badge status-${Math.floor(e.http/100)}xx`}>{e.http}</span></td>
                        <td>{e.message}</td>
                        <td>{e.resolution}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
));

const APIReference = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('trunk');
    const pageInfo = PAGE_DESCRIPTIONS.apiReference;

    const tabs = [
        ...Object.entries(API_ENDPOINTS).map(([key, endpoints]) => ({
            key,
            label: API_ENDPOINT_LABELS[key],
            children: (
                <div className="endpoints-container">
                    {endpoints.map((ep, i) => <Endpoint key={i} ep={ep} />)}
                </div>
            )
        })),
        {
            key: 'errors',
            label: 'Error Codes',
            children: <ErrorCodesTable />
        }
    ];

    return (
        <div className="swagger-api-reference">
            {/* Header */}
            <header className="api-header">
                <div className="header-left">
                    <Button type="text" onClick={() => navigate('/exotrunk')} className="back-btn">
                        <BackIcon width={16} height={16} /> Back
                    </Button>
                    <div className="title-section">
                        <div className="title-row">
                            <h1>{pageInfo.title}</h1>
                            <Tooltip 
                                title={
                                    <div className="page-tooltip">
                                        <p>{pageInfo.description}</p>
                                        <p><strong>Authentication:</strong> {pageInfo.authInfo}</p>
                                    </div>
                                }
                                placement="bottomLeft"
                                overlayStyle={{ maxWidth: 400 }}
                            >
                                <span className="info-icon-wrapper">
                                    <InfoIcon width={16} height={16} color="#666" />
                                </span>
                            </Tooltip>
                            <span className="version">v2</span>
                        </div>
                        <p className="page-subtitle">{pageInfo.subtitle}</p>
                    </div>
                </div>
                <div className="header-right">
                    <Popover 
                        content={<APIKeyPopover />} 
                        title={null}
                        trigger="click"
                        placement="bottomRight"
                        overlayClassName="api-key-popover-overlay"
                    >
                        <Button type="default" className="api-key-btn">
                            🔑 API Key
                        </Button>
                    </Popover>
                    <a href="https://github.com/exotel/exotel-vsip-trunk-Configuration-API" target="_blank" rel="noopener noreferrer" className="github-btn">
                        GitHub
                    </a>
                </div>
            </header>

            {/* API Info Bar */}
            <div className="api-info-bar">
                <div className="info-item">
                    <span className="label">Base URL</span>
                    <code>https://api.in.exotel.com</code>
                    <CopyBtn text="https://api.in.exotel.com" />
                </div>
                <div className="info-item">
                    <span className="label">Auth</span>
                    <code>Basic Auth</code>
                </div>
                <div className="info-item">
                    <span className="label">Content-Type</span>
                    <code>application/json</code>
                </div>
            </div>

            {/* Tabs with endpoints */}
            <div className="api-content">
                <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabs} />
            </div>
        </div>
    );
};

export default memo(APIReference);
