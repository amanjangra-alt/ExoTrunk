/**
 * ExoTrunk Module Type Definitions
 * Provides type safety for JavaScript components
 */

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
    code: number;
    status: string;
    body: T;
    error?: string;
    message?: string;
}

export interface PaginationInfo {
    page_size: number;
    offset: number;
    first_page_uri: string | null;
    prev_page_uri: string | null;
    next_page_uri: string | null;
}

// ============================================
// Trunk Types
// ============================================

export type TrunkStatus = 'active' | 'inactive' | 'pending' | 'deleted';
export type RoutingMode = 'pstn' | 'flow';
export type TransportProtocol = 'TCP' | 'UDP' | 'TLS';
export type AuthType = 'ip_whitelist' | 'credentials';

export interface Trunk {
    id: string;
    trunk_name: string;
    status: TrunkStatus;
    domain_name: string;
    auth_type: AuthType;
    nso_code: string;
    alias?: string;
    date_created: string;
    date_updated: string;
    phone_numbers?: PhoneNumberMapping[];
    whitelisted_ips?: WhitelistedIP[];
    destination_uris?: DestinationURI[];
}

export interface TrunkListResponse {
    trunks: Trunk[];
    pagination: PaginationInfo;
}

// ============================================
// Phone Number Types
// ============================================

export interface PhoneNumberMapping {
    id: string;
    phone_number_sid?: string;
    phone_number: string;
    mode: RoutingMode;
    data?: PhoneNumberData;
}

export interface PhoneNumberData {
    id: string;
    phone_number: string;
    mode: RoutingMode;
    date_created: string;
}

// ============================================
// IP Whitelisting Types
// ============================================

export interface WhitelistedIP {
    ip: string;
    mask?: number;
    data?: WhitelistedIPData;
}

export interface WhitelistedIPData {
    ip: string;
    mask: number;
    date_created: string;
}

// ============================================
// Destination URI Types
// ============================================

export interface DestinationURI {
    destination: string;
    ip?: string;
    port?: number;
    transport?: TransportProtocol;
    data?: DestinationURIData;
}

export interface DestinationURIData {
    destination: string;
    priority: number;
    weight: number;
    date_created: string;
}

// ============================================
// Form Data Types
// ============================================

export interface CreateTrunkFormData {
    trunk_name: string;
    alias?: string;
    nso_code: string;
    domain_name?: string;
    mobile_did: string;
    routing_mode: RoutingMode;
    ip?: string;
    mask?: number;
    transport: TransportProtocol;
    destination_ip?: string;
    destination_port?: string;
}

export interface AttachPhoneFormData {
    phone_number: string;
    mode: RoutingMode;
}

export interface AddIPFormData {
    ips: string;
}

export interface AddURIFormData {
    ip: string;
    port: string;
    transport: TransportProtocol;
}

export interface UpdateAliasFormData {
    alias: string;
}

// ============================================
// Modal State Types
// ============================================

export type ModalType = 
    | 'attach' 
    | 'updateRouting' 
    | 'addIPs' 
    | 'addURI' 
    | 'alias' 
    | 'confirm';

export interface ModalState<T = any> {
    visible: boolean;
    loading: boolean;
    error: string | null;
    type: ModalType | null;
    data: T | null;
}

// ============================================
// Hook Return Types
// ============================================

export interface UseModalReturn<T = any> {
    visible: boolean;
    loading: boolean;
    error: string | null;
    type: ModalType | null;
    data: T | null;
    open: (type: ModalType, data?: T) => void;
    close: () => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    setData: (data: T) => void;
}

export interface UseFetchReturn<T> {
    data: T | null;
    loading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

// ============================================
// Component Props Types
// ============================================

export interface TrunkListProps {
    setHeaderContent?: (content: { content: string; headerIcons: boolean }) => void;
    pageTitle?: string;
}

export interface TrunkDetailsProps {
    setHeaderContent?: (content: any) => void;
    pageTitle?: string;
}

export interface CreateExotrunkProps {
    setHeaderContent?: (content: any) => void;
    pageTitle?: string;
}

export interface CopyValueProps {
    value: string;
    label?: string;
    showLabel?: boolean;
}

export interface DataListProps<T> {
    title: string;
    items: T[];
    renderItem: (item: T, index: number) => React.ReactNode;
    emptyText?: string;
    actions?: React.ReactNode;
    loading?: boolean;
}

export interface RoutingBadgeProps {
    mode: RoutingMode;
}

export interface StatusBadgeProps {
    status: TrunkStatus | string;
}

export interface MethodBadgeProps {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
}

// ============================================
// Region Configuration Types
// ============================================

export interface RegionConfig {
    name: string;
    type: 'Data Center' | 'Cloud';
    fqdn: string;
    sigIPs: string[];
    mediaIPs: string[];
    ports: {
        tcp: number;
        tls: number;
    };
}

export interface TransportConfig {
    value: TransportProtocol;
    port: number;
    encryption: string;
    useCase: string;
}

// ============================================
// API Endpoint Documentation Types
// ============================================

export interface APIEndpoint {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    path: string;
    name: string;
    desc: string;
    request?: APIParam[];
    query?: APIParam[];
}

export interface APIParam {
    field: string;
    type: string;
    req?: boolean;
    note?: string;
}

export interface ErrorCode {
    code: number;
    http: number;
    message: string;
    resolution: string;
}

// ============================================
// Service Types
// ============================================

export interface ExotrunkService {
    // Trunk operations
    listTrunks: (pageSize?: number, offset?: number) => Promise<ApiResponse<TrunkListResponse>>;
    getTrunk: (trunkSid: string) => Promise<ApiResponse<Trunk>>;
    createExotrunk: (data: CreateTrunkFormData) => Promise<ApiResponse<Trunk>>;
    deleteTrunk: (trunkSid: string) => Promise<ApiResponse<void>>;
    
    // Phone number operations
    attachPhoneNumber: (trunkSid: string, phoneNumber: string, mode: RoutingMode) => Promise<ApiResponse<PhoneNumberMapping>>;
    updatePhoneRouting: (trunkSid: string, phoneId: string, mode: RoutingMode, phoneNumber: string) => Promise<ApiResponse<PhoneNumberMapping>>;
    detachPhoneNumber: (trunkSid: string, phoneId: string) => Promise<ApiResponse<void>>;
    getAvailablePhones: () => Promise<ApiResponse<{ exophones: string[] }>>;
    
    // IP whitelist operations
    addWhitelistedIPs: (trunkSid: string, ips: string) => Promise<ApiResponse<WhitelistedIP[]>>;
    removeWhitelistedIP: (trunkSid: string, ip: string) => Promise<ApiResponse<void>>;
    
    // Destination URI operations
    addDestinationURI: (trunkSid: string, data: { ip: string; port: string; transport: TransportProtocol }) => Promise<ApiResponse<DestinationURI>>;
    removeDestinationURI: (trunkSid: string, destination: string) => Promise<ApiResponse<void>>;
    
    // Settings operations
    updateSetting: (trunkSid: string, settingName: string, settingValue: string) => Promise<ApiResponse<void>>;
    
    // Utility
    getErrorMessage: (error: any) => string;
}

