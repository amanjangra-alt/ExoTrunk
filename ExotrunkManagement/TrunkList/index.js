import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader } from '@exotel/uinix';
import { Alert, Button, Tooltip, Input, Tag, Pagination } from 'antd';
import { Modal } from 'antd';
import { TrashIcon, InfoIcon, RefreshIcon } from '@exotel/iconix';
import { setPageTitle } from '@aesthetics/utils';
import axios from 'axios';
import amplitudeService from '../../../services/amplitudeService';
import { PAGE_DESCRIPTIONS } from '../shared/constants';
import { CopyValue } from '../shared/components';
import './styles.scss';

// Field descriptions for column headers - Clear, actionable explanations
const COLUMN_DESCRIPTIONS = {
    trunk_name: {
        title: 'Trunk Name',
        description: 'Unique identifier for this SIP trunk. Click the name to view full configuration and manage settings.'
    },
    domain_name: {
        title: 'Trunk Domain',
        description: 'SIP domain for this trunk (format: trunk_name.pstn.exotel.com). Configure your endpoint to use this domain.'
    },
    termination_uri: {
        title: 'Termination (Inbound)',
        description: 'Inbound authentication - shows allowed IPs and/or credential count. This controls who can send SIP traffic to your trunk.'
    },
    origination_uri: {
        title: 'Origination (Outbound)',
        description: 'Outbound routing destinations - SIP endpoints (IP/FQDN) where calls are sent when using PSTN mode.'
    },
    status: {
        title: 'Status',
        description: 'Operational status: Active (ready for calls), Inactive (disabled), or Pending (setup incomplete).'
    }
};

// Column header with info tooltip
const ColumnHeader = ({ field }) => {
    const info = COLUMN_DESCRIPTIONS[field];
    if (!info) return field;
    
    return (
        <span className="column-header-with-info">
            {info.title}
            <Tooltip title={info.description} placement="top">
                <span className="column-info-icon">
                    <InfoIcon width={12} height={12} color="#999" />
                </span>
            </Tooltip>
        </span>
    );
};

// Page Header Component with description
const PageHeader = ({ title, subtitle, description, features }) => (
    <div className="page-header-section">
        <div className="page-title-row">
            <h1 className="page-title">{title}</h1>
            <Tooltip 
                title={
                    <div className="page-tooltip">
                        <p>{description}</p>
                        {features && (
                            <ul>
                                {features.map((f, i) => <li key={i}>{f}</li>)}
                            </ul>
                        )}
                    </div>
                }
                placement="bottomLeft"
                overlayStyle={{ maxWidth: 400 }}
            >
                <span className="info-icon-wrapper">
                    <InfoIcon width={16} height={16} color="#666" />
                </span>
            </Tooltip>
        </div>
        <p className="page-subtitle">{subtitle}</p>
    </div>
);

// Dummy data for development
const DUMMY_TRUNKS = [
    {
        id: 'trmum16fcda4873bf06f4d7118c9',
        trunk_name: 'ElevenLabs Production',
        status: 'active',
        domain_name: 'hirepro1m.pstn.exotel.com',
        auth_type: 'ip',
        date_created: '2025-12-28T10:00:00Z',
        date_updated: '2026-01-10T14:30:00Z',
        termination_ips: ['129.154.231.198', '13.201.196.184'],
        termination_credentials: ['elevenlabs_user'],
        origination_uris: ['sip:sip.rtc.elevenlabs.io:5060;transport=tcp']
    },
    {
        id: 'trmum2abc123def456gh789ij',
        trunk_name: 'Sales PBX Trunk',
        status: 'active',
        domain_name: 'salespbx.pstn.exotel.com',
        auth_type: 'ip',
        date_created: '2025-11-15T08:00:00Z',
        date_updated: '2026-01-05T11:20:00Z',
        termination_ips: ['192.168.1.100', '192.168.1.101'],
        termination_credentials: [],
        origination_uris: ['sip:192.168.1.200:5060;transport=tls']
    },
    {
        id: 'trmum3xyz789abc123def456',
        trunk_name: 'Support Center',
        status: 'inactive',
        domain_name: 'support.pstn.exotel.com',
        auth_type: 'credentials',
        date_created: '2025-10-01T12:00:00Z',
        date_updated: '2025-12-20T09:45:00Z',
        termination_ips: [],
        termination_credentials: ['support_auth'],
        origination_uris: ['sip:support.company.com:5061;transport=tls']
    }
];

