import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdChevronRight,
  MdPause,
  MdPlayArrow,
  MdEdit,
} from 'react-icons/md';
import './StatsPage.css';
import '../AdvancedWorkflow/AdvancedWorkflowPage.css'; // Reuse stats styling for consistent look

function StatsPage() {
  const navigate = useNavigate();
  const [campaignStatus, setCampaignStatus] = useState<'Active' | 'Paused'>('Active');
  const [overviewChannel, setOverviewChannel] = useState<'linkedin' | 'email'>('linkedin');
  const [actionsChannel, setActionsChannel] = useState<'linkedin' | 'email'>('linkedin');

  return (
    <div className="workflow-page-container">
      {/* Page Header */}
      <div className="workflow-breadcrumbs-bar">
        <span className="breadcrumb-nav-link" onClick={() => navigate('/campaign')}>Campaign</span>
        <MdChevronRight size={14} className="breadcrumb-sep" />
        <span className="breadcrumb-nav-active">Campaign Statistics</span>
      </div>

      <div className="campaign-stats-active-dashboard" style={{ marginTop: 8 }}>

        {/* Toolbar */}
        <div className="stats-dashboard-toolbar">
          <select className="form-select filter-dropdown-select" >
            <option>All</option>
          </select>
          <div className="sidebar-search-box table-search-box" >
            <img src="/search-icon.png" />
            <input type="text" placeholder="Search" className="sidebar-search-input" />
          </div>
        </div>

        {/* Main 2-column layout */}
        <div className="stats-two-col-layout">

          {/* LEFT COLUMN */}
          <div className="stats-left-col">

            {/* Campaign Summary Card */}
            <div className="campaign-summary-metrics-card">
              <div className="campaign-summary-card-header">
                <div className="campaign-title-badges">
                  <img src="/marketing.png" alt="" style={{ width: 18, height: 18 }} />
                  <h3 className="summary-c-name">Tech Founder</h3>
                  <div className="summary-c-channels">
                    <span className="summary-chan-lbl linkedin">LinkedIn</span>
                    <span className="summary-chan-lbl email">Email</span>
                  </div>
                  <span className={`ui-badge ui-badge--${campaignStatus === 'Active' ? 'success' : 'warning'}`}>
                    {campaignStatus === 'Active' ? '⚡ Running' : 'Paused'}
                  </span>
                </div>

                <div className="summary-header-actions-group">
                  <button className="action-circle-icon-btn" onClick={() => setCampaignStatus(campaignStatus === 'Active' ? 'Paused' : 'Active')}>
                    {campaignStatus === 'Active' ? <MdPause size={16} /> : <MdPlayArrow size={16} />}
                  </button>
                  <button className="action-circle-icon-btn" onClick={() => navigate('/campaign')}>
                    <MdEdit size={16} />
                  </button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="prospects-progress-meter-row">
                <div className="meter-track-bg" style={{ height: 8 }}>
                  <div className="meter-fill-bar" style={{ width: '37%' }}></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="summary-created-date-lbl" style={{ marginLeft: 0 }}>Created: 8 Jan, 2026</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#EF4444', display: 'inline-block' }}></span>
                      <span style={{ fontSize: 11, fontWeight: 600, color: '#10B981' }}>CRM Connected</span>
                    </div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 500, color: '#6E6B7B' }}>74 / 200 prospects processed</span>
                </div>
              </div>
            </div>

            {/* Campaign Overview */}
            <div className="card-panel campaign-overview-chart-card">
              <div className="card-panel-header">
                <h4 className="card-section-title">Campaign Overview</h4>
                <div className="overview-channel-toggle">
                  <button className={`toggle-option ${overviewChannel === 'linkedin' ? 'active' : ''}`} onClick={() => setOverviewChannel('linkedin')}>LinkedIn</button>
                  <button className={`toggle-option ${overviewChannel === 'email' ? 'active' : ''}`} onClick={() => setOverviewChannel('email')}>Email</button>
                </div>
              </div>

              <div className="stats-overview-bars-grid">
                {[
                  { label: 'New Leads', val: '1,628', perc: '', color: '#818CF8', width: '100%' },
                  { label: 'Invites Sent⊙', val: '988', perc: '61%', percColor: '#10B981', color: '#94A3B8', width: '61%' },
                  { label: 'Invites Accepted⊙', val: '507', perc: '49%', percColor: '#F59E0B', color: '#E5E7EB', width: '31%' },
                  { label: 'Messages Sent', val: '460', perc: '91%', percColor: '#10B981', color: '#A3E635', width: '28%' },
                  { label: 'Replies ⊙', val: '202', perc: '44%', percColor: '#F59E0B', color: '#4ADE80', width: '12%' }
                ].map((bar, i) => (
                  <div className="stats-bar-column" key={i}>
                    <span className="stats-bar-label">{bar.label}</span>
                    <span className="stats-bar-value">{bar.val} {bar.perc && <span style={{ color: bar.percColor, fontSize: 10, fontWeight: 700 }}>{bar.perc}</span>}</span>
                    <div className="stats-bar-track">
                      <div className="stats-bar-fill" style={{ height: bar.width, background: bar.color }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom 2-column: Campaign Actions + Reply Performance */}
            <div className="stats-bottom-two-col">
              {/* Campaign Actions */}
              <div className="card-panel actions-grid-card">
                <div className="card-panel-header">
                  <div className="title-desc">
                    <h4 className="card-section-title">Campaign Actions</h4>
                    <p className="card-section-subtitle">Execution stats & engagement signals</p>
                  </div>
                  <div className="overview-channel-toggle small">
                    <button className={`toggle-option ${actionsChannel === 'linkedin' ? 'active' : ''}`} onClick={() => setActionsChannel('linkedin')}>LinkedIn</button>
                    <button className={`toggle-option ${actionsChannel === 'email' ? 'active' : ''}`} onClick={() => setActionsChannel('email')}>Email</button>
                  </div>
                </div>

                <div className="actions-two-columns-grid">
                  <div className="stats-details-list">
                    <div className="details-row"><span>Remaining Leads:</span><strong>110</strong></div>
                    <div className="details-row"><span>Follow-up message:</span><strong>10</strong></div>
                    <div className="details-row"><span>InMails Sent:</span><strong>20</strong></div>
                    <div className="details-row"><span>Emails:</span><strong>89</strong></div>
                  </div>
                  <div className="stats-details-list">
                    <div className="details-row"><span>Profile Viewed:</span><strong>45</strong></div>
                    <div className="details-row"><span>Profile Followed:</span><strong>140</strong></div>
                    <div className="details-row"><span>Skills Endorsed:</span><strong>50</strong></div>
                    <div className="details-row"><span>Comments Added:</span><strong>54</strong></div>
                  </div>
                </div>

                <div className="team-avatars-bar">
                  <span className="team-lbl">Team:</span>
                  <div className="team-avatars-row">
                    <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=60&h=60&q=80" alt="T1" />
                    <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=60&h=60&q=80" alt="T2" />
                    <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=60&h=60&q=80" alt="T3" />
                  </div>
                </div>
              </div>

              {/* Reply Performance */}
              <div className="card-panel reply-perf-card">
                <div className="card-panel-header">
                  <div className="title-desc">
                    <h4 className="card-section-title">Reply Performance</h4>
                    <p className="card-section-subtitle">Top reply channel</p>
                  </div>
                </div>
                <div className="reply-perf-bars-list">
                  {[
                    { label: 'Follow-up', val: '80%', color: '#5E76F6' },
                    { label: 'InMail', val: '32%', color: '#10B981' },
                    { label: 'Email', val: '11%', color: '#EF4444' },
                    { label: 'Connection Message', val: '79%', color: '#5E76F6' }
                  ].map((perf) => (
                    <div className="perf-bar-row" key={perf.label}>
                      <div className="perf-bar-labels">
                        <span className="p-label">{perf.label}</span>
                        <span className="p-val" style={{ color: perf.color }}>{perf.val}</span>
                      </div>
                      <div className="bar-track small">
                        <div className="bar-fill" style={{ width: perf.val, background: perf.color }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (Sidebar) */}
          <div className="stats-right-col">

            {/* Reply Analysis */}
            <div className="card-panel reply-analysis-ring-card">
              <div className="card-panel-header">
                <h4 className="card-section-title">Reply Analysis</h4>
              </div>

              <div className="gauge-chart-circle-container">
                <svg width="140" height="140" viewBox="0 0 140 140" className="gauge-ring-svg">
                  <circle cx="70" cy="70" r="52" stroke="#E5E7EB" strokeWidth="12" fill="transparent" strokeLinecap="round" />
                  <circle cx="70" cy="70" r="52" stroke="#5E76F6" strokeWidth="12" strokeDasharray="327" strokeDashoffset="65" fill="transparent" strokeLinecap="round" style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }} />
                </svg>
                <div className="gauge-center-txt">
                  <span className="gauge-perc-val">80%</span>
                  <span className="gauge-lbl">Discussions</span>
                </div>
              </div>

              <div className="discussion-breakdown-bullets">
                <div className="discussion-breakdown-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#6E6B7B' }}>Status</span>
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#6E6B7B' }}>Results</span>
                </div>
                <div className="bullet-row"><span className="bullet-dot positive"></span><span>Positive</span><span className="bullet-val">12%</span></div>
                <div className="bullet-row"><span className="bullet-dot neutral"></span><span>Neutral</span><span className="bullet-val">14%</span></div>
                <div className="bullet-row"><span className="bullet-dot negative"></span><span>Negative</span><span className="bullet-val">8%</span></div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card-panel recent-activity-card">
              <div className="card-panel-header">
                <h4 className="card-section-title">Recent Campaign Activity</h4>
              </div>

              <div className="activity-timeline-list">
                {[
                  { time: '09:14 AM', text: 'Campaign started', author: 'by Aman S.', color: '#5E76F6' },
                  { time: '10:30 AM', text: 'Reply received', author: 'from Suresh K.', color: '#F59E0B' },
                  { time: '10:35 AM', text: 'Follow-up message sent', author: 'by System', color: '#EF4444' },
                  { time: '10:35 AM', text: 'Connection accepted', author: 'by Suresh K. (Prospect)', color: '#EF4444' },
                  { time: '10:45 AM', text: 'Campaign paused', author: 'by Aman S.', color: '#EF4444' }
                ].map((act, idx) => (
                  <div className="activity-timeline-item" key={idx}>
                    <div className="activity-bullet-node" style={{ background: act.color }}></div>
                    <div className="activity-txt-meta">
                      <span className="act-time">{act.time}</span>
                      <span className="act-desc"><strong>{act.text}</strong></span>
                      <span className="act-author">{act.author}</span>
                    </div>
                  </div>
                ))}
              </div>

              <span className="blue-link" style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>↻ Open Activity Log</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default StatsPage;
