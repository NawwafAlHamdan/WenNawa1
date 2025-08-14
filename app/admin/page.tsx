'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '../../components/ui/button';

interface SystemStats {
  contacts: number;
  newsletters: number;
  workshops: number;
  totalRecords: number;
}

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  services: {
    database: {
      status: 'healthy' | 'degraded' | 'unhealthy';
      latency?: string;
      error?: string;
    };
    email: {
      status: 'healthy' | 'degraded' | 'unhealthy';
      error?: string;
    };
    authentication: {
      status: 'healthy' | 'degraded' | 'unhealthy';
      error?: string;
    };
  };
  timestamp: string;
  responseTime: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('admin-token') || sessionStorage.getItem('admin-token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
      };

      // Load system statistics
      const [healthResponse] = await Promise.all([
        fetch('/api/health?details=true', { headers }),
      ]);

      if (!healthResponse.ok) {
        throw new Error('Failed to load system data');
      }

      const healthData = await healthResponse.json();
      setHealth(healthData.data);

      // Extract record counts from health data if available
      const dbDetails = healthData.data?.services?.database?.details;
      if (dbDetails && dbDetails.records) {
        setStats({
          contacts: dbDetails.records.contacts || 0,
          newsletters: dbDetails.records.newsletters || 0,
          workshops: dbDetails.records.workshops || 0,
          totalRecords: (dbDetails.records.contacts || 0) + 
                       (dbDetails.records.newsletters || 0) + 
                       (dbDetails.records.workshops || 0),
        });
      } else {
        // Fallback to individual API calls if health doesn't provide stats
        await loadStatsFromAPIs(headers);
      }

    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadStatsFromAPIs = async (headers: Record<string, string>) => {
    try {
      // Make calls to each endpoint to get counts
      const [contactsRes, newslettersRes, workshopsRes] = await Promise.all([
        fetch('/api/contact', { headers }).catch(() => null),
        fetch('/api/newsletter', { headers }).catch(() => null),
        fetch('/api/workshop', { headers }).catch(() => null),
      ]);

      let contactCount = 0;
      let newsletterCount = 0;
      let workshopCount = 0;

      if (contactsRes?.ok) {
        const contactData = await contactsRes.json();
        contactCount = contactData.data?.length || 0;
      }

      if (newslettersRes?.ok) {
        const newsletterData = await newslettersRes.json();
        newsletterCount = newsletterData.data?.length || 0;
      }

      if (workshopsRes?.ok) {
        const workshopData = await workshopsRes.json();
        workshopCount = workshopData.data?.length || 0;
      }

      setStats({
        contacts: contactCount,
        newsletters: newsletterCount,
        workshops: workshopCount,
        totalRecords: contactCount + newsletterCount + workshopCount,
      });
    } catch (err) {
      console.warn('Failed to load individual stats:', err);
      // Set default stats if API calls fail
      setStats({
        contacts: 0,
        newsletters: 0,
        workshops: 0,
        totalRecords: 0,
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600 bg-green-100';
      case 'degraded':
        return 'text-yellow-600 bg-yellow-100';
      case 'unhealthy':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return '✅';
      case 'degraded':
        return '⚠️';
      case 'unhealthy':
        return '❌';
      default:
        return '❓';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <div className="text-red-600 mb-4">
          <h2 className="text-lg font-semibold">Failed to Load Dashboard</h2>
          <p className="mt-2">{error}</p>
        </div>
        <Button onClick={loadDashboardData} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Manage your application data and monitor system health
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Contact Submissions"
          value={stats?.contacts || 0}
          href="/admin/contacts"
          icon="📧"
          description="Form submissions"
        />
        <StatsCard
          title="Newsletter Subscribers"
          value={stats?.newsletters || 0}
          href="/admin/newsletters"
          icon="📰"
          description="Email subscribers"
        />
        <StatsCard
          title="Workshop Registrations"
          value={stats?.workshops || 0}
          href="/admin/workshops"
          icon="🎓"
          description="Training signups"
        />
        <StatsCard
          title="Total Records"
          value={stats?.totalRecords || 0}
          href="#"
          icon="📊"
          description="All data entries"
        />
      </div>

      {/* System Health */}
      {health && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">System Health</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {Object.entries(health.services).map(([service, serviceHealth]) => (
              <div
                key={service}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-lg">
                    {getStatusIcon(serviceHealth.status)}
                  </span>
                  <div>
                    <div className="font-medium text-gray-900 capitalize">
                      {service}
                    </div>
                    {(serviceHealth as any).latency && (
                      <div className="text-xs text-gray-500">
                        {(serviceHealth as any).latency}
                      </div>
                    )}
                  </div>
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    serviceHealth.status
                  )}`}
                >
                  {serviceHealth.status}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-sm text-gray-500">
            <div>
              Last checked: {new Date(health.timestamp).toLocaleString()}
            </div>
            <div>
              Response time: {health.responseTime}
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/admin/contacts"
            className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <span className="text-2xl mr-3">📧</span>
            <div>
              <div className="font-medium">View Contacts</div>
              <div className="text-sm text-gray-600">Manage contact submissions</div>
            </div>
          </Link>
          <Link
            href="/admin/newsletters"
            className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <span className="text-2xl mr-3">📰</span>
            <div>
              <div className="font-medium">View Subscribers</div>
              <div className="text-sm text-gray-600">Manage newsletter list</div>
            </div>
          </Link>
          <Link
            href="/admin/workshops"
            className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <span className="text-2xl mr-3">🎓</span>
            <div>
              <div className="font-medium">View Registrations</div>
              <div className="text-sm text-gray-600">Manage workshop signups</div>
            </div>
          </Link>
        </div>
      </div>

      {/* Refresh Button */}
      <div className="flex justify-center">
        <Button onClick={loadDashboardData} variant="outline">
          Refresh Dashboard
        </Button>
      </div>
    </div>
  );
}

// Stats card component
function StatsCard({
  title,
  value,
  href,
  icon,
  description,
}: {
  title: string;
  value: number;
  href: string;
  icon: string;
  description: string;
}) {
  if (href === '#') {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">{description}</p>
          </div>
          <div className="text-3xl">{icon}</div>
        </div>
      </div>
    );
  }
  
  return (
    <Link
      href={href}
      className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value.toLocaleString()}</p>
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        </div>
        <div className="text-3xl">{icon}</div>
      </div>
    </Link>
  );
}