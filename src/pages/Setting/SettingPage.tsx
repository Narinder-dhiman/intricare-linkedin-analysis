import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  MdChevronRight,
  MdDeleteOutline,
  MdInfo,
} from 'react-icons/md';
import { supabase } from '../../utils/supabaseClient';
import { useToast } from '../../context/ToastContext';
import './SettingPage.css';
import '../AdvancedWorkflow/AdvancedWorkflowPage.css';

function SettingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const campaignId = searchParams.get('campaignId');
  const { showToast } = useToast();
  const [campaignName, setCampaignName] = useState('New Outreach Campaign');
  const [sendingWindow, setSendingWindow] = useState('USA Outreach Time');
  const [activeDays, setActiveDays] = useState<string[]>(['MON', 'TUE', 'WED', 'THU', 'SAT']);
  const [timeRange, setTimeRange] = useState('11:30 AM - 04:00 PM');
  const [timezoneVal, setTimezoneVal] = useState('USA Timezone');
  const [aiAssistReplies, setAiAssistReplies] = useState(false);
  const [aiAssistFollowups, setAiAssistFollowups] = useState(2);
  const [triggerZapier, setTriggerZapier] = useState(true);
  const [triggerEvents, setTriggerEvents] = useState<string[]>(['Response received']);

  useEffect(() => {
    if (campaignId) {
      const loadCampaign = async () => {
        try {
          const { data, error } = await supabase
            .from('campaigns')
            .select('*')
            .eq('id', campaignId)
            .single();
          if (error) throw error;
          if (data) {
            if (data.name) setCampaignName(data.name);
            if (data.timezone) setTimezoneVal(data.timezone);
            if (data.active_days) setActiveDays(data.active_days);
            if (data.time_range) setTimeRange(data.time_range);
            if (data.ai_assist_replies !== undefined) setAiAssistReplies(data.ai_assist_replies);
            if (data.ai_assist_followups !== undefined) setAiAssistFollowups(data.ai_assist_followups);
            if (data.trigger_zapier !== undefined) setTriggerZapier(data.trigger_zapier);
            if (data.trigger_events) setTriggerEvents(data.trigger_events);
          }
        } catch (err) {
          console.error('Error loading campaign settings:', err);
          showToast('Error loading campaign details.', 'error');
        }
      };
      loadCampaign();
    }
  }, [campaignId]);

  const handleDayToggle = (day: string) => {
    if (activeDays.includes(day)) {
      setActiveDays(activeDays.filter(d => d !== day));
    } else {
      setActiveDays([...activeDays, day]);
    }
  };

  const handleTriggerEventToggle = (evt: string) => {
    if (triggerEvents.includes(evt)) {
      setTriggerEvents(triggerEvents.filter(e => e !== evt));
    } else {
      setTriggerEvents([...triggerEvents, evt]);
    }
  };

  const handleSave = async () => {
    try {
      const payload = {
        name: campaignName,
        timezone: timezoneVal,
        active_days: activeDays,
        time_range: timeRange,
        ai_assist_replies: aiAssistReplies,
        ai_assist_followups: aiAssistFollowups,
        trigger_zapier: triggerZapier,
        trigger_events: triggerEvents,
      };

      if (campaignId) {
        const { error } = await supabase
          .from('campaigns')
          .update(payload)
          .eq('id', campaignId);
        if (error) throw error;
        showToast('Settings saved successfully!', 'success');
      } else {
        const { error } = await supabase
          .from('campaigns')
          .insert([payload]);
        if (error) throw error;
        showToast('Campaign created successfully!', 'success');
      }
      navigate('/campaign');
    } catch (err) {
      console.error('Error saving campaign settings:', err);
      showToast('Error saving settings to Supabase.', 'error');
    }
  };

  return (
    <div className="workflow-page-container setting-page-figma-layout">
      {/* Page Header */}
      <div className="workflow-breadcrumbs-bar">
        <span className="breadcrumb-nav-link" onClick={() => navigate('/campaign')}>Campaign</span>
        <MdChevronRight size={14} className="breadcrumb-sep" />
        <span className="breadcrumb-nav-active">Settings</span>
      </div>

      <div className="advanced-settings-step-wrapper" style={{ marginTop: 8 }}>
        <div className="settings-section-card">

          {/* Campaign name input */}
          <div className="form-group" style={{ marginBottom: 24 }}>
            <label className="form-label" style={{ fontWeight: 600, fontSize: 16, color: '#374151', marginBottom: 6 }}>Campaign name</label>
            <input
              type="text"
              className="form-input"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              style={{ maxWidth: '100%' }}
            />
          </div>

          {/* Two columns: Sending Window and AI Assist */}
          <div className="settings-two-columns-layout">

            {/* Column 1: Sending Window */}
            <div className="sending-window-card">
              <h4 className="card-section-title">Sending Window</h4>
              <p className="card-section-subtitle">Define when the campaign runs</p>

              <select
                className="form-select sending-time-select"
                value={sendingWindow}
                onChange={(e) => setSendingWindow(e.target.value)}
                style={{ marginBottom: 16 }}
              >
                <option value="USA Outreach Time">USA Outreach Time</option>
                <option value="EU Outreach Time">EU Outreach Time</option>
                <option value="APAC Outreach Time">APAC Outreach Time</option>
              </select>

              <div className="days-pill-row-selector" style={{ marginBottom: 16 }}>
                {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((day) => {
                  const isActive = activeDays.includes(day);
                  return (
                    <button
                      key={day}
                      className={`day-selector-pill ${isActive ? 'active' : ''}`}
                      onClick={() => handleDayToggle(day)}
                    >
                      {day}
                    </button>
                  );
                })}
                <button className="trash-day-icon-btn" onClick={() => setActiveDays([])} title="Clear all days">
                  <MdDeleteOutline size={16} />
                </button>
              </div>

              <div className="timezone-time-range-inputs">
                <input
                  type="text"
                  className="form-input timezone-input-small"
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                />
                <input
                  type="text"
                  className="form-input timezone-label-input"
                  value={timezoneVal}
                  onChange={(e) => setTimezoneVal(e.target.value)}
                />
              </div>

              <button className="clear-all-matched-btn" style={{ marginTop: 12, padding: 0 }}>
                + Add New Window
              </button>
            </div>

            {/* Column 2: AI Assist */}
            <div className="ai-assist-settings-card">
              <div className="ai-assist-card-header">
                <div className="ai-title-desc">
                  <h4 className="card-section-title">
                    <span className="ai-robot-bullet-tag">in</span>
                    AI Assist <span className="optional-tag">Optional</span>
                  </h4>
                  <p className="card-section-subtitle">Define when the campaign runs</p>
                </div>
                <button className="btn btn-primary train-ai-btn" onClick={() => showToast('AI Training Sequence Opened', 'info')}>
                  Train AI
                </button>
              </div>

              <div className="ai-toggles-list">
                <div className="ai-toggle-row">
                  <div className="toggle-label-meta">
                    <span className="toggle-main-title">Auto message after reply detected</span>
                    <span className="toggle-sub-title">AI auto-replies to leads who message you back</span>
                  </div>
                  <label className="switch-toggle-widget">
                    <input
                      type="checkbox"
                      checked={aiAssistReplies}
                      onChange={(e) => setAiAssistReplies(e.target.checked)}
                    />
                    <span className="toggle-slider-bubble"></span>
                  </label>
                </div>

                <div className="ai-toggle-row">
                  <div className="toggle-label-meta">
                    <span className="toggle-main-title">
                      Auto handle leads after
                      <input
                        type="number"
                        className="followups-count-field"
                        value={aiAssistFollowups}
                        onChange={(e) => setAiAssistFollowups(parseInt(e.target.value) || 0)}
                      />
                      Follow-ups
                    </span>
                    <span className="toggle-sub-title">AI takes over after two follow-ups.</span>
                  </div>
                  <label className="switch-toggle-widget">
                    <input type="checkbox" defaultChecked />
                    <span className="toggle-slider-bubble"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Zapier trigger events card */}
          <div className="zapier-events-card" style={{ marginTop: 24 }}>
            <div className="zapier-card-checkbox-header">
              <label className="checkbox-trigger-lbl">
                <input
                  type="checkbox"
                  checked={triggerZapier}
                  onChange={(e) => setTriggerZapier(e.target.checked)}
                />
                <span className="checkbox-trigger-txt">Select events to trigger zapier</span>
              </label>
              <MdInfo size={14} style={{ color: '#9CA3AF', marginLeft: 4 }} />
            </div>

            <div className="zapier-events-checkboxes-grid">
              {[
                { key: 'Response received', label: 'Response received' },
                { key: 'Invite sent', label: 'Invite sent' },
                { key: 'Invitation accepted', label: 'Invitation accepted' },
                { key: 'Invitation withdrawn', label: 'Invitation withdrawn' },
                { key: 'Followup Sent', label: 'Followup Sent' }
              ].map((item) => (
                <label className="event-selection-lbl" key={item.key}>
                  <input
                    type="checkbox"
                    checked={triggerEvents.includes(item.key)}
                    onChange={() => handleTriggerEventToggle(item.key)}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            <div className="zapier-works-with-footer">
              <span className="works-with-lbl">Works With</span>
              <div className="works-logos-list">
                <span className="work-logo-badge zapier">zapier</span>
                <span className="work-logo-badge n8n">n8n</span>
                <span className="work-logo-badge webhooks">webhooks</span>
              </div>
            </div>

            <p className="zapier-notice-txt">
              If a lead answers your invite, message, or InMail, we stop sending further steps automatically. <span className="blue-link" style={{ fontSize: 11 }}>Learn more</span>
            </p>
          </div>

          <div className="form-actions" style={{ marginTop: 24, justifyContent: 'flex-end', display: 'flex', gap: 12 }}>
            <button className="btn btn-outline-grey" onClick={() => navigate('/campaign')}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>Save Changes</button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default SettingPage;
