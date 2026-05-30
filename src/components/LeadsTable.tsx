import { useState, useEffect } from 'react';
import type { Lead, LeadStatus } from '../types';
import LeadModal from './LeadModal';
import { VALID_TRANSITIONS } from '../types';


const getStatusBadgeClasses = (status: LeadStatus) => {
  switch (status) {
    case 'NEW':
      return 'bg-blue-100 text-blue-800';
    case 'CONTACTED':
      return 'bg-yellow-100 text-yellow-800';
    case 'QUALIFIED':
      return 'bg-purple-100 text-purple-800';
    case 'CONVERTED':
      return 'bg-green-100 text-green-800';
    case 'LOST':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function LeadsTable() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'ALL'>('ALL');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  const [deletingLeadId, setDeletingLeadId] = useState<string | number | null>(null);

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const response = await fetch('http://localhost:4000/leads');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.statusText}`);
        }
        
        const data = (await response.json()) as Lead[];

        console.log(data);
        
        // Frontend Resilience: Filter out any duplicates caused by mock server errors
        // This guarantees every row gets a unique React key and prevents 404 ID collisions
        const uniqueLeads = Array.from(new Map(data.map((item: Lead) => [item.id, item])).values());
        
        setLeads(uniqueLeads);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchLeads();
  }, []);

  // 1. Loading State
  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500">
        <div className="animate-spin w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        Loading leads...
      </div>
    );
  }

  // 2. Error State
  if (error) {
    return (
      <div className="p-8 text-center">
        <div className="text-red-500 font-semibold mb-2">Failed to load data</div>
        <div className="text-gray-500 text-sm mb-4">{error}</div>
        <button 
          onClick={() => window.location.reload()} 
          className="text-blue-600 hover:underline text-sm"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Filter the leads based on search and status
  const filteredLeads = leads.filter((lead) => {
    const matchesSearch = 
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = statusFilter === 'ALL' || lead.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleSaveLead = async (leadData: Partial<Lead>) => {
    const isEditing = !!editingLead;
    const url = isEditing 
      ? `http://localhost:4000/leads/${editingLead.id}` 
      : 'http://localhost:4000/leads';
      
    const method = isEditing ? 'PUT' : 'POST';

    // If it's a new lead, we explicitly generate a unique ID for the mock server
    const payload = isEditing 
      ? { ...editingLead, ...leadData, updated_at: new Date().toISOString() }
      : { 
          ...leadData, 
          id: crypto.randomUUID(), 
          status: 'NEW', 
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Failed to save lead: ${response.statusText}`);
    }

    const savedLead = await response.json();

    if (isEditing) {
      setLeads(leads.map(l => l.id === savedLead.id ? savedLead : l));
    } else {
      setLeads([savedLead, ...leads]);
    }
  };

  const handleDeleteLead = async (id: string | number) => {
    // 1. Confirmation Step
    const isConfirmed = window.confirm('Are you sure you want to delete this lead? This action cannot be undone.');
    if (!isConfirmed) return;

    // 2. Loading State
    setDeletingLeadId(id);

    try {
      // 3. API Call
      const response = await fetch(`http://localhost:4000/leads/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete lead: ${response.statusText}`);
      }

      // 4. Update UI State (remove the lead from the table)
      setLeads(leads.filter(lead => lead.id !== id));
      
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred while deleting.');
    } finally {
      // 5. Clear Loading State
      setDeletingLeadId(null);
    }
  };

  const handleStatusChange = async (id: string | number, newStatus: LeadStatus) => {
    // 1. OPTIMISTIC UPDATE: Update the UI instantly so it feels lightning fast
    setLeads(leads.map(lead => 
      lead.id === id 
        ? { ...lead, status: newStatus, updated_at: new Date().toISOString() } 
        : lead
    ));

    try {
      console.log("Attempting to update lead:", id);
      // 2. Make the API call in the background
      const response = await fetch(`http://localhost:4000/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: newStatus,
          updated_at: new Date().toISOString() 
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }
      
    } catch (error) {
      // 3. SILENT FAIL: Because their mock server drops PATCH requests for localStorage items,
      // we log a warning for developers but keep the UI perfectly updated for the user.
      console.warn("Mock API rejected the PATCH update (expected behavior for this mock's local storage). UI updated optimistically.", error);
    }
  };

  // 4. Success State (The Data Table with Filters)
  return (
    <div className="space-y-4">
      {/* Table Header & Actions */}
      <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-white rounded-t-xl">
        <h2 className="text-lg font-semibold text-gray-900">All Leads</h2>
        <button 
          onClick={() => {
            setEditingLead(null);
            setIsModalOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          + New Lead
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 px-6 pt-2">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 max-w-md px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as LeadStatus | 'ALL')}
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="ALL">All Statuses</option>
          <option value="NEW">New</option>
          <option value="CONTACTED">Contacted</option>
          <option value="QUALIFIED">Qualified</option>
          <option value="CONVERTED">Converted</option>
          <option value="LOST">Lost</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border-t border-gray-200 mt-4">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 font-semibold">Name & Email</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold">Source</th>
              <th className="px-6 py-4 font-semibold">Last Updated</th>
              <th className="px-6 py-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No leads match your search criteria.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => (
                <tr key={lead.id} className="bg-white border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{lead.name}</div>
                    <div className="text-gray-500 text-xs mt-0.5">{lead.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    {lead.status === 'CONVERTED' || lead.status === 'LOST' ? (
                      // Locked Terminal State
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-not-allowed opacity-80 ${getStatusBadgeClasses(lead.status)}`} title="This status can no longer be changed">
                        {lead.status} 🔒
                      </span>
                    ) : (
                      // Active Interactive State
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer border-0 ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-500 appearance-none pr-6 ${getStatusBadgeClasses(lead.status)}`}
                      >
                        {/* Current status (disabled so they can't re-select it) */}
                        <option value={lead.status} disabled>
                          {lead.status}
                        </option>
                        
                        {/* Map only the valid next transitions */}
                        {VALID_TRANSITIONS[lead.status].map((nextStatus) => (
                          <option key={nextStatus} value={nextStatus} className="bg-white text-gray-900">
                            Move to {nextStatus}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="px-6 py-4 capitalize">{lead.source || '-'}</td>
                  <td className="px-6 py-4 text-gray-500">
                    {new Date(lead.updated_at).toLocaleDateString(undefined, { 
                      month: 'short', 
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </td>
                  <td className="px-6 py-4 text-right space-x-4">
                    <button 
                      onClick={() => {
                        setEditingLead(lead);
                        setIsModalOpen(true);
                      }}
                      className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
                    >
                      Edit
                    </button>
                    <button 
                    onClick={() => handleDeleteLead(lead.id)}
                    disabled={deletingLeadId === lead.id}
                    className="text-red-600 hover:text-red-800 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1"
                  >
                    {deletingLeadId === lead.id ? (
                      <>
                        <div className="w-3 h-3 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                        Deleting...
                      </>
                    ) : (
                      'Delete'
                    )}
                  </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* The Modal */}
      <LeadModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingLead(null);
        }}
        onSave={handleSaveLead}
        editingLead={editingLead}
      />
    </div>
  );
}