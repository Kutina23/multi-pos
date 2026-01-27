import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface SupportTicket {
  id: string;
  title: string;
  description: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  category: 'technical' | 'billing' | 'product' | 'account';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  responses: SupportResponse[];
}

interface SupportResponse {
  id: string;
  ticketId: string;
  author: string;
  authorType: 'customer' | 'support' | 'admin';
  message: string;
  timestamp: string;
}

const TechSupportPanel: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [newResponse, setNewResponse] = useState('');
  const [filter, setFilter] = useState<'all' | 'open' | 'in_progress' | 'resolved'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data - replace with API call
    const mockTickets: SupportTicket[] = [
      {
        id: 'TICKET-001',
        title: 'POS System Not Responding',
        description: 'The POS system freezes when trying to process payments',
        customerId: 'CUST-001',
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        category: 'technical',
        priority: 'high',
        status: 'open',
        createdAt: '2024-01-15',
        updatedAt: '2024-01-15',
        responses: [
          {
            id: 'RESP-001',
            ticketId: 'TICKET-001',
            author: 'John Doe',
            authorType: 'customer',
            message: 'The POS system freezes when trying to process payments. This is affecting our business operations.',
            timestamp: '2024-01-15T10:00:00Z'
          }
        ]
      },
      {
        id: 'TICKET-002',
        title: 'Invoice Generation Issue',
        description: 'Invoices are not generating correctly for online orders',
        customerId: 'CUST-002',
        customerName: 'Jane Smith',
        customerEmail: 'jane@example.com',
        category: 'technical',
        priority: 'medium',
        status: 'in_progress',
        assignedTo: 'tech-support-1',
        createdAt: '2024-01-14',
        updatedAt: '2024-01-15',
        responses: [
          {
            id: 'RESP-002',
            ticketId: 'TICKET-002',
            author: 'Jane Smith',
            authorType: 'customer',
            message: 'Invoices are not generating correctly for online orders. The PDF is blank.',
            timestamp: '2024-01-14T14:30:00Z'
          },
          {
            id: 'RESP-003',
            ticketId: 'TICKET-002',
            author: 'Tech Support',
            authorType: 'support',
            message: 'We are investigating the issue. Can you provide more details about the browser and OS you are using?',
            timestamp: '2024-01-15T09:15:00Z'
          }
        ]
      }
    ];
    
    setTimeout(() => {
      setTickets(mockTickets);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredTickets = tickets.filter(ticket => {
    if (filter === 'all') return true;
    return ticket.status === filter;
  });

  const updateTicketStatus = (ticketId: string, newStatus: SupportTicket['status']) => {
    setTickets(prev => prev.map(ticket => 
      ticket.id === ticketId ? { 
        ...ticket, 
        status: newStatus,
        updatedAt: new Date().toISOString().split('T')[0]
      } : ticket
    ));
    
    if (selectedTicket && selectedTicket.id === ticketId) {
      setSelectedTicket(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  const addResponse = () => {
    if (!selectedTicket || !newResponse.trim()) return;

    const response: SupportResponse = {
      id: `RESP-${Date.now()}`,
      ticketId: selectedTicket.id,
      author: user?.name || 'Support Agent',
      authorType: 'support',
      message: newResponse,
      timestamp: new Date().toISOString()
    };

    setTickets(prev => prev.map(ticket => 
      ticket.id === selectedTicket.id 
        ? { 
            ...ticket, 
            responses: [...ticket.responses, response],
            updatedAt: new Date().toISOString().split('T')[0]
          } 
        : ticket
    ));

    setSelectedTicket(prev => prev ? {
      ...prev,
      responses: [...prev.responses, response],
      updatedAt: new Date().toISOString().split('T')[0]
    } : null);

    setNewResponse('');
  };

  if (loading) {
    return <div className="loading">Loading support tickets...</div>;
  }

  return (
    <div className="tech-support-panel">
      <div className="page-header">
        <h1>Tech Support Panel</h1>
        <p>Manage customer support tickets and technical issues</p>
      </div>

      <div className="support-stats">
        <div className="stat-card">
          <h3>Open Tickets</h3>
          <p>{tickets.filter(t => t.status === 'open').length}</p>
        </div>
        <div className="stat-card">
          <h3>In Progress</h3>
          <p>{tickets.filter(t => t.status === 'in_progress').length}</p>
        </div>
        <div className="stat-card">
          <h3>Resolved Today</h3>
          <p>{tickets.filter(t => t.status === 'resolved').length}</p>
        </div>
        <div className="stat-card">
          <h3>High Priority</h3>
          <p>{tickets.filter(t => t.priority === 'high' || t.priority === 'urgent').length}</p>
        </div>
      </div>

      <div className="support-layout">
        <div className="tickets-list">
          <div className="filter-tabs">
            <button 
              className={`tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({tickets.length})
            </button>
            <button 
              className={`tab ${filter === 'open' ? 'active' : ''}`}
              onClick={() => setFilter('open')}
            >
              Open ({tickets.filter(t => t.status === 'open').length})
            </button>
            <button 
              className={`tab ${filter === 'in_progress' ? 'active' : ''}`}
              onClick={() => setFilter('in_progress')}
            >
              In Progress ({tickets.filter(t => t.status === 'in_progress').length})
            </button>
            <button 
              className={`tab ${filter === 'resolved' ? 'active' : ''}`}
              onClick={() => setFilter('resolved')}
            >
              Resolved ({tickets.filter(t => t.status === 'resolved').length})
            </button>
          </div>

          <div className="tickets">
            {filteredTickets.map(ticket => (
              <div 
                key={ticket.id}
                className={`ticket-card ${selectedTicket?.id === ticket.id ? 'selected' : ''}`}
                onClick={() => setSelectedTicket(ticket)}
              >
                <div className="ticket-header">
                  <h4>{ticket.title}</h4>
                  <span className={`priority ${ticket.priority}`}>
                    {ticket.priority}
                  </span>
                </div>
                <div className="ticket-meta">
                  <span className="ticket-id">{ticket.id}</span>
                  <span className="customer">{ticket.customerName}</span>
                  <span className={`status ${ticket.status}`}>
                    {ticket.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="ticket-description">
                  {ticket.description.substring(0, 100)}...
                </div>
                <div className="ticket-footer">
                  <span className="category">{ticket.category}</span>
                  <span className="date">{ticket.createdAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedTicket && (
          <div className="ticket-detail">
            <div className="ticket-detail-header">
              <h2>{selectedTicket.title}</h2>
              <div className="ticket-actions">
                <select 
                  value={selectedTicket.status}
                  onChange={(e) => updateTicketStatus(selectedTicket.id, e.target.value as SupportTicket['status'])}
                  className="status-select"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>

            <div className="ticket-info">
              <div className="info-row">
                <strong>Ticket ID:</strong> {selectedTicket.id}
              </div>
              <div className="info-row">
                <strong>Customer:</strong> {selectedTicket.customerName} ({selectedTicket.customerEmail})
              </div>
              <div className="info-row">
                <strong>Category:</strong> {selectedTicket.category}
              </div>
              <div className="info-row">
                <strong>Priority:</strong> 
                <span className={`priority ${selectedTicket.priority}`}>
                  {selectedTicket.priority}
                </span>
              </div>
              <div className="info-row">
                <strong>Created:</strong> {selectedTicket.createdAt}
              </div>
            </div>

            <div className="ticket-description-full">
              <h3>Description</h3>
              <p>{selectedTicket.description}</p>
            </div>

            <div className="ticket-responses">
              <h3>Responses</h3>
              <div className="responses-list">
                {selectedTicket.responses.map(response => (
                  <div key={response.id} className={`response ${response.authorType}`}>
                    <div className="response-header">
                      <strong>{response.author}</strong>
                      <span className="response-type">
                        {response.authorType === 'customer' ? 'Customer' : 'Support'}
                      </span>
                      <span className="response-time">
                        {new Date(response.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="response-message">
                      {response.message}
                    </div>
                  </div>
                ))}
              </div>

              <div className="add-response">
                <textarea
                  value={newResponse}
                  onChange={(e) => setNewResponse(e.target.value)}
                  placeholder="Type your response..."
                  rows={4}
                />
                <button onClick={addResponse} className="btn-send">
                  Send Response
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TechSupportPanel;
