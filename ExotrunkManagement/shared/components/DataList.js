import React, { memo } from 'react';

/**
 * Reusable data list component with headers and rows
 * @param {Array} items - Array of data items
 * @param {Array} columns - Column definitions { key, title, render, width }
 * @param {string} emptyText - Text to show when no items
 * @param {string} className - Additional CSS class
 */
const DataList = memo(({ items, columns, emptyText = 'No data', className = '' }) => {
    if (!items?.length) {
        return <div className={`data-list-empty ${className}`}><p>{emptyText}</p></div>;
    }

    return (
        <div className={`data-list ${className}`}>
            <div className="list-header">
                {columns.map((col, i) => (
                    <span 
                        key={col.key || i} 
                        className={`col-${col.key}`}
                        style={col.width ? { width: col.width } : undefined}
                    >
                        {col.title}
                    </span>
                ))}
            </div>
            {items.map((item, idx) => (
                <div key={item.id || item.key || idx} className="list-row">
                    {columns.map((col, i) => (
                        <span 
                            key={col.key || i} 
                            className={`col-${col.key}`}
                            style={col.width ? { width: col.width } : undefined}
                        >
                            {col.render ? col.render(item, idx) : item[col.key]}
                        </span>
                    ))}
                </div>
            ))}
        </div>
    );
});

DataList.displayName = 'DataList';

export default DataList;