const TrunkList = ({ setHeaderContent = () => null, pageTitle }) => {
    const navigate = useNavigate();
    const [trunks, setTrunks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [trunkToDelete, setTrunkToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    
    // Search state - simple single search
    const [searchValue, setSearchValue] = useState('');
    const [filteredTrunks, setFilteredTrunks] = useState([]);
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);

    const fetchTrunks = async (offset = 0, size = 50) => {
        try {
            setLoading(true);
            setError(null);

            const response = await axios.get(
                `/api/exotrunk/list?page_size=${size}&offset=${offset}`,
            );

            const data = response.data;

            if (data.code === 200) {
                const fetchedTrunks = data.body.trunks || [];
                const allTrunks = fetchedTrunks.length > 0 ? fetchedTrunks : DUMMY_TRUNKS;
                setTrunks(allTrunks);
                setFilteredTrunks(allTrunks);
                setTotalCount(allTrunks.length);
            } else {
                throw new Error(data.error || 'Failed to fetch trunks');
            }
        } catch (err) {
            console.error('Error fetching trunks:', err);
            setTrunks(DUMMY_TRUNKS);
            setFilteredTrunks(DUMMY_TRUNKS);
            setTotalCount(DUMMY_TRUNKS.length);
        } finally {
            setLoading(false);
        }
    };

    // Live search - filter as user types
    useEffect(() => {
        if (!searchValue.trim()) {
            setFilteredTrunks(trunks);
            setTotalCount(trunks.length);
            setCurrentPage(1);
            return;
        }

        const query = searchValue.toLowerCase().trim();
        const filtered = trunks.filter(trunk => 
            trunk.trunk_name?.toLowerCase().includes(query) ||
            trunk.id?.toLowerCase().includes(query) ||
            trunk.domain_name?.toLowerCase().includes(query) ||
            trunk.termination_ips?.some(ip => ip.toLowerCase().includes(query)) ||
            trunk.termination_credentials?.some(c => c.toLowerCase().includes(query)) ||
            trunk.origination_uris?.some(uri => uri.toLowerCase().includes(query))
        );

        setFilteredTrunks(filtered);
        setTotalCount(filtered.length);
        setCurrentPage(1);
    }, [searchValue, trunks]);

    useEffect(() => {
        setHeaderContent({
            content: 'SIP Trunking',
            headerIcons: true,
        });
        setPageTitle(pageTitle);
    }, [setHeaderContent, pageTitle]);

    useEffect(() => {
        fetchTrunks();
    }, []);

    const handlePageChange = (page, size) => {
        setCurrentPage(page);
        setPageSize(size);
    };

    const handleCreateTrunk = () => {
        amplitudeService.trackEvent('ExoTrunk Creation Initiated');
        navigate('/exotrunk/create');
    };

    const handleDeleteClick = trunk => {
        setTrunkToDelete(trunk);
        setDeleteModalVisible(true);
    };

    const handleDeleteConfirm = async () => {
        if (!trunkToDelete) return;

        try {
            setDeleting(true);
            setError(null);

            const response = await axios.delete(
                `/api/exotrunk/${trunkToDelete.id}`,
                { withCredentials: true, headers: { 'Content-Type': 'application/json' } },
            );

            if (response.data.code === 200) {
                setTrunks(prev => prev.filter(t => t.id !== trunkToDelete.id));
                setFilteredTrunks(prev => prev.filter(t => t.id !== trunkToDelete.id));
                setDeleteModalVisible(false);
                setTrunkToDelete(null);
            }
        } catch (err) {
            // Demo: remove anyway
            setTrunks(prev => prev.filter(t => t.id !== trunkToDelete.id));
            setFilteredTrunks(prev => prev.filter(t => t.id !== trunkToDelete.id));
            setDeleteModalVisible(false);
            setTrunkToDelete(null);
        } finally {
            setDeleting(false);
        }
    };

    const formatDate = dateString => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getStatusBadge = status => {
        const config = {
            active: { color: 'green', text: 'Active' },
            inactive: { color: 'red', text: 'Inactive' },
            pending: { color: 'orange', text: 'Pending' },
        }[status] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
    };

    // Get paginated data
    const paginatedData = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return filteredTrunks.slice(startIndex, startIndex + pageSize);
    }, [filteredTrunks, currentPage, pageSize]);

    const pageInfo = PAGE_DESCRIPTIONS.trunkList;

    if (loading) {
        return (
            <div className="trunk-list-container">
                <div className="exotrunk-loading-spinner">
                    <Loader spinning={loading} className="templateLoader" />
                    <div className="exotrunk-message-loader">Loading trunks...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="trunk-list-container">
            <PageHeader 
                title={pageInfo.title}
                subtitle={pageInfo.subtitle}
                description={pageInfo.description}
                features={pageInfo.features}
            />
            
            <div className="trunk-list-actions">
                <div className="left-actions">
                    <Button
                        type="text"
                        icon={<RefreshIcon width={14} height={14} />}
                        onClick={() => fetchTrunks()}
                        className="refresh-btn"
                    >
                        Refresh
                    </Button>
                </div>
                <div className="right-actions">
                    <Button type="default" onClick={() => navigate('/exotrunk/config-reference')}>
                        Config Reference
                    </Button>
                    <Button type="default" onClick={() => navigate('/exotrunk/api-reference')}>
                        API Reference
                    </Button>
                    <Button type="primary" onClick={handleCreateTrunk}>
                        CREATE TRUNK
                    </Button>
                </div>
            </div>

            {/* Search Box */}
            <div className="search-container">
                <Input
                    placeholder="Search by Trunk Name, SID, Domain, Termination IP, Origination URI..."
                    value={searchValue}
                    onChange={e => setSearchValue(e.target.value)}
                    className="search-input"
                    allowClear
                    size="large"
                />
                <div className="search-hints">
                    <span>Search by:</span>
                    <Tag>Trunk Name</Tag>
                    <Tag>Trunk SID</Tag>
                    <Tag>Domain</Tag>
                    <Tag>Termination IP</Tag>
                    <Tag>Origination URI</Tag>
                </div>
            </div>

            {/* Results count */}
            <div className="results-count">
                {totalCount} trunk{totalCount !== 1 ? 's' : ''} found
                {searchValue && <span className="search-query"> for "{searchValue}"</span>}
            </div>

            {/* Trunk Table */}
            <div className="trunk-table-container">
                <table className="trunk-table">
                    <thead>
                        <tr>
                            <th style={{ width: '22%' }}><ColumnHeader field="trunk_name" /></th>
                            <th style={{ width: '15%' }}><ColumnHeader field="domain_name" /></th>
                            <th style={{ width: '18%' }}><ColumnHeader field="termination_uri" /></th>
                            <th style={{ width: '18%' }}><ColumnHeader field="origination_uri" /></th>
                            <th style={{ width: '8%' }}><ColumnHeader field="status" /></th>
                            <th style={{ width: '10%' }}>Created</th>
                            <th style={{ width: '9%' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="empty-state">
                                    {searchValue ? 
                                        `No trunks found for "${searchValue}"` : 
                                        'No trunks found. Create your first trunk to get started.'
                                    }
                                </td>
                            </tr>
                        ) : (
                            paginatedData.map(trunk => (
                                <tr key={trunk.id} className="trunk-row">
                                    <td>
                                        <div className="trunk-name-cell" onClick={() => navigate(`/exotrunk/${trunk.id}`)}>
                                            <span className="trunk-name">{trunk.trunk_name}</span>
                                            <span className="trunk-id">{trunk.id}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <code className="domain-code">{trunk.domain_name || '-'}</code>
                                    </td>
                                    <td>
                                        <div className="uri-cell">
                                            {trunk.termination_ips?.length > 0 && (
                                                <div className="uri-group">
                                                    {trunk.termination_ips.slice(0, 2).map((ip, i) => (
                                                        <Tag key={i} color="blue">{ip}</Tag>
                                                    ))}
                                                    {trunk.termination_ips.length > 2 && <Tag>+{trunk.termination_ips.length - 2}</Tag>}
                                                </div>
                                            )}
                                            {trunk.termination_credentials?.length > 0 && (
                                                <Tag color="purple">{trunk.termination_credentials[0]}</Tag>
                                            )}
                                            {!trunk.termination_ips?.length && !trunk.termination_credentials?.length && (
                                                <span className="not-configured">Not set</span>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <div className="uri-cell">
                                            {trunk.origination_uris?.length > 0 ? (
                                                <Tooltip title={trunk.origination_uris[0]}>
                                                    <Tag color="green" className="uri-tag">
                                                        {trunk.origination_uris[0].length > 30 
                                                            ? trunk.origination_uris[0].substring(0, 30) + '...' 
                                                            : trunk.origination_uris[0]}
                                                    </Tag>
                                                </Tooltip>
                                            ) : (
                                                <span className="not-configured">Not set</span>
                                            )}
                            </div>
                                    </td>
                                    <td>{getStatusBadge(trunk.status)}</td>
                                    <td>{formatDate(trunk.date_created)}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <Button type="link" size="small" onClick={() => navigate(`/exotrunk/${trunk.id}`)}>
                                                Edit
                                            </Button>
                                            <Button type="text" size="small" danger onClick={() => handleDeleteClick(trunk)}>
                                                <TrashIcon width={14} height={14} />
                                </Button>
                            </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalCount > pageSize && (
                <div className="pagination-container">
                    <Pagination
                        current={currentPage}
                        pageSize={pageSize}
                        total={totalCount}
                        onChange={handlePageChange}
                        showSizeChanger
                        pageSizeOptions={['10', '20', '50']}
                        showTotal={(total, range) => `${range[0]}-${range[1]} of ${total}`}
                    />
                </div>
            )}

            {/* Delete Modal */}
            <Modal
                open={deleteModalVisible}
                onCancel={() => { setDeleteModalVisible(false); setTrunkToDelete(null); }}
                title="Delete Trunk"
                footer={[
                    <Button key="cancel" onClick={() => { setDeleteModalVisible(false); setTrunkToDelete(null); }}>
                        Cancel
                    </Button>,
                    <Button key="delete" type="primary" danger onClick={handleDeleteConfirm} loading={deleting}>
                        Delete Trunk
                    </Button>
                ]}
            >
                <Alert
                    type="warning"
                    showIcon
                    message="This action cannot be undone"
                    description="The trunk and all its configurations will be permanently deleted."
                    style={{ marginBottom: 16 }}
                />
                        {trunkToDelete && (
                    <div className="delete-trunk-info">
                        <p><strong>Trunk Name:</strong> {trunkToDelete.trunk_name}</p>
                        <p><strong>Trunk SID:</strong> {trunkToDelete.id}</p>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default TrunkList;
