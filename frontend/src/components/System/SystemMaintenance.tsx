import React, { useState } from 'react';

interface MaintenanceTask {
  id: string;
  name: string;
  description: string;
  status: 'idle' | 'running' | 'completed' | 'error';
  lastRun?: string;
  schedule?: string;
}

const SystemMaintenance: React.FC = () => {
  const [tasks, setTasks] = useState<MaintenanceTask[]>([
    {
      id: '1',
      name: 'Database Cleanup',
      description: 'Remove old logs and temporary data',
      status: 'idle',
      schedule: 'Daily at 2:00 AM'
    },
    {
      id: '2',
      name: 'Cache Clear',
      description: 'Clear application cache',
      status: 'idle',
      schedule: 'Every 6 hours'
    },
    {
      id: '3',
      name: 'Backup Database',
      description: 'Create automatic database backup',
      status: 'idle',
      schedule: 'Daily at 3:00 AM'
    },
    {
      id: '4',
      name: 'Index Optimization',
      description: 'Optimize database indexes',
      status: 'idle',
      schedule: 'Weekly on Sunday'
    }
  ]);

  const [runningTask, setRunningTask] = useState<string | null>(null);

  const runTask = async (taskId: string) => {
    setRunningTask(taskId);
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, status: 'running' } : task
    ));

    // Simulate task execution
    await new Promise(resolve => setTimeout(resolve, 3000));

    setTasks(prev => prev.map(task => 
      task.id === taskId 
        ? { ...task, status: 'completed', lastRun: new Date().toISOString() }
        : task
    ));
    setRunningTask(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'text-yellow-600 bg-yellow-100';
      case 'completed': return 'text-green-600 bg-green-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">System Maintenance</h1>
        <p className="text-gray-600">Manage and run system maintenance tasks</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tasks.map((task) => (
          <div key={task.id} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{task.name}</h3>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(task.status)}`}>
                {task.status.toUpperCase()}
              </span>
            </div>
            
            <p className="text-gray-600 mb-4">{task.description}</p>
            
            {task.schedule && (
              <div className="mb-4">
                <span className="text-sm text-gray-500">Schedule: {task.schedule}</span>
              </div>
            )}
            
            {task.lastRun && (
              <div className="mb-4">
                <span className="text-sm text-gray-500">
                  Last run: {new Date(task.lastRun).toLocaleString()}
                </span>
              </div>
            )}
            
            <button
              onClick={() => runTask(task.id)}
              disabled={runningTask === task.id || task.status === 'running'}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {runningTask === task.id ? 'Running...' : 'Run Now'}
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">System Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="text-gray-500">Database Size:</span>
            <span className="ml-2 font-medium">2.4 GB</span>
          </div>
          <div>
            <span className="text-gray-500">Available Space:</span>
            <span className="ml-2 font-medium">45.6 GB</span>
          </div>
          <div>
            <span className="text-gray-500">Last Backup:</span>
            <span className="ml-2 font-medium">2024-01-15 03:00 AM</span>
          </div>
          <div>
            <span className="text-gray-500">System Uptime:</span>
            <span className="ml-2 font-medium">15 days, 8 hours</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemMaintenance;
