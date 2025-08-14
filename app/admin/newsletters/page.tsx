'use client';

import { useState, useEffect } from 'react';
import { DataTable, type Column } from '../../../components/admin/data-table';
import { Button } from '../../../components/ui/button';

interface NewsletterRecord {
  id: number;
  email: string;
  created_at: string;
}

export default function NewslettersPage() {
  const [data, setData] = useState<NewsletterRecord[]>([]);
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

      const response = await fetch('/api/newsletter', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to load newsletter subscribers');
      }

      const result = await response.json();
      setData(result.data || []);
    } catch (err) {
      console.error('Failed to load newsletter subscribers:', err);
      setError(err instanceof Error ? err.message : 'Failed to load newsletter subscribers');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSingle = async (record: NewsletterRecord) => {
    if (!confirm(`Are you sure you want to unsubscribe ${record.email} from the newsletter?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('admin-token') || sessionStorage.getItem('admin-token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`/api/newsletter/${record.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete subscriber');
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
      console.error('Failed to delete subscriber:', err);
      alert(err instanceof Error ? err.message : 'Failed to delete subscriber');
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedRows.size === 0) return;

    const message = selectedRows.size === 1 
      ? `Are you sure you want to unsubscribe the selected email?`
      : `Are you sure you want to unsubscribe ${selectedRows.size} selected emails?`;
    
    if (!confirm(message)) return;

    try {
      setDeleteLoading(true);
      const token = localStorage.getItem('admin-token') || sessionStorage.getItem('admin-token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const selectedIds = Array.from(selectedRows);
      const response = await fetch('/api/newsletter', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids: selectedIds }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete subscribers');
      }

      // Remove from local state
      setData(prev => prev.filter(item => !selectedRows.has(item.id)));
      setSelectedRows(new Set());
    } catch (err) {
      console.error('Failed to delete subscribers:', err);
      alert(err instanceof Error ? err.message : 'Failed to delete subscribers');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleExportEmails = () => {
    if (data.length === 0) {
      alert('No email addresses to export');
      return;
    }

    const emails = data.map(record => record.email).join('\n');
    const blob = new Blob([emails], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `newsletter-subscribers-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const columns: Column<NewsletterRecord>[] = [
    {
      key: 'email',
      title: 'Email Address',
      sortable: true,
      render: (value) => (
        <div className="font-medium text-gray-900">{value}</div>
      ),
    },
    {
      key: 'created_at',
      title: 'Subscribed',
      sortable: true,
      render: (value) => (
        <div>
          <div>{new Date(value).toLocaleDateString()}</div>
          <div className="text-sm text-gray-500">
            {new Date(value).toLocaleTimeString()}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Newsletter Subscribers</h1>
          <p className="mt-2 text-gray-600">
            Manage email subscriptions to your newsletter
          </p>
        </div>
        <div className="flex space-x-2">
          {data.length > 0 && (
            <Button onClick={handleExportEmails} variant="outline">
              Export Emails
            </Button>
          )}
          <Button onClick={loadData} variant="outline" disabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{data.length}</div>
            <div className="text-sm text-gray-600">Total Subscribers</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {data.filter(record => {
                const subscribeDate = new Date(record.created_at);
                const lastWeek = new Date();
                lastWeek.setDate(lastWeek.getDate() - 7);
                return subscribeDate > lastWeek;
              }).length}
            </div>
            <div className="text-sm text-gray-600">This Week</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {data.filter(record => {
                const subscribeDate = new Date(record.created_at);
                const lastMonth = new Date();
                lastMonth.setMonth(lastMonth.getMonth() - 1);
                return subscribeDate > lastMonth;
              }).length}
            </div>
            <div className="text-sm text-gray-600">This Month</div>
          </div>
        </div>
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
        emptyMessage="No newsletter subscribers found"
        title="All Newsletter Subscribers"
        deleteLabel="Unsubscribe"
        bulkDeleteLabel={deleteLoading ? 'Unsubscribing...' : 'Unsubscribe Selected'}
      />
    </div>
  );
}