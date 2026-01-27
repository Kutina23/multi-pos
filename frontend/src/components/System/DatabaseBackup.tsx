import React, { useState, useEffect } from 'react';

interface Backup {
  id: string;
  filename: string;
  size: number;
  createdAt: string;
  type: 'manual' | 'automatic';
  status: 'completed' | 'in_progress' | 'failed';
  downloadUrl?: string;
}

const DatabaseBackup: React.FC = () => {
  const [backups, setBackups] = useState<Backup[]>([]);
  const [loading, setLoading] = useState(true);
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [restoreModal, setRestoreModal] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<Backup | null>(null);

  useEffect(() => {
    loadBackups();
  }, []);

  const loadBackups = async () => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockBackups: Backup[] = [
      {
        id: '1',
        filename: 'backup_2024-01-15_03-00-00.sql',
        size: 245760000,
        createdAt: '2024-01-15T03:00:00Z',
        type: 'automatic',
        status: 'completed',
        downloadUrl: '/api/backups/download/backup_2024-01-15_03-00-00.sql'
      },
      {
        id: '2',
        filename: 'backup_2024-01-14_03-00-00.sql',
        size: 244300000,
        createdAt: '2024-01-14T03:00:00Z',
        type: 'automatic',
        status: 'completed',
        downloadUrl: '/api/backups/download/backup_2024-01-14_03-00-00.sql'
      },
      {
        id: '3',
        filename: 'manual_backup_2024-01-13_14-30-00.sql',
        size: 243100000,
        createdAt: '2024-01-13T14:30:00Z',
        type: 'manual',
        status: 'completed',
        downloadUrl: '/api/backups/download/manual_backup_2024-01-13_14-30-00.sql'
      }
    ];
    
    setBackups(mockBackups);
    setLoading(false);
  };

  const createBackup = async () => {
    setCreatingBackup(true);
    
    const newBackup: Backup = {
      id: Date.now().toString(),
      filename: `manual_backup_${new Date().toISOString().replace(/[:.]/g, '-')}.sql`,
      size: 0,
      createdAt: new Date().toISOString(),
      type: 'manual',
      status: 'in_progress'
    };
    
    setBackups(prev => [newBackup, ...prev]);
    
    // Simulate backup creation
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    setBackups(prev => prev.map(backup => 
      backup.id === newBackup.id 
        ? { 
            ...backup, 
            status: 'completed', 
            size: 246000000,
            downloadUrl: `/api/backups/download/${backup.filename}`
          }
        : backup
    ));
    
    setCreatingBackup(false);
  };

  const restoreBackup = async (backup: Backup) => {
    setSelectedBackup(backup);
    setRestoreModal(true);
  };

  const confirmRestore = async () => {
    if (!selectedBackup) return;
    
    // Simulate restore process
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    alert(`Database restored from ${selectedBackup.filename}`);
    setRestoreModal(false);
    setSelectedBackup(null);
  };

  const deleteBackup = (backupId: string) => {
    if (confirm('Are you sure you want to delete this backup?')) {
      setBackups(prev => prev.filter(backup => backup.id !== backupId));
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in_progress': return 'text-yellow-600 bg-yellow-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading backups...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">Database Backup</h1>
          <p className="text-gray-600">Create and restore database backups</p>
        </div>
        <button
          onClick={createBackup}
          disabled={creatingBackup}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {creatingBackup ? 'Creating Backup...' : 'Create Backup'}
        </button>
      </div>

      <div className="mb-6 bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Backup Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Automatic Backup Schedule
            </label>
            <select className="w-full px-3 py-2 border rounded-md">
              <option>Daily at 3:00 AM</option>
              <option>Weekly on Sunday</option>
              <option>Monthly on 1st</option>
              <option>Disabled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Retention Period
            </label>
            <select className="w-full px-3 py-2 border rounded-md">
              <option>7 days</option>
              <option>30 days</option>
              <option>90 days</option>
              <option>1 year</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Filename
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Size
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {backups.map((backup) => (
                <tr key={backup.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {backup.filename}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatSize(backup.size)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      backup.type === 'automatic' ? 'text-blue-600 bg-blue-100' : 'text-gray-600 bg-gray-100'
                    }`}>
                      {backup.type.charAt(0).toUpperCase() + backup.type.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(backup.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(backup.status)}`}>
                      {backup.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex gap-2">
                      {backup.status === 'completed' && backup.downloadUrl && (
                        <>
                          <button
                            onClick={() => window.open(backup.downloadUrl, '_blank')}
                            className="px-3 py-1 bg-blue-100 text-blue-800 rounded hover:bg-blue-200"
                          >
                            Download
                          </button>
                          <button
                            onClick={() => restoreBackup(backup)}
                            className="px-3 py-1 bg-green-100 text-green-800 rounded hover:bg-green-200"
                          >
                            Restore
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => deleteBackup(backup.id)}
                        className="px-3 py-1 bg-red-100 text-red-800 rounded hover:bg-red-200"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {restoreModal && selectedBackup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Confirm Database Restore</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to restore the database from "{selectedBackup.filename}"?
              This will replace all current data and cannot be undone.
            </p>
            <div className="flex gap-2">
              <button
                onClick={confirmRestore}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Restore Database
              </button>
              <button
                onClick={() => setRestoreModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatabaseBackup;
