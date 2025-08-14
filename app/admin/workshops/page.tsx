'use client';

import { useState, useEffect } from 'react';
import { DataTable, type Column } from '../../../components/admin/data-table';
import { Button } from '../../../components/ui/button';

interface WorkshopRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  payment: 'venue' | 'online';
  bundle: '89' | '199';
  friend1_name?: string;
  friend1_email?: string;
  friend1_phone?: string;
  friend2_name?: string;
  friend2_email?: string;
  friend2_phone?: string;
  created_at: string;
}

export default function WorkshopsPage() {
  const [data, setData] = useState<WorkshopRecord[]>([]);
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

      const response = await fetch('/api/workshop', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to load workshop registrations');
      }

      const result = await response.json();
      setData(result.data || []);
    } catch (err) {
      console.error('Failed to load workshop registrations:', err);
      setError(err instanceof Error ? err.message : 'Failed to load workshop registrations');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSingle = async (record: WorkshopRecord) => {
    if (!confirm(`Are you sure you want to delete the workshop registration for ${record.name} (${record.email})?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('admin-token') || sessionStorage.getItem('admin-token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`/api/workshop/${record.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete registration');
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
      console.error('Failed to delete registration:', err);
      alert(err instanceof Error ? err.message : 'Failed to delete registration');
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedRows.size === 0) return;

    const message = selectedRows.size === 1 
      ? `Are you sure you want to delete the selected workshop registration?`
      : `Are you sure you want to delete ${selectedRows.size} selected workshop registrations?`;
    
    if (!confirm(message)) return;

    try {
      setDeleteLoading(true);
      const token = localStorage.getItem('admin-token') || sessionStorage.getItem('admin-token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const selectedIds = Array.from(selectedRows);
      const response = await fetch('/api/workshop', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids: selectedIds }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete registrations');
      }

      // Remove from local state
      setData(prev => prev.filter(item => !selectedRows.has(item.id)));
      setSelectedRows(new Set());
    } catch (err) {
      console.error('Failed to delete registrations:', err);
      alert(err instanceof Error ? err.message : 'Failed to delete registrations');
    } finally {
      setDeleteLoading(false);
    }
  };

  const calculateTotal = (record: WorkshopRecord) => {
    const basePrice = record.bundle === '199' ? 199 : 89;
    let attendeeCount = 1; // Main attendee
    
    if (record.friend1_name && record.friend1_email) attendeeCount++;
    if (record.friend2_name && record.friend2_email) attendeeCount++;
    
    return basePrice * attendeeCount;
  };

  const handleExportRegistrations = () => {
    if (data.length === 0) {
      alert('No registrations to export');
      return;
    }

    const csvHeaders = [
      'Name', 'Email', 'Phone', 'Payment Method', 'Bundle', 'Total Amount',
      'Friend 1 Name', 'Friend 1 Email', 'Friend 1 Phone',
      'Friend 2 Name', 'Friend 2 Email', 'Friend 2 Phone',
      'Registration Date'
    ];

    const csvData = data.map(record => [
      record.name,
      record.email,
      record.phone,
      record.payment === 'venue' ? 'In-Person (Venue)' : 'Online',
      record.bundle === '199' ? 'Premium Bundle - $199' : 'Basic Bundle - $89',
      `$${calculateTotal(record)}`,
      record.friend1_name || '',
      record.friend1_email || '',
      record.friend1_phone || '',
      record.friend2_name || '',
      record.friend2_email || '',
      record.friend2_phone || '',
      new Date(record.created_at).toLocaleDateString()
    ]);

    const csvContent = [csvHeaders, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workshop-registrations-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const columns: Column<WorkshopRecord>[] = [
    {
      key: 'name',
      title: 'Participant',
      sortable: true,
      render: (value, record) => (
        <div>
          <div className="font-medium text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{record.email}</div>
          <div className="text-sm text-gray-500">{record.phone}</div>
        </div>
      ),
    },
    {
      key: 'payment',
      title: 'Method',
      sortable: true,
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'venue' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
        }`}>
          {value === 'venue' ? 'In-Person' : 'Online'}
        </span>
      ),
    },
    {
      key: 'bundle',
      title: 'Bundle',
      sortable: true,
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === '199' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {value === '199' ? 'Premium ($199)' : 'Basic ($89)'}
        </span>
      ),
    },
    {
      key: 'friends',
      title: 'Friends',
      render: (_, record) => {
        const friends = [];
        if (record.friend1_name && record.friend1_email) {
          friends.push(`${record.friend1_name} (${record.friend1_email})`);
        }
        if (record.friend2_name && record.friend2_email) {
          friends.push(`${record.friend2_name} (${record.friend2_email})`);
        }
        
        return friends.length > 0 ? (
          <div className="text-sm">
            {friends.map((friend, index) => (
              <div key={index} className="text-gray-600">{friend}</div>
            ))}
          </div>
        ) : (
          <span className="text-gray-400">None</span>
        );
      },
    },
    {
      key: 'total',
      title: 'Total',
      sortable: true,
      render: (_, record) => (
        <div className="font-medium text-green-600">
          ${calculateTotal(record)}
        </div>
      ),
    },
    {
      key: 'created_at',
      title: 'Registered',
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

  const totalRevenue = data.reduce((sum, record) => sum + calculateTotal(record), 0);
  const totalAttendees = data.reduce((sum, record) => {
    let count = 1; // Main attendee
    if (record.friend1_name && record.friend1_email) count++;
    if (record.friend2_name && record.friend2_email) count++;
    return sum + count;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workshop Registrations</h1>
          <p className="mt-2 text-gray-600">
            Manage workshop registrations and attendee information
          </p>
        </div>
        <div className="flex space-x-2">
          {data.length > 0 && (
            <Button onClick={handleExportRegistrations} variant="outline">
              Export CSV
            </Button>
          )}
          <Button onClick={loadData} variant="outline" disabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{data.length}</div>
            <div className="text-sm text-gray-600">Registrations</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{totalAttendees}</div>
            <div className="text-sm text-gray-600">Total Attendees</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">${totalRevenue.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Total Revenue</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {data.filter(r => r.bundle === '199').length}
            </div>
            <div className="text-sm text-gray-600">Premium Bundles</div>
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
        emptyMessage="No workshop registrations found"
        title="All Workshop Registrations"
        deleteLabel="Delete"
        bulkDeleteLabel={deleteLoading ? 'Deleting...' : 'Delete Selected'}
      />
    </div>
  );
}