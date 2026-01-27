import React, { useState, useEffect } from 'react';

interface APIKey {
  id: string;
  name: string;
  key: string;
  permissions: string[];
  createdAt: string;
  lastUsed?: string;
  isActive: boolean;
  expiresAt?: string;
}

const APIKeyManagement: React.FC = () => {
  const [keys, setKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newKey, setNewKey] = useState({
    name: '',
    permissions: [] as string[],
    expiresAt: ''
  });

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockKeys: APIKey[] = [
      {
        id: '1',
        name: 'Mobile App API',
        key: 'ak_live_1234567890abcdef',
        permissions: ['read', 'write'],
        createdAt: '2024-01-01T00:00:00Z',
        lastUsed: '2024-01-15T10:30:00Z',
        isActive: true,
        expiresAt: '2025-01-01T00:00:00Z'
      },
      {
        id: '2',
        name: 'Third Party Integration',
        key: 'ak_live_fedcba0987654321',
        permissions: ['read'],
        createdAt: '2024-01-10T00:00:00Z',
        lastUsed: '2024-01-14T15:45:00Z',
        isActive: true
      }
    ];
    
    setKeys(mockKeys);
    setLoading(false);
  };

  const createKey = async () => {
    if (!newKey.name || newKey.permissions.length === 0) return;

    const key: APIKey = {
      id: Date.now().toString(),
      name: newKey.name,
      key: `ak_live_${Math.random().toString(36).substring(2, 15)}`,
      permissions: newKey.permissions,
      createdAt: new Date().toISOString(),
      isActive: true,
      expiresAt: newKey.expiresAt || undefined
    };

    setKeys(prev => [...prev, key]);
    setNewKey({ name: '', permissions: [], expiresAt: '' });
    setShowCreateForm(false);
  };

  const toggleKeyStatus = (keyId: string) => {
    setKeys(prev => prev.map(key => 
      key.id === keyId ? { ...key, isActive: !key.isActive } : key
    ));
  };

  const deleteKey = (keyId: string) => {
    if (confirm('Are you sure you want to delete this API key?')) {
      setKeys(prev => prev.filter(key => key.id !== keyId));
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('API key copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading API keys...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">API Key Management</h1>
          <p className="text-gray-600">Generate and manage API keys for external integrations</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Generate New Key
        </button>
      </div>

      {showCreateForm && (
        <div className="mb-6 bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Generate New API Key</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Key Name
              </label>
              <input
                type="text"
                value={newKey.name}
                onChange={(e) => setNewKey({ ...newKey, name: e.target.value })}
                className="w-full px-3 py-2 border rounded-md"
                placeholder="e.g., Mobile App API"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Permissions
              </label>
              <div className="space-y-2">
                {['read', 'write', 'delete', 'admin'].map(permission => (
                  <label key={permission} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newKey.permissions.includes(permission)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setNewKey({ ...newKey, permissions: [...newKey.permissions, permission] });
                        } else {
                          setNewKey({ ...newKey, permissions: newKey.permissions.filter(p => p !== permission) });
                        }
                      }}
                      className="mr-2"
                    />
                    <span className="capitalize">{permission}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Expiration Date (optional)
              </label>
              <input
                type="date"
                value={newKey.expiresAt}
                onChange={(e) => setNewKey({ ...newKey, expiresAt: e.target.value })}
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={createKey}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Generate Key
              </button>
              <button
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  API Key
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Permissions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Used
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {keys.map((key) => (
                <tr key={key.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{key.name}</div>
                      <div className="text-sm text-gray-500">
                        Created: {new Date(key.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                        {key.key.substring(0, 20)}...
                      </code>
                      <button
                        onClick={() => copyToClipboard(key.key)}
                        className="ml-2 text-blue-600 hover:text-blue-800"
                      >
                        Copy
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-1">
                      {key.permissions.map(permission => (
                        <span key={permission} className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                          {permission}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      key.isActive ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'
                    }`}>
                      {key.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {key.lastUsed ? new Date(key.lastUsed).toLocaleDateString() : 'Never'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleKeyStatus(key.id)}
                        className={`px-3 py-1 rounded ${
                          key.isActive 
                            ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' 
                            : 'bg-green-100 text-green-800 hover:bg-green-200'
                        }`}
                      >
                        {key.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => deleteKey(key.id)}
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
    </div>
  );
};

export default APIKeyManagement;
