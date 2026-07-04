import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdAdd, MdMoreVert, MdFileDownload, MdBarChart, MdContentCopy, MdDelete, MdSettings } from 'react-icons/md';
import { supabase } from '../../utils/supabaseClient';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/EmptyState/EmptyState';
import './CampaignPage.css';

// Types
interface Campaign {
  id: string;
  name: string;
  status: 'Active' | 'Paused' | 'Draft' | 'Completed';
  type: 'Email' | 'SMS' | 'Push' | 'WhatsApp';
  audience_count: number;
  start_date: string;
  end_date: string;
  timezone?: string;
  active_days?: string[];
  time_range?: string;
  ai_assist_replies?: boolean;
  ai_assist_followups?: number;
  trigger_zapier?: boolean;
  trigger_events?: string[];
  crm_status?: string;
  invites_sent?: number;
  reply_rate?: number;
  email_sent?: number;
  daily_limit?: string;
  created_at?: string;
}

function CampaignPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [channelFilter, setChannelFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedMode, setSelectedMode] = useState<'advanced' | 'standard'>('advanced');

  // Three-dot action menu active ID
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Custom delete confirmation modal state
  const [deleteCampaignId, setDeleteCampaignId] = useState<string | null>(null);

  // Selected campaigns state
  const [selectedCampaignIds, setSelectedCampaignIds] = useState<string[]>([]);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCampaigns(data || []);
    } catch (err) {
      console.error('Error fetching campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.table-row-action-menu-container')) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('click', handleDocumentClick);
    return () => {
      document.removeEventListener('click', handleDocumentClick);
    };
  }, []);

  const handleDeleteClick = (id: string) => {
    setDeleteCampaignId(id);
    setActiveMenuId(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteCampaignId) return;
    try {
      const { error } = await supabase
        .from('campaigns')
        .delete()
        .eq('id', deleteCampaignId);

      if (error) throw error;
      setDeleteCampaignId(null);
      fetchCampaigns();
    } catch (err) {
      console.error('Error deleting campaign:', err);
    }
  };

  const handleDuplicate = async (campaign: Campaign) => {
    try {
      const dup = {
        name: campaign.name + ' (Copy)',
        status: 'Draft' as const,
        type: campaign.type,
        audience_count: campaign.audience_count,
        start_date: campaign.start_date,
        end_date: campaign.end_date,
        timezone: campaign.timezone,
        active_days: campaign.active_days,
        time_range: campaign.time_range,
        ai_assist_replies: campaign.ai_assist_replies,
        ai_assist_followups: campaign.ai_assist_followups,
        trigger_zapier: campaign.trigger_zapier,
        trigger_events: campaign.trigger_events,
        crm_status: 'Synced',
        invites_sent: 0,
        reply_rate: 0,
        email_sent: 0,
        daily_limit: campaign.daily_limit,
      };

      const { error } = await supabase
        .from('campaigns')
        .insert([dup]);

      if (error) throw error;
      setActiveMenuId(null);
      fetchCampaigns();
    } catch (err) {
      console.error('Error duplicating campaign:', err);
    }
  };

  const handleCrmSync = (id: string) => {
    setCampaigns(prev => prev.map(c => c.id === id ? { ...c, crm_status: 'Syncing' } : c));
    showToast('Syncing campaign to CRM...', 'info');

    setTimeout(async () => {
      try {
        const { error } = await supabase
          .from('campaigns')
          .update({ crm_status: 'Synced' })
          .eq('id', id);
        if (error) throw error;
        fetchCampaigns();
        showToast('Synced to CRM successfully!', 'success');
      } catch (err) {
        console.error('Error syncing CRM:', err);
        showToast('CRM sync failed.', 'error');
        fetchCampaigns();
      }
    }, 1500);
  };

  const handleClearAll = () => {
    setChannelFilter('All');
    setStatusFilter('All');
  };

  const handleSelectCampaign = (id: string) => {
    setSelectedCampaignIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedCampaignIds.length === filtered.length) {
      setSelectedCampaignIds([]);
    } else {
      setSelectedCampaignIds(filtered.map(c => c.id));
    }
  };

  const handleExportList = () => {
    if (filtered.length === 0) {
      showToast('No campaigns to export.', 'info');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('Popup blocked! Please allow popups to export PDF.', 'error');
      return;
    }

    const rowsHtml = filtered.map(c => `
      <tr>
        <td style="font-weight: 600;">${c.name}</td>
        <td>${c.type}</td>
        <td><span style="display: inline-block; padding: 4px 8px; border-radius: 4px; font-weight: 600; font-size: 11px; background-color: ${c.status === 'Active' ? '#E5F8EE' : '#FEF3C7'}; color: ${c.status === 'Active' ? '#549A75' : '#D97706'};">${c.status === 'Active' ? 'Running' : c.status}</span></td>
        <td>${c.crm_status || 'Not Synced'}</td>
        <td>${c.invites_sent || 265}</td>
        <td>${c.reply_rate || 125}%</td>
        <td>${c.email_sent || 400}</td>
        <td>${c.daily_limit || '40 invites/day'}</td>
        <td>${c.created_at ? new Date(c.created_at).toLocaleDateString('en-GB') : '21 Jan, 2026'}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Campaigns List Report</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap');
            body { font-family: 'Montserrat', sans-serif; padding: 30px; color: #5E5873; background: #FFF; }
            .header-container { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #F3F2F7; padding-bottom: 15px; margin-bottom: 25px; }
            h1 { font-size: 22px; font-weight: 700; color: #1B1340; margin: 0; }
            .date-stamp { font-size: 12px; color: #B9B9C3; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th, td { border: 1px solid #E5E7EB; padding: 12px 14px; text-align: left; font-size: 12px; }
            th { background-color: #F3F2F7; font-weight: 600; color: #5E5873; text-transform: uppercase; letter-spacing: 0.5px; }
            tr:nth-child(even) td { background-color: #F9FAFB; }
            .footer { margin-top: 30px; text-align: center; font-size: 11px; color: #B9B9C3; border-top: 1px solid #F3F2F7; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div class="header-container">
            <div>
              <h1>All Campaigns List</h1>
              <span style="font-size: 12px; color: #828282;">Outreach initiatives overview report</span>
            </div>
            <div class="date-stamp">Exported: ${new Date().toLocaleDateString('en-GB')}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Channel</th>
                <th>Status</th>
                <th>CRM Status</th>
                <th>Invites Sent</th>
                <th>Reply Rate</th>
                <th>Email Sent</th>
                <th>Daily Limit</th>
                <th>Created At</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          <div class="footer">
            Generated via Intricare Frontend Campaign Manager. Page 1 of 1
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    showToast('Campaign list exported as PDF!', 'success');
  };

  const filtered = campaigns.filter(c => {
    const matchesChannel = channelFilter === 'All' || c.type === channelFilter;
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesChannel && matchesStatus;
  });

  return (
    <div className="campaign-page">
      {loading ? (
        <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-secondary)' }}>
          Loading campaigns...
        </div>
      ) : campaigns.length === 0 ? (
        /* Floating White Container Card for Empty State (Figma Mockup) */
        <div className="campaign-empty-state-card">
          {/* Simple Filters Bar inside the card */}
          <div className="campaign-filters-row" style={{ border: 'none', background: 'transparent', padding: 0, boxShadow: 'none', justifyContent: 'flex-start', gap: 12, marginBottom: 24 }}>
            <select className="form-select filter-dropdown-select" >
              <option value="All">All</option>
            </select>

            <div className="sidebar-search-box table-search-box" >
              <img src="/search-icon.png" />
              <input type="text" placeholder="Search" className="sidebar-search-input" style={{ border: 'none', background: 'transparent', fontSize: 13, width: '100%', outline: 'none' }} />
            </div>
          </div>

          {/* Illustration & Button */}
          <EmptyState
            title=""
            description=""
            buttonText="New Campaign"
            onButtonClick={() => setShowCreateModal(true)}
          />
        </div>
      ) : (
        <>
          {/* Page Header (Matches Image 4/5) - ONLY shows if table has data */}
          <div className="campaign-list-header-row">
            <div className="title-desc-group">
              <h1 className="campaigns-list-title">All Campaigns List</h1>
              <p className="campaigns-list-desc">A quick look at all of your outreach initiatives.</p>
            </div>
            <Button
              variant="primary"
              icon={<MdAdd size={16} />}
              onClick={() => setShowCreateModal(true)}
            >
              New Campaign
            </Button>
          </div>

          {/* Filters Bar (Matches Image 4/5) - ONLY shows if table has data */}
          <div className="campaign-filters-row">
            <div className="filters-group-left">
              <select
                className="form-select filter-dropdown-select"
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
              >
                <option value="All">Channel</option>
                <option value="Email">Email</option>
                <option value="SMS">SMS</option>
                <option value="Push">Push Notification</option>
                <option value="WhatsApp">WhatsApp</option>
              </select>

              <select
                className="form-select filter-dropdown-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">Status</option>
                <option value="Active">Running / Active</option>
                <option value="Paused">Paused</option>
                <option value="Draft">Draft</option>
                <option value="Completed">Completed</option>
              </select>

              <button className="clear-all-filter-btn" onClick={handleClearAll}>
                Clear All
              </button>
            </div>

            <button className="export-list-action-btn" onClick={handleExportList}>
              <MdFileDownload size={16} />
              <span>Export List</span>
            </button>
          </div>

          {filtered.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center', background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 'var(--card-radius)' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>No Campaigns Found</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                No campaigns match your active search or filters.
              </p>
              <Button variant="outline" onClick={handleClearAll}>Clear Filters</Button>
            </div>
          ) : (
            /* Redesigned Campaigns Table (Figma Image 4/5) */
            <div className="table-wrapper campaigns-dashboard-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>
                      <input
                        type="checkbox"
                        checked={filtered.length > 0 && selectedCampaignIds.length === filtered.length}
                        onChange={handleSelectAll}
                      />
                    </th>
                    <th>ALL CAMPAIGNS</th>
                    <th>CRM</th>
                    <th>INVITES SENT</th>
                    <th>REPLY RATE</th>
                    <th>EMAIL SENT</th>
                    <th>SENDER</th>
                    <th>STATUS</th>
                    <th>DAILY LIMIT</th>
                    <th style={{ width: 48 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((campaign, index) => (
                    <tr key={campaign.id} style={{ position: 'relative' }}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedCampaignIds.includes(campaign.id)}
                          onChange={() => handleSelectCampaign(campaign.id)}
                        />
                      </td>
                      <td>
                        <div className="campaign-info-cell">
                          <div className="campaign-name-row">
                            <span className="c-name">{campaign.name}</span>
                            <div className="c-badges">
                              <span className="c-channel-tag-badge">LinkedIn</span>
                              <span className="c-channel-tag-badge">Email</span>
                            </div>
                          </div>
                          <span className="c-date-subtext">
                            Created On: {campaign.created_at ? new Date(campaign.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '21 Jan, 2026'}
                          </span>
                        </div>
                      </td>
                      <td>
                        {campaign.crm_status === 'Synced' ? (
                          <div className="crm-synced-status">
                            {index === 3 ? (
                              <img src="/crm2.png" alt="CRM Synced" style={{ marginTop: "4px", flexShrink: 0 }} />
                            ) : (
                              <img src="/crm1.png" alt="CRM Synced" style={{ marginTop: "4px", flexShrink: 0 }} />
                            )}
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                              <span className="crm-txt">Synced</span>
                              <span className="crm-time-subtext">{index === 0 ? '2h ago' : index === 3 ? '1d ago' : index === 4 ? '5h ago' : '6h ago'}</span>
                            </div>
                          </div>
                        ) : campaign.crm_status === 'Syncing' ? (
                          <div className="crm-synced-status">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" style={{ marginRight: 4, flexShrink: 0, marginTop: 4 }} className="animate-spin">
                              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path>
                            </svg>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                              <span className="crm-txt" style={{ color: '#3B82F6' }}>Syncing</span>
                              <span className="crm-time-subtext">In Progress</span>
                            </div>
                          </div>
                        ) : campaign.crm_status === 'Error' ? (
                          <div className="crm-synced-status">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" style={{ marginRight: 4, flexShrink: 0, marginTop: 4 }}>
                              <circle cx="12" cy="12" r="10"></circle>
                              <line x1="12" y1="8" x2="12" y2="12"></line>
                              <line x1="12" y1="16" x2="12.01" y2="16"></line>
                            </svg>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                              <span className="crm-txt" style={{ color: '#EF4444' }}>Error</span>
                              <span className="crm-time-subtext">Failed</span>
                            </div>
                          </div>
                        ) : (
                          <button className="crm-sync-action-btn" onClick={() => handleCrmSync(campaign.id)}>
                            Sync to CRM
                          </button>
                        )}
                      </td>
                      <td>
                        <div className="metric-rate-cell">
                          <span className="metric-value">{campaign.invites_sent || 265}</span>
                          <span className="metric-rate-lbl">15% Accepted</span>
                        </div>
                      </td>
                      <td>
                        <div className="metric-rate-cell">
                          <span className="metric-value">{campaign.reply_rate || 125}</span>
                          <span className="metric-rate-lbl">10% Received</span>
                        </div>
                      </td>
                      <td>
                        <div className="metric-rate-cell">
                          <span className="metric-value">{campaign.email_sent || 400}</span>
                          <span className="metric-rate-lbl">10% Mail Opened</span>
                        </div>
                      </td>
                      <td>
                        <div className="senders-avatars-group">
                          <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=60&h=60&q=80" alt="S1" />
                          <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=60&h=60&q=80" alt="S2" />
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className={`ui-badge ui-badge--${campaign.status === 'Active' ? 'success' : campaign.status === 'Paused' ? 'warning' : 'default'}`}>
                            <img src="/pause.png" alt="Paused" />
                            {campaign.status === 'Active' ? 'Running' : campaign.status}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="daily-limit-lbl">{campaign.daily_limit || '40 invites/day'}</span>
                      </td>
                      <td>
                        <div className="table-row-action-menu-container">
                          <button
                            className="table-action-menu-trigger-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(activeMenuId === campaign.id ? null : campaign.id);
                            }}
                          >
                            <MdMoreVert size={18} />
                          </button>

                          {/* Dropdown Menu (Figma Image 4/5 action menu) */}
                          {activeMenuId === campaign.id && (
                            <div className="dropdown-action-menu-panel">
                              <button
                                className="menu-option-action-item"
                                onClick={() => navigate(`/advanced-workflow?campaignId=${campaign.id}&step=4`)}
                              >
                                <MdBarChart size={14} />
                                <span>View Analytics</span>
                              </button>
                              <button
                                className="menu-option-action-item"
                                onClick={() => navigate(`/advanced-workflow?campaignId=${campaign.id}&step=3`)}
                              >
                                <MdSettings size={14} />
                                <span>Edit Sequence</span>
                              </button>
                              <button
                                className="menu-option-action-item"
                                onClick={() => handleDuplicate(campaign)}
                              >
                                <MdContentCopy size={14} />
                                <span>Duplicate</span>
                              </button>
                              <button
                                className="menu-option-action-item delete-option"
                                onClick={() => handleDeleteClick(campaign.id)}
                              >
                                <MdDelete size={14} />
                                <span>Delete</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Select Workflow Mode Modal Popup (Figma style) */}
      {showCreateModal && (
        <div className="modal-backdrop">
          <div className="workflow-mode-dialog">
            <div className="dialog-header">
              <div className="dialog-title-group">
                <h3 className="dialog-title">Select Workflow Mode</h3>
                <p className="dialog-subtext">Choose how you want your campaign to behave</p>
              </div>
              <button className="dialog-close-btn" onClick={() => setShowCreateModal(false)}>
                <img src="cancel-circle.png" />
              </button>
            </div>

            <div className="dialog-body">
              {/* Option 1: Advanced Workflow */}
              <div
                className={`mode-option-card ${selectedMode === 'advanced' ? 'selected' : ''}`}
                onClick={() => setSelectedMode('advanced')}
              >
                <div className="mode-radio-group">
                  <div className={`mode-radio-circle ${selectedMode === 'advanced' ? 'checked' : ''}`} />
                  <div className="mode-text-details">
                    <div className="mode-title-row">
                      <span className="mode-name">Advanced Workflow</span>
                      <span className="recommended-badge">Recommended</span>
                    </div>
                    <span className="mode-subtitle">Best for high-volume outreach</span>
                    <div className="mode-bullets-row">
                      <span className="bullet-item"><span className="bullet-dot" />Conditional logic</span>
                      <span className="bullet-item"><span className="bullet-dot" />Multiple paths</span>
                      <span className="bullet-item"><span className="bullet-dot" />More control</span>
                    </div>
                  </div>
                </div>
                <div className="mode-preview-img-wrapper">
                  <img src="/workflow-mode-1.png" />
                </div>
              </div>

              {/* Option 2: Standard Workflow */}
              <div
                className={`mode-option-card ${selectedMode === 'standard' ? 'selected' : ''}`}
                onClick={() => setSelectedMode('standard')}
              >
                <div className="mode-radio-group">
                  <div className={`mode-radio-circle ${selectedMode === 'standard' ? 'checked' : ''}`} />
                  <div className="mode-text-details">
                    <div className="mode-title-row">
                      <span className="mode-name">Standard Workflow</span>
                    </div>
                    <span className="mode-subtitle">Best for beginners</span>
                    <div className="mode-bullets-row">
                      <span className="bullet-item"><span className="bullet-dot" />Linear steps</span>
                      <span className="bullet-item"><span className="bullet-dot" />No conditions</span>
                      <span className="bullet-item"><span className="bullet-dot" />Easy Setup</span>
                    </div>
                  </div>
                </div>
                <div className="mode-preview-img-wrapper">
                  <img src="/workflow-mode-2.png" />
                </div>
              </div>
            </div>

            <div className="dialog-footer">
              <button className="btn btn-outline-grey" onClick={() => setShowCreateModal(false)}>
                Close
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setShowCreateModal(false);
                  if (selectedMode === 'advanced') {
                    navigate('/advanced-workflow');
                  } else {
                    navigate('/campaign-type');
                  }
                }}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Campaign Confirmation Modal (Figma Custom style dialog) */}
      {deleteCampaignId && (
        <div className="modal-backdrop">
          <div className="workflow-mode-dialog" style={{ maxWidth: 450 }}>
            <div className="dialog-header">
              <div className="dialog-title-group">
                <h3 className="dialog-title" style={{ color: '#EF4444' }}>Delete Campaign</h3>
                <p className="dialog-subtext">This action cannot be undone.</p>
              </div>
              <button className="dialog-close-btn" onClick={() => setDeleteCampaignId(null)}>
                <img src="cancel-circle.png" alt="Close" />
              </button>
            </div>

            <div className="dialog-body" style={{ minHeight: 100 }}>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Are you sure you want to delete this campaign? If you choose to delete, it will be permanently removed from your outreach database.
              </p>
            </div>

            <div className="dialog-footer">
              <button className="btn btn-outline-grey" onClick={() => setDeleteCampaignId(null)}>
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={handleDeleteConfirm}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CampaignPage;
