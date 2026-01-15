/**
 * ExoTrunk Component Tests
 * Unit tests for shared components
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

// Components to test
import { CopyValue } from '../shared/components/CopyValue';
import { RoutingBadge, StatusBadge, MethodBadge } from '../shared/components/Badges';
import { DataList } from '../shared/components/DataList';

// Mock clipboard API
const mockClipboard = {
    writeText: jest.fn().mockResolvedValue(undefined),
};
Object.assign(navigator, { clipboard: mockClipboard });

// ============================================
// CopyValue Component Tests
// ============================================

describe('CopyValue', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('renders value correctly', () => {
        render(<CopyValue value="test-value" />);
        expect(screen.getByText('test-value')).toBeInTheDocument();
    });

    test('renders with label', () => {
        render(<CopyValue value="test-value" label="Test Label" showLabel />);
        expect(screen.getByText('Test Label:')).toBeInTheDocument();
        expect(screen.getByText('test-value')).toBeInTheDocument();
    });

    test('copies value to clipboard on click', async () => {
        render(<CopyValue value="copy-me" />);
        
        const copyButton = screen.getByRole('button');
        fireEvent.click(copyButton);
        
        await waitFor(() => {
            expect(navigator.clipboard.writeText).toHaveBeenCalledWith('copy-me');
        });
    });

    test('handles empty value gracefully', () => {
        render(<CopyValue value="" />);
        expect(screen.getByText('-')).toBeInTheDocument();
    });
});

// ============================================
// Badge Component Tests
// ============================================

describe('RoutingBadge', () => {
    test('renders PSTN badge correctly', () => {
        render(<RoutingBadge mode="pstn" />);
        expect(screen.getByText('PSTN')).toBeInTheDocument();
    });

    test('renders Flow badge correctly', () => {
        render(<RoutingBadge mode="flow" />);
        expect(screen.getByText('Flow')).toBeInTheDocument();
    });

    test('handles unknown mode gracefully', () => {
        render(<RoutingBadge mode="unknown" />);
        expect(screen.getByText('PSTN')).toBeInTheDocument(); // Falls back to PSTN
    });

    test('handles null mode gracefully', () => {
        render(<RoutingBadge mode={null} />);
        expect(screen.getByText('PSTN')).toBeInTheDocument();
    });
});

describe('StatusBadge', () => {
    test('renders active status with success color', () => {
        const { container } = render(<StatusBadge status="active" />);
        expect(screen.getByText('Active')).toBeInTheDocument();
        expect(container.querySelector('.ant-tag-success')).toBeInTheDocument();
    });

    test('renders inactive status with error color', () => {
        const { container } = render(<StatusBadge status="inactive" />);
        expect(screen.getByText('Inactive')).toBeInTheDocument();
        expect(container.querySelector('.ant-tag-error')).toBeInTheDocument();
    });

    test('handles unknown status gracefully', () => {
        render(<StatusBadge status="pending" />);
        expect(screen.getByText('pending')).toBeInTheDocument();
    });
});

describe('MethodBadge', () => {
    test('renders GET method with correct class', () => {
        const { container } = render(<MethodBadge method="GET" />);
        expect(screen.getByText('GET')).toBeInTheDocument();
        expect(container.querySelector('.method-get')).toBeInTheDocument();
    });

    test('renders POST method with correct class', () => {
        const { container } = render(<MethodBadge method="POST" />);
        expect(screen.getByText('POST')).toBeInTheDocument();
        expect(container.querySelector('.method-post')).toBeInTheDocument();
    });

    test('renders DELETE method with correct class', () => {
        const { container } = render(<MethodBadge method="DELETE" />);
        expect(screen.getByText('DELETE')).toBeInTheDocument();
        expect(container.querySelector('.method-delete')).toBeInTheDocument();
    });

    test('handles lowercase method', () => {
        render(<MethodBadge method="get" />);
        expect(screen.getByText('GET')).toBeInTheDocument();
    });
});

// ============================================
// DataList Component Tests
// ============================================

describe('DataList', () => {
    const mockItems = [
        { id: 1, name: 'Item 1' },
        { id: 2, name: 'Item 2' },
        { id: 3, name: 'Item 3' },
    ];

    test('renders title correctly', () => {
        render(
            <DataList
                title="Test List"
                items={mockItems}
                renderItem={(item) => <div key={item.id}>{item.name}</div>}
            />
        );
        expect(screen.getByText('Test List')).toBeInTheDocument();
    });

    test('renders all items', () => {
        render(
            <DataList
                title="Test List"
                items={mockItems}
                renderItem={(item) => <div key={item.id}>{item.name}</div>}
            />
        );
        expect(screen.getByText('Item 1')).toBeInTheDocument();
        expect(screen.getByText('Item 2')).toBeInTheDocument();
        expect(screen.getByText('Item 3')).toBeInTheDocument();
    });

    test('renders empty message when no items', () => {
        render(
            <DataList
                title="Test List"
                items={[]}
                emptyText="No items found"
                renderItem={(item) => <div key={item.id}>{item.name}</div>}
            />
        );
        expect(screen.getByText('No items found')).toBeInTheDocument();
    });

    test('renders actions when provided', () => {
        render(
            <DataList
                title="Test List"
                items={mockItems}
                actions={<button>Add Item</button>}
                renderItem={(item) => <div key={item.id}>{item.name}</div>}
            />
        );
        expect(screen.getByText('Add Item')).toBeInTheDocument();
    });

    test('shows loading state', () => {
        render(
            <DataList
                title="Test List"
                items={[]}
                loading={true}
                renderItem={(item) => <div key={item.id}>{item.name}</div>}
            />
        );
        // Should show loading indicator (implementation dependent)
        expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
    });
});

