'use client';

import { useState, useEffect } from 'react';
import { DataTable, type Column } from '../../../components/admin/data-table';
import { Button } from '../../../components/ui/button';

interface ContactRecord {
  id: number;
  name: string;
  email: string;
  organization?: string;
  phone?: string;
  interest: string;
  message: string;
  created_at: string;
}

export default function ContactsPage() {
  const [data, setData] = useState<ContactRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRows, setSelectedRows] = useState<Set<string | number>>(new Set());
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('admin-token') || sessionStorage.getItem('admin-token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch('/api/contact', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to load contacts');
      }

      const result = await response.json();
      setData(result.data || []);
    } catch (err) {
      console.error('Failed to load contacts:', err);
      setError(err instanceof Error ? err.message : 'Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSingle = async (record: ContactRecord) => {
    if (!confirm(`Are you sure you want to delete the contact from ${record.name} (${record.email})?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('admin-token') || sessionStorage.getItem('admin-token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`/api/contact/${record.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete contact');
      }

      // Remove from local state
      setData(prev => prev.filter(item => item.id !== record.id));
      
      // Clear selection if this record was selected
      if (selectedRows.has(record.id)) {
        const newSelected = new Set(selectedRows);
        newSelected.delete(record.id);
        setSelectedRows(newSelected);
      }
    } catch (err) {
      console.error('Failed to delete contact:', err);
      alert(err instanceof Error ? err.message : 'Failed to delete contact');
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedRows.size === 0) return;

    const selectedRecords = data.filter(record => selectedRows.has(record.id));
    const message = selectedRows.size === 1 
      ? `Are you sure you want to delete the selected contact?`
      : `Are you sure you want to delete ${selectedRows.size} selected contacts?`;
    
    if (!confirm(message)) return;

    try {
      setDeleteLoading(true);
      const token = localStorage.getItem('admin-token') || sessionStorage.getItem('admin-token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const selectedIds = Array.from(selectedRows);
      const response = await fetch('/api/contact', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids: selectedIds }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete contacts');
      }

      // Remove from local state
      setData(prev => prev.filter(item => !selectedRows.has(item.id)));
      setSelectedRows(new Set());
    } catch (err) {
      console.error('Failed to delete contacts:', err);
      alert(err instanceof Error ? err.message : 'Failed to delete contacts');
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns: Column<ContactRecord>[] = [
    {
      key: 'name',
      title: 'Name',
      sortable: true,
      render: (value, record) => (
        <div>
          <div className="font-medium text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{record.email}</div>
        </div>
      ),
    },
    {
      key: 'organization',
      title: 'Organization',
      sortable: true,
      render: (value) => value || '—',
    },
    {
      key: 'phone',
      title: 'Phone',
      render: (value) => value || '—',
    },
    {
      key: 'interest',
      title: 'Interest',
      sortable: true,
      render: (value) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {value}
        </span>
      ),
    },
    {
      key: 'message',
      title: 'Message',
      render: (value) => (
        <div className="max-w-xs truncate" title={value}>
          {value}
        </div>
      ),
    },
    {
      key: 'created_at',
      title: 'Submitted',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contact Submissions</h1>
          <p className="mt-2 text-gray-600">
            Manage contact form submissions from your website
          </p>
        </div>
        <Button onClick={loadData} variant="outline" disabled={loading}>
          Refresh
        </Button>
      </div>

      {/* Data Table */}
      <DataTable
        data={data}
        columns={columns}
        loading={loading}
        error={error}
        selectedRows={selectedRows}
        onRowSelect={setSelectedRows}
        onDeleteSelected={deleteLoading ? undefined : handleDeleteSelected}
        onDeleteSingle={handleDeleteSingle}
        getRowId={(record) => record.id}
        emptyMessage="No contact submissions found"
        title="All Contact Submissions"
        deleteLabel="Delete"
        bulkDeleteLabel={deleteLoading ? 'Deleting...' : 'Delete Selected'}
      />
    </div>
  );
}