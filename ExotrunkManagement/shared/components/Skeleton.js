import React, { memo } from 'react';
import { Skeleton as AntSkeleton, Card } from 'antd';
import './Skeleton.scss';

/**
 * Skeleton Components for Loading States
 * Better UX than spinners - shows content structure
 */

// Basic text line skeleton
export const SkeletonLine = memo(({ width = '100%', height = 16 }) => (
    <div className="skeleton-line" style={{ width, height }} />
));

// Table row skeleton
export const SkeletonTableRow = memo(({ columns = 5 }) => (
    <div className="skeleton-table-row">
        {Array.from({ length: columns }).map((_, i) => (
            <div key={i} className="skeleton-cell">
                <SkeletonLine width={`${60 + Math.random() * 30}%`} />
            </div>
        ))}
    </div>
));

// Table skeleton
export const SkeletonTable = memo(({ rows = 5, columns = 5 }) => (
    <div className="skeleton-table">
        <div className="skeleton-table-header">
            {Array.from({ length: columns }).map((_, i) => (
                <div key={i} className="skeleton-header-cell">
                    <SkeletonLine width="70%" height={14} />
                </div>
            ))}
        </div>
        <div className="skeleton-table-body">
            {Array.from({ length: rows }).map((_, i) => (
                <SkeletonTableRow key={i} columns={columns} />
            ))}
        </div>
    </div>
));

// Card skeleton
export const SkeletonCard = memo(({ lines = 3 }) => (
    <Card className="skeleton-card">
        <SkeletonLine width="40%" height={20} />
        <div className="skeleton-card-body">
            {Array.from({ length: lines }).map((_, i) => (
                <SkeletonLine key={i} width={`${70 + Math.random() * 25}%`} />
            ))}
        </div>
    </Card>
));

// Info grid skeleton (for TrunkDetails overview)
export const SkeletonInfoGrid = memo(({ rows = 6 }) => (
    <div className="skeleton-info-grid">
        {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="skeleton-info-row">
                <SkeletonLine width="100px" height={14} />
                <SkeletonLine width={`${50 + Math.random() * 40}%`} />
            </div>
        ))}
    </div>
));

// Page header skeleton
export const SkeletonHeader = memo(() => (
    <div className="skeleton-header">
        <div className="skeleton-header-left">
            <SkeletonLine width="60px" height={32} />
            <div className="skeleton-header-info">
                <SkeletonLine width="200px" height={24} />
                <SkeletonLine width="280px" height={14} />
            </div>
        </div>
        <SkeletonLine width="32px" height={32} />
    </div>
));

// Tabs skeleton
export const SkeletonTabs = memo(({ tabs = 4 }) => (
    <div className="skeleton-tabs">
        <div className="skeleton-tab-list">
            {Array.from({ length: tabs }).map((_, i) => (
                <SkeletonLine key={i} width={`${60 + Math.random() * 40}px`} height={32} />
            ))}
        </div>
        <div className="skeleton-tab-content">
            <SkeletonInfoGrid rows={4} />
        </div>
    </div>
));

// List skeleton
export const SkeletonList = memo(({ items = 5 }) => (
    <div className="skeleton-list">
        <div className="skeleton-list-header">
            <SkeletonLine width="150px" height={18} />
            <SkeletonLine width="80px" height={32} />
        </div>
        <div className="skeleton-list-body">
            {Array.from({ length: items }).map((_, i) => (
                <div key={i} className="skeleton-list-item">
                    <SkeletonLine width="60%" />
                    <SkeletonLine width="60px" />
                    <SkeletonLine width="50px" />
                </div>
            ))}
        </div>
    </div>
));

// Full page skeleton for TrunkDetails
export const TrunkDetailsSkeleton = memo(() => (
    <div className="trunk-details-skeleton">
        <SkeletonHeader />
        <SkeletonTabs />
    </div>
));

// Full page skeleton for TrunkList
export const TrunkListSkeleton = memo(() => (
    <div className="trunk-list-skeleton">
        <div className="skeleton-actions">
            <SkeletonLine width="120px" height={32} />
            <SkeletonLine width="120px" height={32} />
            <SkeletonLine width="140px" height={32} />
        </div>
        <SkeletonTable rows={8} columns={6} />
    </div>
));

// Form skeleton
export const SkeletonForm = memo(({ fields = 4 }) => (
    <div className="skeleton-form">
        {Array.from({ length: fields }).map((_, i) => (
            <div key={i} className="skeleton-form-field">
                <SkeletonLine width="100px" height={14} />
                <SkeletonLine width="100%" height={36} />
            </div>
        ))}
        <div className="skeleton-form-actions">
            <SkeletonLine width="80px" height={32} />
            <SkeletonLine width="100px" height={32} />
        </div>
    </div>
));

export default {
    Line: SkeletonLine,
    Table: SkeletonTable,
    Card: SkeletonCard,
    InfoGrid: SkeletonInfoGrid,
    Header: SkeletonHeader,
    Tabs: SkeletonTabs,
    List: SkeletonList,
    Form: SkeletonForm,
    TrunkDetails: TrunkDetailsSkeleton,
    TrunkList: TrunkListSkeleton,
};

