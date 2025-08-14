'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/button';

export interface Column<T> {
  key: keyof T | string;
  title: string;
  render?: (value: any, record: T, index: number) => React.ReactNode;
  sortable?: boolean;
  width?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  error?: string | null;
  selectedRows?: Set<string | number>;
  onRowSelect?: (selectedIds: Set<string | number>) => void;
  onDeleteSelected?: () => void;
  onDeleteSingle?: (record: T) => void;
  getRowId: (record: T) => string | number;
  emptyMessage?: string;
  title?: string;
  deleteLabel?: string;
  bulkDeleteLabel?: string;
}

export function DataTable<T>({
  data,
  columns,
  loading = false,
  error = null,
  selectedRows = new Set(),
  onRowSelect,
  onDeleteSelected,
  onDeleteSingle,
  getRowId,
  emptyMessage = 'No data available',
  title,
  deleteLabel = 'Delete',
  bulkDeleteLabel = 'Delete Selected',
}: DataTableProps<T>) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [focusedRowIndex, setFocusedRowIndex] = useState<number>(-1);
  const tableRef = useRef<HTMLTableElement>(null);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!tableRef.current?.contains(document.activeElement)) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setFocusedRowIndex(prev => Math.min(prev + 1, data.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setFocusedRowIndex(prev => Math.max(prev - 1, 0));
          break;
        case ' ':
          if (focusedRowIndex >= 0 && onRowSelect) {
            e.preventDefault();
            toggleRowSelection(getRowId(data[focusedRowIndex]));
          }
          break;
        case 'Delete':
          if (focusedRowIndex >= 0 && onDeleteSingle) {
            e.preventDefault();
            onDeleteSingle(data[focusedRowIndex]);
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [focusedRowIndex, data, onRowSelect, onDeleteSingle, getRowId]);

  // Focus management
  useEffect(() => {
    if (focusedRowIndex >= 0 && rowRefs.current[focusedRowIndex]) {
      rowRefs.current[focusedRowIndex]?.focus();
    }
  }, [focusedRowIndex]);

  const toggleRowSelection = (rowId: string | number) => {
    if (!onRowSelect) return;
    
    const newSelected = new Set(selectedRows);
    if (newSelected.has(rowId)) {
      newSelected.delete(rowId);
    } else {
      newSelected.add(rowId);
    }
    onRowSelect(newSelected);
  };

  const toggleAllRows = () => {
    if (!onRowSelect) return;
    
    if (selectedRows.size === data.length) {
      // Deselect all
      onRowSelect(new Set());
    } else {
      // Select all
      const allIds = new Set(data.map(getRowId));
      onRowSelect(allIds);
    }
  };

  const handleSort = (columnKey: string) => {
    const column = columns.find(col => col.key === columnKey);
    if (!column?.sortable) return;

    if (sortColumn === columnKey) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };

  const getSortedData = () => {
    if (!sortColumn) return data;

    return [...data].sort((a, b) => {
      const aValue = (a as any)[sortColumn];
      const bValue = (b as any)[sortColumn];
      
      let comparison = 0;
      if (aValue < bValue) comparison = -1;
      if (aValue > bValue) comparison = 1;
      
      return sortDirection === 'desc' ? -comparison : comparison;
    });
  };

  const renderCellValue = (record: T, column: Column<T>, index: number) => {
    if (column.render) {
      return column.render((record as any)[column.key], record, index);
    }
    
    const value = (record as any)[column.key];
    if (value === null || value === undefined) return '';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (value instanceof Date) return value.toLocaleDateString();
    return String(value);
  };

  const sortedData = getSortedData();

  // Loading state
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        {title && (
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">{title}</h2>
          </div>
        )}
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-white rounded-lg shadow">
        {title && (
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">{title}</h2>
          </div>
        )}
        <div className="p-6">
          <div className="text-center text-red-600">
            <div className="text-lg font-medium mb-2">Error Loading Data</div>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {/* Table Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            {title && <h2 className="text-lg font-medium text-gray-900">{title}</h2>}
            <p className="text-sm text-gray-600 mt-1">
              {data.length} {data.length === 1 ? 'record' : 'records'}
              {selectedRows.size > 0 && `, ${selectedRows.size} selected`}
            </p>
          </div>
          
          {/* Bulk Actions */}
          {selectedRows.size > 0 && onDeleteSelected && (
            <div className="flex items-center space-x-2">
              <Button
                variant="destructive"
                size="sm"
                onClick={onDeleteSelected}
                aria-label={`${bulkDeleteLabel} (${selectedRows.size} selected)`}
              >
                {bulkDeleteLabel} ({selectedRows.size})
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table
          ref={tableRef}
          className="min-w-full divide-y divide-gray-200"
          role="table"
          aria-label={title || 'Data table'}
        >
          <thead className="bg-gray-50">
            <tr>
              {/* Select All Checkbox */}
              {onRowSelect && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                  <input
                    type="checkbox"
                    checked={data.length > 0 && selectedRows.size === data.length}
                    onChange={toggleAllRows}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    aria-label="Select all rows"
                  />
                </th>
              )}
              
              {/* Column Headers */}
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                    column.sortable ? 'cursor-pointer hover:bg-gray-100' : ''
                  }`}
                  style={{ width: column.width }}
                  onClick={() => column.sortable && handleSort(String(column.key))}
                  role="columnheader"
                  aria-sort={
                    sortColumn === column.key
                      ? sortDirection === 'asc' ? 'ascending' : 'descending'
                      : column.sortable ? 'none' : undefined
                  }
                >
                  <div className="flex items-center space-x-1">
                    <span>{column.title}</span>
                    {column.sortable && (
                      <span className="text-gray-400">
                        {sortColumn === column.key
                          ? sortDirection === 'asc' ? '↑' : '↓'
                          : '↕'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              
              {/* Actions Column */}
              {onDeleteSingle && (
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (onRowSelect ? 1 : 0) + (onDeleteSingle ? 1 : 0)}
                  className="px-6 py-12 text-center text-gray-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sortedData.map((record, index) => {
                const rowId = getRowId(record);
                const isSelected = selectedRows.has(rowId);
                const isFocused = index === focusedRowIndex;
                
                return (
                  <tr
                    key={String(rowId)}
                    ref={el => { rowRefs.current[index] = el; }}
                    className={`hover:bg-gray-50 focus:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset ${
                      isSelected ? 'bg-blue-50' : ''
                    } ${isFocused ? 'ring-2 ring-blue-500' : ''}`}
                    tabIndex={0}
                    role="row"
                    aria-selected={isSelected}
                    onFocus={() => setFocusedRowIndex(index)}
                    onClick={() => onRowSelect && toggleRowSelection(rowId)}
                  >
                    {/* Row Selection Checkbox */}
                    {onRowSelect && (
                      <td className="px-6 py-4 whitespace-nowrap w-16">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRowSelection(rowId)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          aria-label={`Select row ${index + 1}`}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </td>
                    )}
                    
                    {/* Data Columns */}
                    {columns.map((column) => (
                      <td
                        key={String(column.key)}
                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                        role="gridcell"
                      >
                        {renderCellValue(record, column, index)}
                      </td>
                    ))}
                    
                    {/* Actions Column */}
                    {onDeleteSingle && (
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteSingle(record);
                          }}
                          aria-label={`${deleteLabel} row ${index + 1}`}
                        >
                          {deleteLabel}
                        </Button>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}