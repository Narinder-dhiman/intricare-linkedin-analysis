import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  MdCheck,
  MdCloudDownload,
  MdChevronRight,
  MdKeyboardArrowUp,
  MdKeyboardArrowDown,
  MdOutlineLink,
  MdDeleteOutline,
  MdSearch,
  MdPause,
  MdPlayArrow,
} from 'react-icons/md';
import { supabase } from '../../utils/supabaseClient';
import { useToast } from '../../context/ToastContext';
import './AdvancedWorkflowPage.css';

function AdvancedWorkflowPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const campaignIdParam = searchParams.get('campaignId');
  const stepParam = searchParams.get('step');

  // State for start modal
  const [showModeModal, setShowModeModal] = useState(false);
  const [selectedMode, setSelectedMode] = useState<'advanced' | 'standard'>('advanced');

  // Step state
  const [activeStep, setActiveStep] = useState(1); // 1 to 4
  const [selectedImportMethod, setSelectedImportMethod] = useState<string | null>(null);

  // Accordions expands
  const [importMethodExpanded, setImportMethodExpanded] = useState(true);
  const [linkedinUrlExpanded, setLinkedinUrlExpanded] = useState(true);
  const [csvUploadExpanded, setCsvUploadExpanded] = useState(true);


  // Lookalike selection states
  const [showLookalikeModal, setShowLookalikeModal] = useState(false);
  const [lookalikeListState, setLookalikeListState] = useState<'empty' | 'list'>('empty');
  const [selectedLookalikeList, setSelectedLookalikeList] = useState<string | null>(null);
  const [audiences, setAudiences] = useState<any[]>([]);
  const [newListName, setNewListName] = useState('');
  const [newListSize, setNewListSize] = useState('1000');
  const [showCreateListModal, setShowCreateListModal] = useState(false);

  // Step 2 Sender profiles tab state
  const [senderProfilesTab, setSenderProfilesTab] = useState<'linkedin' | 'email'>('linkedin');
  const [selectedSenders, setSelectedSenders] = useState<string[]>([]);

  // Step 3 Settings states (Figma Image 1: Setting screen)
  const [campaignName, setCampaignName] = useState('New Outreach Campaign');
  const [sendingWindow, setSendingWindow] = useState('USA Outreach Time');
  const [activeDays, setActiveDays] = useState<string[]>(['MON', 'TUE', 'WED', 'THU', 'SAT']);
  const [timeRange, setTimeRange] = useState('11:30 AM - 04:00 PM');
  const [timezoneVal, setTimezoneVal] = useState('USA Timezone');
  const [aiAssistReplies, setAiAssistReplies] = useState(false);
  const [aiAssistFollowups, setAiAssistFollowups] = useState(2);
  const [triggerZapier, setTriggerZapier] = useState(true);
  const [triggerEvents, setTriggerEvents] = useState<string[]>(['Response received']);

  // Step 4 Stats states (Figma Image 2 & 3: Stats screen)
  const [isLaunched, setIsLaunched] = useState(false);
  const [campaignStatus, setCampaignStatus] = useState<'Active' | 'Paused'>('Active');

  // LinkedIn/Email toggle inside stats overview & actions
  const [overviewChannel, setOverviewChannel] = useState<'linkedin' | 'email'>('linkedin');
  const [actionsChannel, setActionsChannel] = useState<'linkedin' | 'email'>('linkedin');

  // Form URL / CSV states
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [isCsvUploaded, setIsCsvUploaded] = useState(false);
  const [isLinkedinUrlValidated, setIsLinkedinUrlValidated] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);


  useEffect(() => {
    setIsLinkedinUrlValidated(false);
  }, [linkedinUrl]);

  useEffect(() => {
    localStorage.setItem('currentCampaignName', campaignName);
    window.dispatchEvent(new Event('campaignNameChanged'));
  }, [campaignName]);

  const [fieldMappings, setFieldMappings] = useState<Array<{ name: string; icon: string; count: number; mappedValue: string }>>([
    { name: 'Full name', icon: '/user-circle.png', count: 35, mappedValue: 'Full name' },
    { name: 'First name', icon: '/user-circle.png', count: 3, mappedValue: 'First name' },
    { name: 'Last name', icon: '/user-circle.png', count: 12, mappedValue: 'Last name' },
    { name: 'Company Name', icon: '/company-name.png', count: 36, mappedValue: 'Company Name' },
    { name: 'Position', icon: '/distribute-vertical-top.png', count: 25, mappedValue: 'Position' },
    { name: 'Headline', icon: '/note.png', count: 25, mappedValue: 'Headline' }
  ]);

  useEffect(() => {
    const fetchFieldMappings = async () => {
      try {
        const { data, error } = await supabase
          .from('field_mappings')
          .select('*');
        if (error) throw error;
        if (data && data.length > 0) {
          setFieldMappings(prev =>
            prev.map(item => {
              const matchedRow = data.find(row => row.source_field === item.name);
              return matchedRow ? { ...item, mappedValue: matchedRow.destination_field || 'unmapped' } : item;
            })
          );
        }
      } catch (err) {
        console.error('Error fetching mappings:', err);
      }
    };
    fetchFieldMappings();
  }, []);

  const handleMappingUpdate = async (fieldName: string, newMappedValue: string) => {
    setFieldMappings(prev =>
      prev.map(item => item.name === fieldName ? { ...item, mappedValue: newMappedValue } : item)
    );

    try {
      const { error } = await supabase
        .from('field_mappings')
        .upsert({
          source_field: fieldName,
          destination_field: newMappedValue,
          status: newMappedValue === 'unmapped' ? 'unmapped' : 'mapped',
          updated_at: new Date().toISOString()
        }, { onConflict: 'source_field' });

      if (error) throw error;
      showToast(`Mapped "${fieldName}" to "${newMappedValue}"!`);
    } catch (err) {
      console.error('Error upserting mapping:', err);
      showToast('Error saving mapping to Supabase.');
    }
  };

  const steps = [
    { id: 1, label: 'Define Target Audience', icon: <img src="/check-list.png" /> },
    { id: 2, label: 'Sender Profiles', icon: <img src="/user-search.png" /> },
    { id: 3, label: 'Settings', icon: <img src="/settings.png" /> },
    { id: 4, label: 'Stats', icon: <img src="/dashboard-browsing.png" /> },
  ];

  // Load parameter values if editing or viewing analytics or draft state
  useEffect(() => {
    if (stepParam) {
      setActiveStep(parseInt(stepParam));
    }

    const loadDraftOrDb = async () => {
      if (campaignIdParam) {
        // Auto-load details from Supabase
        try {
          const { data, error } = await supabase
            .from('campaigns')
            .select('*')
            .eq('id', campaignIdParam)
            .single();

          if (error) throw error;
          if (data) {
            setCampaignName(data.name);
            setCampaignStatus(data.status === 'Paused' ? 'Paused' : 'Active');
            if (data.timezone) setTimezoneVal(data.timezone);
            if (data.active_days) setActiveDays(data.active_days);
            if (data.time_range) setTimeRange(data.time_range);
            if (data.ai_assist_replies !== undefined) setAiAssistReplies(data.ai_assist_replies);
            if (data.ai_assist_followups !== undefined) setAiAssistFollowups(data.ai_assist_followups);
            if (data.trigger_zapier !== undefined) setTriggerZapier(data.trigger_zapier);
            if (data.trigger_events) setTriggerEvents(data.trigger_events);
            if (data.import_method) setSelectedImportMethod(data.import_method);
            if (data.linkedin_url) setLinkedinUrl(data.linkedin_url);
            if (data.lookalike_list) setSelectedLookalikeList(data.lookalike_list);
            if (data.senders) setSelectedSenders(data.senders);
            // Only set launched if user explicitly clicked Launch Campaign
            if (localStorage.getItem(`launched_${campaignIdParam}`) === 'true') {
              setIsLaunched(true);
            }
          }
        } catch (err) {
          console.error('Error fetching campaign details from Supabase:', err);
        }
      } else {
        // Load draft from localStorage
        const draftStr = localStorage.getItem('draft_workflow_state');
        if (draftStr) {
          try {
            const draft = JSON.parse(draftStr);
            if (draft.activeStep !== undefined && !stepParam) setActiveStep(draft.activeStep);
            if (draft.selectedImportMethod !== undefined) setSelectedImportMethod(draft.selectedImportMethod);
            if (draft.linkedinUrl !== undefined) setLinkedinUrl(draft.linkedinUrl);
            if (draft.isLinkedinUrlValidated !== undefined) setIsLinkedinUrlValidated(draft.isLinkedinUrlValidated);
            if (draft.isCsvUploaded !== undefined) setIsCsvUploaded(draft.isCsvUploaded);
            if (draft.selectedLookalikeList !== undefined) setSelectedLookalikeList(draft.selectedLookalikeList);
            if (draft.senderProfilesTab !== undefined) setSenderProfilesTab(draft.senderProfilesTab);
            if (draft.selectedSenders !== undefined) setSelectedSenders(draft.selectedSenders);
            if (draft.campaignName !== undefined) setCampaignName(draft.campaignName);
            if (draft.sendingWindow !== undefined) setSendingWindow(draft.sendingWindow);
            if (draft.activeDays !== undefined) setActiveDays(draft.activeDays);
            if (draft.timeRange !== undefined) setTimeRange(draft.timeRange);
            if (draft.timezoneVal !== undefined) setTimezoneVal(draft.timezoneVal);
            if (draft.aiAssistReplies !== undefined) setAiAssistReplies(draft.aiAssistReplies);
            if (draft.aiAssistFollowups !== undefined) setAiAssistFollowups(draft.aiAssistFollowups);
            if (draft.triggerZapier !== undefined) setTriggerZapier(draft.triggerZapier);
            if (draft.triggerEvents !== undefined) setTriggerEvents(draft.triggerEvents);
          } catch (e) {
            console.error('Error parsing draft state from localStorage:', e);
          }
        }
      }
    };

    loadDraftOrDb();
  }, [campaignIdParam, stepParam]);

  // Local storage state saving hook
  useEffect(() => {
    // Only save draft if NOT launched
    if (activeStep < 4) {
      const stateToSave = {
        activeStep,
        selectedImportMethod,
        linkedinUrl,
        isLinkedinUrlValidated,
        isCsvUploaded,
        selectedLookalikeList,
        senderProfilesTab,
        selectedSenders,
        campaignName,
        sendingWindow,
        activeDays,
        timeRange,
        timezoneVal,
        aiAssistReplies,
        aiAssistFollowups,
        triggerZapier,
        triggerEvents,
      };
      localStorage.setItem('draft_workflow_state', JSON.stringify(stateToSave));
    }
  }, [
    activeStep,
    selectedImportMethod,
    linkedinUrl,
    isLinkedinUrlValidated,
    isCsvUploaded,
    selectedLookalikeList,
    senderProfilesTab,
    selectedSenders,
    campaignName,
    sendingWindow,
    activeDays,
    timeRange,
    timezoneVal,
    aiAssistReplies,
    aiAssistFollowups,
    triggerZapier,
    triggerEvents
  ]);

  const handleValidateUrl = () => {
    if (!linkedinUrl.trim()) {
      showToast('Please enter a LinkedIn search URL.', 'error');
      return;
    }
    setIsValidating(true);
    setTimeout(() => {
      setIsValidating(false);
      setIsLinkedinUrlValidated(true);
      showToast('LinkedIn URL validated successfully!', 'success');
    }, 1200);
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    if (fileExt !== 'csv' && fileExt !== 'pdf') {
      showToast('Only CSV and PDF files are allowed. Upload failed.', 'error');
      setIsCsvUploaded(false);
      setUploadedFile(null);
      return;
    }
    setIsCsvUploaded(false);
    setUploadedFile(null);
    setIsValidating(true);

    try {
      const storedFileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${storedFileExt}`;
      const filePath = `uploads/${fileName}`;

      // 1. Upload to Supabase Storage
      const { data: storageData, error: storageError } = await supabase.storage
        .from('campaigns')
        .upload(filePath, file);

      if (storageError) {
        console.warn('Storage upload error (campaigns bucket might not exist):', storageError);
      } else {
        console.log('File uploaded to storage:', storageData);
      }

      // 2. Insert metadata record in DB
      const sizeLabel = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
      const { error: dbError } = await supabase
        .from('uploaded_files')
        .insert([
          {
            name: file.name,
            size_label: sizeLabel,
            row_count: 100,
            status: 'done'
          }
        ]);

      if (dbError) {
        console.error('Database record error:', dbError);
      } else {
        console.log('File metadata stored in DB');
      }

      setUploadedFile(file);
      setIsCsvUploaded(true);
      showToast(`File "${file.name}" uploaded successfully!`);
    } catch (err) {
      console.error('Upload failed:', err);
      showToast('Upload failed. Please try again.');
    } finally {
      setIsValidating(false);
    }
  };

  const handleDownloadSample = () => {
    const csvContent = 'First Name,Last Name,Email,Phone,Company,Job Title\n' +
      'Aman,Sharma,aman.sharma@example.com,9876543210,Intricare,Product Manager\n' +
      'Suresh,Kumar,suresh.kumar@example.com,9123456789,Google,Tech Lead\n';
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'sample_audience.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Sample CSV file downloaded successfully!');
  };

  const handleDownloadUploadedFile = () => {
    if (!uploadedFile) return;
    const url = URL.createObjectURL(uploadedFile);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', uploadedFile.name);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Uploaded file downloaded successfully!');
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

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

  // Launch Campaign (Inserts or updates campaign in Supabase!)
  const handleLaunchCampaign = async () => {
    try {
      const payload = {
        name: campaignName,
        type: 'Email' as const,
        status: campaignStatus,
        audience_count: selectedImportMethod === 'linkedin' ? 840 : 1250,
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        timezone: timezoneVal,
        active_days: activeDays,
        time_range: timeRange,
        ai_assist_replies: aiAssistReplies,
        ai_assist_followups: aiAssistFollowups,
        trigger_zapier: triggerZapier,
        trigger_events: triggerEvents,
        crm_status: 'Synced',
        invites_sent: 265,
        reply_rate: 125,
        email_sent: 400,
        daily_limit: '40 invites/day',
      };

      if (campaignIdParam) {
        // Update existing campaign
        const { error } = await supabase
          .from('campaigns')
          .update(payload)
          .eq('id', campaignIdParam);
        if (error) throw error;
        showToast('Campaign launched successfully!', 'success');
        localStorage.setItem(`launched_${campaignIdParam}`, 'true');
      } else {
        // Insert new campaign
        const { data, error } = await supabase
          .from('campaigns')
          .insert([payload])
          .select()
          .single();
        if (error) throw error;
        showToast('Campaign launched successfully!', 'success');
        if (data) {
          localStorage.setItem(`launched_${data.id}`, 'true');
        }
      }
      setIsLaunched(true);
    } catch (err) {
      console.error('Error launching campaign:', err);
      showToast('Error launching campaign. Make sure columns exist in Supabase.', 'error');
    }
  };

  const handleNext = async () => {
    // Prepare standard campaign payload to save state in database
    const payload = {
      name: campaignName,
      type: 'Email' as const,
      status: campaignStatus,
      audience_count: selectedImportMethod === 'linkedin' ? 840 : 1250,
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      timezone: timezoneVal,
      active_days: activeDays,
      time_range: timeRange,
      ai_assist_replies: aiAssistReplies,
      ai_assist_followups: aiAssistFollowups,
      trigger_zapier: triggerZapier,
      trigger_events: triggerEvents,
      crm_status: 'Synced',
      invites_sent: 265,
      reply_rate: 125,
      email_sent: 400,
      daily_limit: '40 invites/day',
    };

    let targetCampaignId = campaignIdParam;

    try {
      if (targetCampaignId) {
        // Update existing campaign row
        const { error } = await supabase
          .from('campaigns')
          .update(payload)
          .eq('id', targetCampaignId);
        if (error) throw error;
      } else {
        // Insert new draft campaign row
        const { data, error } = await supabase
          .from('campaigns')
          .insert([payload])
          .select()
          .single();
        if (error) throw error;
        if (data) {
          targetCampaignId = data.id;
        }
      }

      if (activeStep === 3) {
        localStorage.removeItem('draft_workflow_state');
      }
    } catch (err) {
      console.warn('Supabase save error during step transition:', err);
    }

    if (activeStep < 4) {
      const nextStep = activeStep + 1;
      setActiveStep(nextStep);
      if (targetCampaignId) {
        navigate(`/advanced-workflow?campaignId=${targetCampaignId}&step=${nextStep}`);
      } else {
        navigate(`/advanced-workflow?step=${nextStep}`);
      }
    } else {
      localStorage.removeItem('draft_workflow_state');
      navigate('/campaign');
    }
  };

  const fetchAudiences = async () => {
    try {
      const { data, error } = await supabase
        .from('audiences')
        .select('*');
      if (error) throw error;
      if (data) {
        setAudiences(data);
        if (data.length > 0) {
          setLookalikeListState('list');
        } else {
          setLookalikeListState('empty');
        }
      }
    } catch (err) {
      console.error('Error fetching audiences:', err);
    }
  };

  const handleImportMethodSelect = (method: string) => {
    setSelectedImportMethod(method);
    if (method === 'leads') {
      setShowLookalikeModal(true);
      fetchAudiences();
    }
  };

  const handleInlineCreateLeadList = async () => {
    if (!newListName || !newListName.trim()) {
      showToast('Please enter a list name.');
      return;
    }
    const parsedSize = parseInt(newListSize) || 0;

    try {
      const { error } = await supabase
        .from('audiences')
        .insert([
          { name: newListName.trim(), size: parsedSize, match_score: 95, is_selected: false }
        ]);

      if (error) throw error;
      showToast(`Created Lookalike list "${newListName}"!`);
      setNewListName('');
      setNewListSize('1000');
      setShowCreateListModal(false);
      fetchAudiences();
    } catch (err) {
      console.error('Error creating audience:', err);
      showToast('Error creating lookalike list.');
    }
  };

  const handleSelectLookalikeList = async () => {
    if (!selectedLookalikeList) return;
    try {
      const targetAudience = audiences.find(a => a.id === selectedLookalikeList);
      const name = targetAudience ? targetAudience.name : 'Lookalike';

      const { error } = await supabase
        .from('audiences')
        .update({ is_selected: true })
        .eq('id', selectedLookalikeList);

      if (error) throw error;
      showToast(`Selected "${name}" list successfully!`);
      setShowLookalikeModal(false);
    } catch (err) {
      console.error('Error selecting lookalike:', err);
      showToast('Error selecting lookalike list.');
    }
  };

  const handleDeleteAudience = async (id: string) => {
    try {
      const { error } = await supabase
        .from('audiences')
        .delete()
        .eq('id', id);

      if (error) throw error;
      showToast('Audience list deleted successfully!');
      fetchAudiences();
    } catch (err) {
      console.error('Error deleting audience:', err);
      showToast('Error deleting lead list.');
    }
  };

  const handleToggleSender = (id: string) => {
    if (selectedSenders.includes(id)) {
      setSelectedSenders(selectedSenders.filter(s => s !== id));
    } else {
      setSelectedSenders([...selectedSenders, id]);
    }
  };

  const handleToggleSelectAllSenders = () => {
    if (senderProfilesTab === 'linkedin') {
      const allIds = selectedImportMethod === 'csv' && uploadedFile ? ['csv-profile'] : ['edgar'];
      const isAllSelected = allIds.every(id => selectedSenders.includes(id));
      if (isAllSelected) {
        setSelectedSenders(selectedSenders.filter(id => !allIds.includes(id)));
      } else {
        // Merge without duplicates
        const unique = Array.from(new Set([...selectedSenders, ...allIds]));
        setSelectedSenders(unique);
      }
    } else {
      const allIds = ['email-aman', 'email-edgar'];
      const isAllSelected = allIds.every(id => selectedSenders.includes(id));
      if (isAllSelected) {
        setSelectedSenders(selectedSenders.filter(id => !allIds.includes(id)));
      } else {
        const unique = Array.from(new Set([...selectedSenders, ...allIds]));
        setSelectedSenders(unique);
      }
    }
  };

  const handleToggleCampaignStatus = async () => {
    const nextStatus = campaignStatus === 'Active' ? 'Paused' : 'Active';
    setCampaignStatus(nextStatus);
    if (campaignIdParam) {
      try {
        await supabase
          .from('campaigns')
          .update({ status: nextStatus })
          .eq('id', campaignIdParam);
      } catch (err) {
        console.error(err);
      }
    }
  };


  return (
    <div className="workflow-page-container">
      {/* Stepper Card */}
      <div className="workflow-stepper-card">
        {steps.map((step, idx) => (
          <div key={step.id} className="stepper-item-group">
            <div className={`stepper-item ${activeStep === step.id ? 'active' : activeStep > step.id ? 'completed' : ''}`}>
              <div className="stepper-item-icon">
                {activeStep > step.id ? <img src="/checked.png" alt="Checked" /> : step.icon}
              </div>
              <span className="stepper-item-label">{step.label}</span>
            </div>
            {idx < steps.length - 1 && <MdChevronRight size={16} className="stepper-chevron" />}
          </div>
        ))}
      </div>

      {/* Main Timeline Wizard */}
      <div className="timeline-wizard-layout">

        {/* Step 1: Define Target Audience Content */}
        {activeStep === 1 && (
          <div className="timeline-container">
            <div className="timeline-vertical-line"></div>

            {/* Choose Import Method */}
            <div className="timeline-row">
              <div className={`timeline-badge-circle ${selectedImportMethod ? 'completed' : 'active'}`}>
                {selectedImportMethod && <img src="/checked.png" alt="Checked" />}
              </div>

              <div className="timeline-content-card">
                <div className="accordion-header" onClick={() => setImportMethodExpanded(!importMethodExpanded)}>
                  <div className="accordion-title-group">
                    <span className="accordion-title">
                      {selectedImportMethod === 'csv' ? 'Upload CSV file Selected' :
                        selectedImportMethod === 'linkedin' ? 'LinkedIn Search Selected' :
                          selectedImportMethod === 'leads' ? 'Lookalike Audience Selected' :
                            selectedImportMethod === 'webhook' ? 'Inbound Webhook Selected' :
                              'Choose Import Method'}
                    </span>
                    {selectedImportMethod && <span className="step-badge-indicator">Step 1 of 2</span>}
                  </div>
                  {importMethodExpanded ? <MdKeyboardArrowUp size={20} /> : <MdKeyboardArrowDown size={20} />}
                </div>

                {importMethodExpanded && (
                  <div className="accordion-body">
                    <div className="import-methods-grid">
                      <div className={`import-method-card ${selectedImportMethod === 'linkedin' ? 'selected' : ''}`} onClick={() => handleImportMethodSelect('linkedin')}>
                        {selectedImportMethod === 'linkedin' && <div className="selected-check-bubble"><MdCheck size={10} color="#fff" /></div>}
                        <div className="method-icon-wrapper linkedin"><img src="/linkedin.png" alt="LinkedIn" /></div>
                        <h4 className="method-title">LinkedIn<br />Search</h4>
                        <p className="method-desc">(Basic, Sales Nav, Post, Group or Event URL)</p>
                      </div>

                      <div className={`import-method-card ${selectedImportMethod === 'csv' ? 'selected' : ''}`} onClick={() => handleImportMethodSelect('csv')}>
                        {selectedImportMethod === 'csv' && <div className="selected-check-bubble"><MdCheck size={10} color="#fff" /></div>}
                        <div className="method-icon-wrapper csv"><img src="/calendar.png" alt="CSV" /></div>
                        <h4 className="method-title">Upload<br />CSV File</h4>
                        <p className="method-desc">Upload LinkedIn profiles via CSV. <span className="blue-link" onClick={(e) => { e.stopPropagation(); handleDownloadSample(); }}>Download Sample</span></p>
                      </div>

                      <div className={`import-method-card ${selectedImportMethod === 'leads' ? 'selected' : ''}`} onClick={() => handleImportMethodSelect('leads')}>
                        {selectedImportMethod === 'leads' && <div className="selected-check-bubble"><MdCheck size={10} color="#fff" /></div>}
                        <div className="method-icon-wrapper leads"><img src="/user-list.png" alt="Lookalike" /></div>
                        <h4 className="method-title">Lookalike<br />Audience</h4>
                        <p className="method-desc">Upload your best profiles, let AI find their lookalikes.</p>
                      </div>

                      <div className={`import-method-card ${selectedImportMethod === 'webhook' ? 'selected' : ''}`} onClick={() => handleImportMethodSelect('webhook')}>
                        {selectedImportMethod === 'webhook' && <div className="selected-check-bubble"><MdCheck size={10} color="#fff" /></div>}
                        <div className="method-icon-wrapper webhook"><MdOutlineLink size={16} /></div>
                        <h4 className="method-title">Inbound<br />Webhook</h4>
                        <p className="method-desc">Sync leads from zapier, n8n make in real time</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Paste LinkedIn URL */}
            {selectedImportMethod === 'linkedin' && (
              <div className="timeline-row">
                <div className={`timeline-badge-circle ${isLinkedinUrlValidated ? 'completed' : 'active'}`}>
                  {isLinkedinUrlValidated && <img src="/checked.png" alt="Checked" />}
                </div>
                <div className="timeline-content-card">
                  <div className="accordion-header" onClick={() => setLinkedinUrlExpanded(!linkedinUrlExpanded)}>
                    <span className="accordion-title">Paste LinkedIn Search URL</span>
                    {linkedinUrlExpanded ? <MdKeyboardArrowUp size={16} /> : <MdKeyboardArrowDown size={16} />}
                  </div>

                  {linkedinUrlExpanded && (
                    <div className="accordion-body">
                      <div className="validation-inner-container">
                        <div className="validation-input-group">
                          <span className="linkedin-search-info-text">
                            <img src="/linkedin.png" alt="LinkedIn" />
                            Find your target audience with <span className="blue-link">LinkedIn Search</span> or <span className="blue-link">Sales Navigator</span> or <span className="blue-link">Post URL</span> or <span className="blue-link">Group URL</span>
                          </span>
                          <span className="search-guide-link">
                            <img src="/information-circle.png" />                            Search Guide
                          </span>
                        </div>
                        <div className="validation-bar">
                          <input
                            type="text"
                            className="form-input val-input"
                            placeholder="https://www.linkedin.com/search/results/people/?keywords="
                            value={linkedinUrl}
                            onChange={(e) => setLinkedinUrl(e.target.value)}
                          />
                          <button className="btn btn-primary val-btn" onClick={handleValidateUrl} disabled={isValidating}>
                            {isValidating ? 'Validating...' : 'Validate'}
                          </button>
                        </div>
                        <label className="radio-label-container">
                          <input type="radio" checked readOnly className="radio-blue-dot" />
                          <span className="radio-label-text">Paste the search URL directly from Linkedin</span>
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Upload CSV Dropzone */}
            {selectedImportMethod === 'csv' && (
              <div className="timeline-row">
                <div className={`timeline-badge-circle ${isCsvUploaded ? 'completed' : 'active'}`}>
                  {isCsvUploaded && <img src="/checked.png" alt="Checked" />}
                </div>
                <div className="timeline-content-card">
                  <div className="accordion-header" onClick={() => setCsvUploadExpanded(!csvUploadExpanded)}>
                    <div className="accordion-title-group">
                      <span className="accordion-title">Upload CSV File</span>
                      <span className="step-badge-indicator">Step 1 of 2</span>
                    </div>
                    {csvUploadExpanded ? <MdKeyboardArrowUp size={16} /> : <MdKeyboardArrowDown size={16} />}
                  </div>

                  {csvUploadExpanded && (
                    <>
                      <div className="accordion-body">
                        <div className="csv-dropzone-box" onDragOver={e => e.preventDefault()} onDrop={handleFileDrop} onClick={handleFileBrowseClick}>
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept=".csv,.pdf"
                            style={{ display: 'none' }}
                          />
                          {isValidating ? (
                            <span className="dropzone-main-text" style={{ fontSize: 13 }}>Uploading file to Supabase...</span>
                          ) : uploadedFile ? (
                            <div className="uploaded-file-preview-card" onClick={(e) => e.stopPropagation()}>
                              <div className="file-info-group" style={{ cursor: 'pointer' }} onClick={handleDownloadUploadedFile}>
                                <div className="dropzone-icon-wrapper" style={{ margin: 0 }}>
                                  <img src='/calendar.png' alt="File" />
                                </div>
                                <div className="file-meta-texts">
                                  <span className="file-preview-name" style={{ textDecoration: 'underline' }}>{uploadedFile.name}</span>
                                  <span className="file-preview-size">{(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                                </div>
                              </div>
                              <button
                                className="btn btn-primary change-file-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  fileInputRef.current?.click();
                                }}
                              >
                                Change File
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="dropzone-icon-wrapper">
                                <img src='/upload-icon.png' alt="Upload" />
                              </div>
                              <span className="dropzone-main-text">Drag a File or <span className="blue-link">click a browse</span></span>
                              <span className="dropzone-sub-text">File with up to 100 rows works best</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="csv-download-sample-row" onClick={handleDownloadSample}>
                        <MdCloudDownload className="download-sample-icon" size={16} />
                        <span className="download-sample-text">Download a sample file</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Map Properties */}
            {selectedImportMethod === 'csv' && isCsvUploaded && (
              <div className="timeline-row">
                <div className="timeline-badge-circle active" />
                <div className="timeline-content-card">
                  <div className="accordion-body map-properties-layout-container" style={{ padding: '24px' }}>
                    <div className="map-properties-card-header">
                      <div className="map-properties-card-title-group">
                        <h3 className="properties-title">Map Properties</h3>
                        <span className="success-banner-msg">
                          <img src="/tick-01.png" alt="Checked" style={{ marginRight: 6 }} />
                          Make sure file includes contact name and phone number
                        </span>
                      </div>
                      <button className="properties-delete-btn" onClick={() => { setIsCsvUploaded(false); setUploadedFile(null); }}>
                        <MdDeleteOutline size={18} />
                      </button>
                    </div>

                    <div className="map-properties-three-columns">
                      <div className="properties-fields-mapping-area">
                        <div className="properties-table-headers">
                          <span>Contact Field</span>
                          <span>CSV Column</span>
                        </div>
                        <div className="properties-mapping-rows-list">
                          {fieldMappings.map((item) => {
                            return (
                              <div className="property-mapping-row" key={item.name}>
                                <div className="contact-field-box">
                                  <img src="/contact-profile.png" alt="Contact" />
                                  <span>{item.name}</span>
                                </div>
                                <div className="csv-column-box">
                                  <img src={item.icon} alt="Column" />
                                  <select
                                    className="csv-column-select"
                                    value={item.mappedValue}
                                    onChange={(e) => handleMappingUpdate(item.name, e.target.value)}
                                  >
                                    <option value={item.name}>{item.name}</option>
                                    <option value="Location">Location</option>
                                    <option value="Industry">Industry</option>
                                    <option value="Notes">Notes</option>
                                    <option value="unmapped">-- Unmapped --</option>
                                  </select>
                                  <span className="csv-count-badge">
                                    ({
                                      {
                                        'Full name': 35,
                                        'First name': 3,
                                        'Last name': 12,
                                        'Company Name': 36,
                                        'Position': 25,
                                        'Headline': 25,
                                        'Location': 9,
                                        'Industry': 3,
                                        'Notes': 9,
                                        'unmapped': 0
                                      }[item.mappedValue] !== undefined
                                        ? {
                                          'Full name': 35,
                                          'First name': 3,
                                          'Last name': 12,
                                          'Company Name': 36,
                                          'Position': 25,
                                          'Headline': 25,
                                          'Location': 9,
                                          'Industry': 3,
                                          'Notes': 9,
                                          'unmapped': 0
                                        }[item.mappedValue]
                                        : 0
                                    })
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="properties-unmapped-sidebar">
                        <h4 className="sidebar-unmapped-title">Unmapped Works</h4>
                        <div className="sidebar-search-box">
                          <MdSearch size={18} className="search-box-icon" />
                          <input type="text" placeholder="Search" className="sidebar-search-input" />
                        </div>
                        <div className="unmapped-items-list">
                          <div className="unmapped-item-row">
                            <div className="unmapped-name-with-icon">
                              <img src="/left-to-right-list-bullet.png" alt="List" />
                              <span className="unmapped-name">Location (9)</span>
                            </div>
                            <span className="unmapped-match-badge">(3)</span>
                          </div>
                          <div className="unmapped-item-row">
                            <div className="unmapped-name-with-icon">
                              <img src="/left-to-right-list-bullet.png" alt="List" />
                              <span className="unmapped-name">Industry (3)</span>
                            </div>
                            <span className="unmapped-match-badge">(3)</span>
                          </div>
                          <div className="unmapped-item-row">
                            <div className="unmapped-name-with-icon">
                              <img src="/left-to-right-list-bullet.png" alt="List" />
                              <span className="unmapped-name">Notes (9)</span>
                            </div>
                            <span className="unmapped-match-badge">(9)</span>
                          </div>
                        </div>
                        <button className="clear-all-matched-btn">Clear All Matched</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div className="step-actions-row" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
              <button
                className="btn btn-primary"
                onClick={handleNext}
                disabled={!selectedImportMethod}
                style={{ padding: '10px 28px', fontSize: 14, borderRadius: 6 }}
              >
                Next
              </button>
            </div>
          </div>
        )}
        {/* Step 2: Sender Profiles */}
        {activeStep === 2 && (
          <div className="sender-profiles-step-layout">
            <div className="sender-tabs-bar">
              <button className={`sender-tab-item ${senderProfilesTab === 'linkedin' ? 'active' : ''}`} onClick={() => setSenderProfilesTab('linkedin')}>LinkedIn Profile</button>
              <button className={`sender-tab-item ${senderProfilesTab === 'email' ? 'active' : ''}`} onClick={() => setSenderProfilesTab('email')}>Email Accounts</button>
            </div>

            <div className="sender-profile-content-card">
              {/* Card Header with LinkedIn or Email icon, title, subtitle, Add Account */}
              <div className="sender-card-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', paddingBottom: 12, borderBottom: '1px solid var(--border-light)', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <img
                    src={senderProfilesTab === 'linkedin' ? "/linkediin-blue.png" : "/home-icon.png"}
                    alt={senderProfilesTab === 'linkedin' ? "LinkedIn" : "Email"}
                    style={{ width: 20, height: 20, marginTop: 2 }}
                  />
                  <div>
                    <h4 style={{ fontFamily: 'Montserrat', fontWeight: 600, fontSize: 16, color: '#5E5873', margin: 0 }}>
                      {senderProfilesTab === 'linkedin' ? 'LinkedIn Profile' : 'Email Accounts'}
                    </h4>
                    <p style={{ fontFamily: 'Montserrat', fontSize: 12, color: '#444050', margin: '2px 0 0 0' }}>
                      {senderProfilesTab === 'linkedin' ? 'Pick which LinkedIn profiles you want to use for this campaign.' : 'Pick which email accounts you want to use for this campaign.'}
                    </p>
                  </div>
                </div>
                <button
                  className="btn btn-primary add-account-btn"
                  onClick={() => {
                    showToast(senderProfilesTab === 'linkedin' ? 'LinkedIn Account linking coming soon!' : 'Email Account linking coming soon!');
                    setTimeout(() => navigate('/campaign'), 1200);
                  }}
                >
                  + Add Account
                </button>
              </div>

              {/* Filters row */}
              <div className="sender-table-filters">
                <div className="show-limit-select">
                  <span>Show</span>
                  <select className="form-select limit-select">
                    <option value="10">10</option>
                  </select>
                </div>
                <div className="sidebar-search-box table-search-box">
                  <img src="/search-icon.png" alt="Search" />
                  <input type="text" placeholder="Search" className="sidebar-search-input" />
                </div>
              </div>

              {/* Table */}
              <div className="table-wrapper border-none">
                <table className="data-table">
                  <thead>
                    {senderProfilesTab === 'linkedin' ? (
                      <tr>
                        <th style={{ width: 40 }}><input type="checkbox" checked={selectedSenders.length > 0} onChange={handleToggleSelectAllSenders} /></th>
                        <th style={{ textTransform: 'uppercase', fontSize: 11, fontWeight: 600, letterSpacing: '0.5px', color: '#6E6B7B' }}>Name</th>
                        <th style={{ textTransform: 'uppercase', fontSize: 11, fontWeight: 600, letterSpacing: '0.5px', color: '#6E6B7B' }}>Health</th>
                        <th style={{ textTransform: 'uppercase', fontSize: 11, fontWeight: 600, letterSpacing: '0.5px', color: '#6E6B7B' }}>Daily Limits</th>
                        <th style={{ textTransform: 'uppercase', fontSize: 11, fontWeight: 600, letterSpacing: '0.5px', color: '#6E6B7B' }}>Account Type</th>
                        <th style={{ textTransform: 'uppercase', fontSize: 11, fontWeight: 600, letterSpacing: '0.5px', color: '#6E6B7B' }}>Status</th>
                      </tr>
                    ) : (
                      <tr>
                        <th style={{ width: 40 }}><input type="checkbox" checked={selectedSenders.length > 0} onChange={handleToggleSelectAllSenders} /></th>
                        <th style={{ textTransform: 'uppercase', fontSize: 11, fontWeight: 600, letterSpacing: '0.5px', color: '#6E6B7B' }}>Name</th>
                        <th style={{ textTransform: 'uppercase', fontSize: 11, fontWeight: 600, letterSpacing: '0.5px', color: '#6E6B7B' }}>Daily Limits</th>
                        <th style={{ textTransform: 'uppercase', fontSize: 11, fontWeight: 600, letterSpacing: '0.5px', color: '#6E6B7B' }}>Account Type</th>
                        <th style={{ textTransform: 'uppercase', fontSize: 11, fontWeight: 600, letterSpacing: '0.5px', color: '#6E6B7B' }}>Status</th>
                      </tr>
                    )}
                  </thead>
                  <tbody>
                    {senderProfilesTab === 'linkedin' ? (
                      selectedImportMethod === 'csv' && uploadedFile ? (
                        <tr>
                          <td><input type="checkbox" checked={selectedSenders.includes('csv-profile')} onChange={() => handleToggleSender('csv-profile')} /></td>
                          <td>
                            <div className="sender-name-column">
                              <div style={{
                                width: 34, height: 34, borderRadius: '50%', background: '#7367F0', color: '#FFF',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontFamily: 'Montserrat', fontWeight: 600, fontSize: 12, flexShrink: 0
                              }}>AS</div>
                              <div className="sender-name-meta">
                                <span className="sender-name-txt">Aman Sharma</span>
                                <span className="sender-connections-txt" style={{ fontSize: 11, color: '#B9B9C3' }}>12 industries worked in</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="health-ring-wrapper">
                              <svg className="progress-ring" width="42" height="42">
                                <circle className="progress-ring__circle-bg" stroke="#E9ECEF" strokeWidth="3" fill="transparent" r="17" cx="21" cy="21" />
                                <circle className="progress-ring__circle" stroke="#FF9F43" strokeWidth="3" fill="transparent" r="17" cx="21" cy="21" strokeDasharray="106.8" strokeDashoffset="5.3" />
                              </svg>
                              <span className="health-txt" style={{ fontSize: 14, fontWeight: 700, color: '#444050' }}>95</span>
                            </div>
                          </td>
                          <td><div className="daily-limits-pill">Invites: 40 / day</div></td>
                          <td>
                            <div className="account-type-cell">
                              <img src="/linkedin-yellow.png" alt="in" />
                              <span className="type-lbl">Standard</span>
                            </div>
                          </td>
                          <td><span className="ui-badge ui-badge--success">Connected</span></td>
                        </tr>
                      ) : (
                        <tr>
                          <td><input type="checkbox" checked={selectedSenders.includes('edgar')} onChange={() => handleToggleSender('edgar')} /></td>
                          <td>
                            <div className="sender-name-column">
                              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80" alt="Edgar" className="sender-avatar" />
                              <div className="sender-name-meta">
                                <span className="sender-name-txt">Edgar Jones</span>
                                <span className="sender-connections-txt">1,250 connections</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="health-ring-wrapper">
                              <svg className="progress-ring" width="42" height="42">
                                <circle className="progress-ring__circle-bg" stroke="#E5E7EB" strokeWidth="3" fill="transparent" r="17" cx="21" cy="21" />
                                <circle className="progress-ring__circle" stroke="#F0A42E" strokeWidth="3" fill="transparent" r="17" cx="21" cy="21" strokeDasharray="106.8" strokeDashoffset="29.9" />
                              </svg>
                              <span className="health-txt" style={{ fontSize: 14, fontWeight: 700, color: '#444050' }}>72</span>
                            </div>
                          </td>
                          <td><div className="daily-limits-pill">Invites: 40 / day</div></td>
                          <td>
                            <div className="account-type-cell">
                              <img src="/linkedin.png" alt="in" style={{ width: 16, height: 16 }} />
                              <span className="type-lbl">Premium</span>
                            </div>
                          </td>
                          <td><span className="ui-badge ui-badge--success">Connected</span></td>
                        </tr>
                      )
                    ) : (
                      <>
                        <tr>
                          <td><input type="checkbox" checked={selectedSenders.includes('email-aman')} onChange={() => handleToggleSender('email-aman')} /></td>
                          <td>
                            <div className="sender-name-column">
                              <div style={{
                                width: 34, height: 34, borderRadius: '50%', background: '#3666EE', color: '#FFF',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontFamily: 'Montserrat', fontWeight: 600, fontSize: 12, flexShrink: 0
                              }}>AS</div>
                              <div className="sender-name-meta">
                                <span className="sender-name-txt">Aman Sharma</span>
                                <span className="sender-connections-txt" style={{ fontSize: 11, color: '#B9B9C3' }}>aman.sharma@example.com</span>
                              </div>
                            </div>
                          </td>
                          <td><div className="daily-limits-pill">Emails: 50 / day</div></td>
                          <td>
                            <div className="account-type-cell">
                              <img src="/home-icon.png" alt="Google" style={{ width: 16, height: 16 }} />
                              <span className="type-lbl">Google Workspace</span>
                            </div>
                          </td>
                          <td><span className="ui-badge ui-badge--success">Connected</span></td>
                        </tr>
                        <tr>
                          <td><input type="checkbox" checked={selectedSenders.includes('email-edgar')} onChange={() => handleToggleSender('email-edgar')} /></td>
                          <td>
                            <div className="sender-name-column">
                              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80" alt="Edgar" className="sender-avatar" />
                              <div className="sender-name-meta">
                                <span className="sender-name-txt">Edgar Jones</span>
                                <span className="sender-connections-txt" style={{ fontSize: 11, color: '#B9B9C3' }}>edgar.jones@example.com</span>
                              </div>
                            </div>
                          </td>
                          <td><div className="daily-limits-pill">Emails: 100 / day</div></td>
                          <td>
                            <div className="account-type-cell">
                              <img src="/home-icon.png" alt="Outlook" style={{ width: 16, height: 16 }} />
                              <span className="type-lbl">Microsoft Outlook</span>
                            </div>
                          </td>
                          <td><span className="ui-badge ui-badge--success">Connected</span></td>
                        </tr>
                      </>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Step 2 Footer Navigation */}
            <div className="step-footer-nav" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 20, marginTop: 400 }}>
              <span style={{ cursor: 'pointer', fontFamily: 'Montserrat', fontSize: 14, fontWeight: 500, color: '#3666EE', display: 'flex', alignItems: 'center', gap: 6 }} onClick={() => setActiveStep(1)}>
                <img src="/prev-icon.png" alt="Back" style={{ width: 16, height: 16 }} />
                Previous
              </span>
              <button className="btn btn-primary" style={{ padding: '10px 32px', fontSize: 14, borderRadius: 6, backgroundColor: '#3666EE', borderColor: '#3666EE', color: '#FFFFFF' }} onClick={handleNext}>Submit</button>
            </div>
          </div>
        )}

        {/* Step 3: Settings (Figma Image 1: Setting Screen) */}
        {activeStep === 3 && (
          <div className="advanced-settings-step-wrapper">
            <div className="settings-section-card">

              {/* Campaign name input */}
              <div className="form-group" style={{ marginBottom: 16 }}>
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
                      <h4 className="card-section-title" style={{ display: 'flex', alignItems: 'center' }}>
                        <img src="/assist-ai.png" alt="AI Assist" style={{ flexShrink: 0 }} />
                        AI Assist <span className="optional-tag" style={{ marginLeft: 6, fontSize: 11, color: '#B9B9C3', fontWeight: 'normal' }}>Optional</span>
                      </h4>
                      <p className="card-section-subtitle">Define when the campaign runs</p>
                    </div>
                    <button className="btn btn-primary train-ai-btn" onClick={() => showToast('AI Training Sequence Opened', 'info')}>
                      Train AI
                    </button>
                  </div>

                  <div className="ai-toggles-list">
                    <div className="ai-toggle-row">
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                        <img src="/message-01.png" alt="Message" style={{ flexShrink: 0, marginTop: 4 }} />
                        <div className="toggle-label-meta">
                          <span className="toggle-main-title">Auto message after reply detected</span>
                          <span className="toggle-sub-title">AI auto-replies to leads who message you back</span>
                        </div>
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
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                        <img src="/link-forward.png" alt="Forward" style={{ flexShrink: 0, marginTop: 4 }} />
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
                <div className="zapier-card-checkbox-header" style={{ display: 'flex', alignItems: 'center' }}>
                  <label className="checkbox-trigger-lbl">
                    <input
                      type="checkbox"
                      checked={triggerZapier}
                      onChange={(e) => setTriggerZapier(e.target.checked)}
                    />
                    <span className="checkbox-trigger-txt">Select events to trigger zapier</span>
                  </label>
                  <img src="/information-circle-gray.png" alt="Info" style={{ marginLeft: 6 }} />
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

                <div className="zapier-works-with-footer" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className="works-with-lbl" style={{ margin: 0, fontWeight: 500, color: '#6E6B7B', fontSize: 13 }}>Works With</span>
                  <div className="works-logos-list" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    background: '#FFFFFF',
                    border: '1px solid #E5E7EB',
                    borderRadius: '5px',
                    padding: '6px 14px',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.02)'
                  }}>
                    <img src="/zapier.png" alt="Zapier" style={{ height: 18, objectFit: 'contain', display: 'block' }} />
                    <div style={{ width: 1, height: 16, background: '#E5E7EB' }}></div>
                    <img src="/n8n.png" alt="n8n" style={{ height: 18, objectFit: 'contain', display: 'block' }} />
                    <div style={{ width: 1, height: 16, background: '#E5E7EB' }}></div>
                    <img src="/webhooks.png" alt="Webhooks" style={{ height: 18, objectFit: 'contain', display: 'block' }} />
                  </div>
                </div>
              </div>

              {/* Bottom Footer Row: Notice Text on Left, Buttons on Right */}
              <div className="settings-footer-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
                <p className="zapier-notice-txt" style={{ lineHeight: "100%", margin: 0, fontSize: 12, fontWeight: 400, color: '#5E5873' }}>
                  If a lead answers your invite, message, or InMail, we <br /> stop sending further steps automatically. <a href="#" style={{ color: '#3666EE', textDecoration: 'none', fontWeight: 500, fontSize: 12 }}>Learn more</a>
                </p>
                <div className="step-actions-row" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <span className="blue-link-prev" style={{ cursor: 'pointer', fontFamily: 'Montserrat', fontSize: 14, fontWeight: 500, color: '#3666EE', display: 'flex', alignItems: 'center', gap: 6 }} onClick={() => setActiveStep(2)}>
                    <img src="/prev-icon.png" alt="Back" style={{ width: 16, height: 16 }} />
                    Previous
                  </span>
                  <button className="btn btn-primary" style={{ padding: '10px 32px', fontSize: 14, borderRadius: 6, backgroundColor: '#3666EE', borderColor: '#3666EE', color: '#FFFFFF' }} onClick={handleNext}>Next</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Stats (Figma Image 2 & 3: Stats screen) */}
        {activeStep === 4 && (
          <div className="stats-step-main-wrapper">
            {!isLaunched ? (
              /* No Stats Yet State (Figma Image 2) */
              <div className="no-stats-yet-wrapper">
                <svg className="no-stats-graphic-svg" width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginBottom: 16 }}>
                  <circle cx="60" cy="60" r="50" fill="#F3F4F6" />
                  <rect x="30" y="38" width="24" height="40" rx="2" fill="#D1D5DB" />
                  <rect x="58" y="30" width="24" height="48" rx="2" fill="#9CA3AF" />
                  <rect x="42" y="50" width="36" height="28" rx="2" fill="#E5E7EB" />
                  <circle cx="60" cy="44" r="10" fill="#5E76F6" opacity="0.15" />
                  <path d="M56 44 L59 47 L64 42" stroke="#5E76F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <rect x="46" y="56" width="28" height="3" rx="1.5" fill="#D1D5DB" />
                  <rect x="46" y="62" width="20" height="3" rx="1.5" fill="#D1D5DB" />
                  <rect x="46" y="68" width="24" height="3" rx="1.5" fill="#D1D5DB" />
                </svg>
                <h3 className="no-stats-title">No Stats Yet</h3>
                <p className="no-stats-subtitle">Once Campaign is launched, Statistics will be shown here.</p>
                <button className="btn btn-primary launch-campaign-btn" onClick={handleLaunchCampaign}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 3 0 3 0" /><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-3 0-3" /></svg>
                  Launch Campaign
                </button>
              </div>
            ) : (
              /* Statistics Active Dashboard (Figma) */
              <div className="campaign-stats-active-dashboard">

                {/* Toolbar */}
                <div className="stats-dashboard-toolbar">
                  <select className="form-select filter-dropdown-select">
                    <option>All</option>
                  </select>
                  <div className="sidebar-search-box table-search-box">
                    <img src="/search-icon.png" alt="Search" />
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
                          <img src="/marketing-blue.png" alt="" style={{ width: 18, height: 18 }} />
                          <h3 className="summary-c-name">{campaignName || 'Tech Founder'}</h3>
                          <div className="summary-c-channels">
                            <span className="summary-chan-lbl linkedin">LinkedIn</span>
                            <span className="summary-chan-lbl email">Email</span>
                          </div>
                          {campaignStatus === 'Active' ? (
                            <span className="summary-status-badge running">
                              <img src="/flash.png" alt="" style={{ width: 12, height: 12 }} />
                              Running
                            </span>
                          ) : (
                            <span className="summary-status-badge paused">
                              <img src="/paused-gray.png" alt="" style={{ width: 12, height: 12 }} />
                              Paused
                            </span>
                          )}
                        </div>

                        <div className="summary-header-actions-group">
                          <button className="action-circle-icon-btn" onClick={handleToggleCampaignStatus}>
                            {campaignStatus === 'Active' ? <MdPause size={16} /> : <MdPlayArrow size={16} />}
                          </button>
                          <button className="action-circle-icon-btn" onClick={() => setActiveStep(3)}>
                            <img src="/pencil-edit.png" alt="Edit" style={{ width: 16, height: 16 }} />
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
                            <span className="summary-created-date-lbl" style={{ marginLeft: 0 }}>
                              <span className="created-at-label">Created: </span>
                              <span className="created-at-date">8 Jan, 2026</span>
                            </span>
                            <span className="summary-status-badge crm-connected">
                              <img src="/crm1.png" alt="" style={{ width: 12, height: 12 }} />
                              CRM Connected
                            </span>
                          </div>
                          <span className="prospects-processed-txt">74 / 200 prospects processed</span>
                        </div>
                      </div>
                    </div>

                    {/* Campaign Overview */}
                    <div className="card-panel campaign-overview-chart-card pb-0" style={{ paddingBottom: "0px !important" }} >
                      <div className="card-panel-header">
                        <h4 className="card-section-title">Campaign Overview</h4>
                        <div className="overview-channel-toggle">
                          <button className={`toggle-option ${overviewChannel === 'linkedin' ? 'active' : ''}`} onClick={() => setOverviewChannel('linkedin')}>LinkedIn</button>
                          <button className={`toggle-option ${overviewChannel === 'email' ? 'active' : ''}`} onClick={() => setOverviewChannel('email')}>Email</button>
                        </div>
                      </div>                      <div className="stats-overview-bars-grid">
                        {[
                          { label: 'New Leads', val: '1,628', perc: '', color: '#6B62E3', heightVal: '80%', hasInfo: false },
                          { label: 'Invites Sent', val: '988', perc: '61%', percColor: '#10B981', color: '#9EB7CF', heightVal: '61%', hasInfo: true },
                          { label: 'Invites Accepted', val: '507', perc: '49%', percColor: '#F59E0B', color: '#D5EFE7', heightVal: '49%', hasInfo: true },
                          { label: 'Messages Sent', val: '460', perc: '91%', percColor: '#10B981', color: '#E9F9D2', heightVal: '80%', hasInfo: false },
                          { label: 'Replies', val: '202', perc: '44%', percColor: '#F59E0B', color: '#DEF5D9', heightVal: '80%', hasInfo: true }
                        ].map((bar, i) => (
                          <div className="stats-bar-column" key={i}>
                            <span className="stats-bar-label">
                              {bar.label}
                              {bar.hasInfo && <img src="/information-circle-gray.png" alt="info" style={{ width: 14, height: 14, cursor: 'help' }} />}
                            </span>
                            <span className="stats-bar-value">
                              {bar.val}
                              {bar.perc && (
                                <span className={`stats-perc-badge ${bar.percColor === '#10B981' ? 'green' : 'orange'}`}>
                                  {bar.perc}
                                </span>
                              )}
                            </span>
                            <div className="stats-bar-track">
                              <div className="stats-bar-fill" style={{ height: bar.heightVal, background: bar.color }}></div>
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
                        <div className="actions-grid-content">
                          <div className="actions-stats-row">
                            <div className="actions-stat-col">
                              <span className="action-stat-lbl">Remaining Leads:</span>
                              <span className="action-stat-val">110</span>
                            </div>
                            <div className="actions-stat-col">
                              <span className="action-stat-lbl">Profile Viewed:</span>
                              <span className="action-stat-val">45</span>
                            </div>
                          </div>
                          <div className="actions-stats-row">
                            <div className="actions-stat-col">
                              <span className="action-stat-lbl">Follow-up message:</span>
                              <span className="action-stat-val">10</span>
                            </div>
                            <div className="actions-stat-col">
                              <span className="action-stat-lbl">Profile Followed:</span>
                              <span className="action-stat-val">140</span>
                            </div>
                          </div>
                          <div className="actions-stats-row">
                            <div className="actions-stat-col">
                              <span className="action-stat-lbl">InMails Sent:</span>
                              <span className="action-stat-val">20</span>
                            </div>
                            <div className="actions-stat-col">
                              <span className="action-stat-lbl">Skills Endorsed:</span>
                              <span className="action-stat-val">50</span>
                            </div>
                          </div>
                          <div className="actions-stats-row">
                            <div className="actions-stat-col">
                              <span className="action-stat-lbl">Emails:</span>
                              <span className="action-stat-val">89</span>
                            </div>
                            <div className="actions-stat-col">
                              <span className="action-stat-lbl">Comments Added:</span>
                              <span className="action-stat-val">54</span>
                            </div>
                          </div>
                          <div className="actions-team-avatars-row" style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
                            <span className="team-lbl">Team:</span>
                            <div className="team-avatars-row">
                              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=60&h=60&q=80" alt="T1" />
                              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=60&h=60&q=80" alt="T2" />
                              <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=60&h=60&q=80" alt="T3" />
                            </div>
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
                            { label: 'Follow-up', val: '80%', fillBg: 'linear-gradient(239.27deg, #8BA6FF -27.06%, #3762EE 83.4%)', trackBg: '#7367F01F', valColor: '#3762EE' },
                            { label: 'InMail', val: '32%', fillBg: '#28C76F', trackBg: '#F2FBF6', valColor: '#28C76F' },
                            { label: 'Email', val: '11%', fillBg: '#EA5455', trackBg: '#FBDFDF', valColor: '#EA5455' },
                            { label: 'Connection Message', val: '79%', fillBg: 'linear-gradient(239.27deg, #8BA6FF -27.06%, #3762EE 83.4%)', trackBg: '#7367F01F', valColor: '#3762EE' }
                          ].map((perf) => (
                            <div className="perf-bar-row" key={perf.label}>
                              <div className="perf-bar-labels">
                                <span className="p-label">{perf.label}</span>
                                <span className="p-val" style={{ color: perf.valColor }}>{perf.val}</span>
                              </div>
                              <div className="bar-track small" style={{ background: perf.trackBg }}>
                                <div className="bar-fill" style={{ width: perf.val, background: perf.fillBg }}></div>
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
                        <svg width="200" height="170" viewBox="0 -5 200 175" className="gauge-ring-svg">
                          <defs>
                            <linearGradient id="gauge-blue-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#8BA6FF" />
                              <stop offset="100%" stopColor="#3762EE" />
                            </linearGradient>
                          </defs>
                          {/* Background dashes (gray) — speedometer arc from 135deg to 405deg (270 degrees total) */}
                          {Array.from({ length: 36 }).map((_, i) => {
                            const angle = 135 + (i * (270 / 35));
                            const rad = (angle * Math.PI) / 180;
                            const r = 80;
                            const tickLen = 14;
                            const cx = 100; const cy = 90;
                            const x1 = cx + (r - tickLen) * Math.cos(rad);
                            const y1 = cy + (r - tickLen) * Math.sin(rad);
                            const x2 = cx + r * Math.cos(rad);
                            const y2 = cy + r * Math.sin(rad);
                            return (
                              <line key={`bg-${i}`} x1={x1} y1={y1} x2={x2} y2={y2}
                                stroke="#E5E7EB" strokeWidth="6" strokeLinecap="round" />
                            );
                          })}
                          {/* Filled dashes (blue gradient) — 80% of 35 ticks = 28 ticks */}
                          {Array.from({ length: 29 }).map((_, i) => {
                            const angle = 135 + (i * (270 / 35));
                            const rad = (angle * Math.PI) / 180;
                            const r = 80;
                            const tickLen = 14;
                            const cx = 100; const cy = 90;
                            const x1 = cx + (r - tickLen) * Math.cos(rad);
                            const y1 = cy + (r - tickLen) * Math.sin(rad);
                            const x2 = cx + r * Math.cos(rad);
                            const y2 = cy + r * Math.sin(rad);
                            return (
                              <line key={`fill-${i}`} x1={x1} y1={y1} x2={x2} y2={y2}
                                stroke="url(#gauge-blue-gradient)" strokeWidth="6" strokeLinecap="round" />
                            );
                          })}
                        </svg>
                        <div className="gauge-center-txt">
                          <span className="gauge-perc-val">80%</span>
                          <span className="gauge-lbl">Discussions</span>
                        </div>
                      </div>

                      <div className="discussion-breakdown-bullets">
                        <div className="discussion-breakdown-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: '#6E6B7B' }}>Status</span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: '#6E6B7B' }}>Results</span>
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
                          { time: '09:14 AM', text: 'Campaign started', author: 'by Aman S.', color: '#3666EE', iconType: 'rocket' },
                          { time: '10:30 AM', text: 'Reply received', author: 'from Suresh K.', color: '#7C3AED', iconType: 'reply' },
                          { time: '10:35 AM', text: 'Follow-up message sent', author: 'by System', color: '#EF4444', iconType: 'send' },
                          { time: '10:35 AM', text: 'Connection accepted', author: 'by Suresh K. (Prospect)', color: '#9CA3AF', iconType: 'connect', isCurve: true },
                          { time: '10:45 AM', text: 'Campaign paused', author: 'by Aman S.', color: '#F59E0B', iconType: 'pause' }
                        ].map((act, idx) => (
                          <div className="activity-timeline-item" key={idx}>
                            {/* Connectors as direct children of the item row to inherit row height */}
                            {idx < 5 && !act.isCurve && <div className="activity-line-connector"></div>}
                            {act.isCurve && <div className="activity-straight-line"></div>}

                            {act.isCurve ? (
                              <div className="activity-curve-column">
                                <div className="activity-curve-branch"></div>
                              </div>
                            ) : (
                              <div className="activity-icon-column">
                                <div className={`activity-icon-outline ${act.iconType === 'send' ? 'square' : ''}`} style={{ borderColor: act.color }}></div>
                                <div className="activity-icon-circle" style={{ background: act.color }}>
                                  {act.iconType === 'rocket' && (
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 3 0 3 0" /><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-3 0-3" /></svg>
                                  )}
                                  {act.iconType === 'reply' && (
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 17 4 12 9 7" /><path d="M20 18v-2a4 4 0 0 0-4-4H4" /></svg>
                                  )}
                                  {act.iconType === 'send' && (
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                                  )}
                                  {act.iconType === 'pause' && (
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
                                  )}
                                </div>
                              </div>
                            )}
                            <div className="activity-txt-meta">
                              <span className="act-time-pill">{act.time}</span>
                              <span className="act-desc"><strong>{act.text}</strong></span>
                              <span className="act-author">{act.author}</span>
                            </div>
                          </div>
                        ))}

                        {/* Open Activity Log item as a curved branch node */}
                        <div className="activity-timeline-item log-link-timeline-item">
                          <div className="activity-curve-column">
                            <div className="activity-curve-branch"></div>
                          </div>
                          <div className="activity-txt-meta" style={{ display: 'flex', alignItems: 'center', height: 38 }}>
                            <span className="blue-link" style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: '#3666EE', fontWeight: 600 }}>
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                              Open Activity Log
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Select Workflow Mode Modal Popup (Figma style) */}
      {showModeModal && (
        <div className="modal-backdrop">
          <div className="workflow-mode-dialog">
            <div className="dialog-header">
              <div className="dialog-title-group">
                <h3 className="dialog-title">Select Workflow Mode</h3>
                <p className="dialog-subtext">Choose how you want your campaign to behave</p>
              </div>
              <button className="dialog-close-btn" onClick={() => setShowModeModal(false)}>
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
                  <img src="workflow-mode-1.png" />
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
                  <img src="workflow-mode-2.png" />
                </div>
              </div>
            </div>

            <div className="dialog-footer">
              <button className="btn btn-outline-grey" onClick={() => setShowModeModal(false)}>
                Close
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setShowModeModal(false);
                  if (selectedMode === 'standard') {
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

      {/* Lookalike Selection Modal (Image 3 & 4) */}
      {showLookalikeModal && (
        <div className="modal-backdrop">
          <div className="workflow-mode-dialog lookalike-dialog-container">
            <div className="dialog-header">
              <div className="dialog-title-group">
                <h3 className="dialog-title">Lookalikes</h3>
                <p className="dialog-subtext">Select a lookalike list for this campaign</p>
              </div>
              <button className="dialog-close-btn" onClick={() => setShowLookalikeModal(false)}>
                <img src="cancel-circle.png" alt="Close" />
              </button>
            </div>

            <div className="dialog-body" style={{ minHeight: 'auto', justifyContent: 'flex-start' }}>
              {lookalikeListState === 'empty' ? (
                /* Lookalike Empty State (Image 3) */
                <div style={{ textAlign: 'center', padding: '24px 0' }}>
                  <h3 style={{ fontFamily: 'Montserrat', fontSize: 20, fontWeight: 600, color: '#444050', marginBottom: 6 }}>You don’t have any leads</h3>
                  <p style={{ fontFamily: 'Montserrat', fontSize: 14, color: '#5E5873', marginBottom: 20 }}>Create a lead list to start running campaigns</p>
                  <button className="btn btn-primary next-step-btn" style={{ minWidth: 150, margin: '0 auto' }} onClick={() => setShowCreateListModal(true)}>
                    Create a List
                  </button>
                </div>
              ) : (
                /* Lookalike Selection List (Image 4) */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {audiences.map((aud) => (
                    <div
                      key={aud.id}
                      className={`lookalike-list-item-card ${selectedLookalikeList === aud.id ? 'selected' : ''}`}
                      onClick={() => setSelectedLookalikeList(aud.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img src="/user-list.png" alt="List" style={{ width: 16, height: 16 }} />
                        <span className="lookalike-item-name">{aud.name}</span>
                        <span className="lookalike-item-details">({aud.size || 1000}+ Users in the List)</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <input
                          type="checkbox"
                          checked={selectedLookalikeList === aud.id}
                          onChange={() => setSelectedLookalikeList(aud.id)}
                          style={{ accentColor: '#3666EE', width: 16, height: 16 }}
                        />
                        <button
                          className="properties-delete-btn"
                          style={{ padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteAudience(aud.id);
                          }}
                        >
                          <MdDeleteOutline size={16} />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div style={{ textAlign: 'right', marginTop: 4 }}>
                    <span className="blue-link" style={{ fontSize: 13, fontWeight: 600 }} onClick={() => setShowCreateListModal(true)}>
                      Add New
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="lookalike-dialog-footer">
              <button className="btn btn-outline-grey" onClick={() => setShowLookalikeModal(false)}>
                Cancel
              </button>
              {lookalikeListState === 'list' && (
                <button
                  className="btn btn-primary"
                  onClick={handleSelectLookalikeList}
                  disabled={!selectedLookalikeList}
                >
                  Select List
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Child Overlay Modal for List Creation */}
      {showCreateListModal && (
        <div className="modal-backdrop" style={{ zIndex: 300 }}>
          <div className="workflow-mode-dialog" style={{ maxWidth: 450, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontFamily: 'Montserrat', fontSize: 16, fontWeight: 600, color: '#444050', margin: 0 }}>Create Lead List</h3>
              <button className="dialog-close-btn" style={{ border: 'none', background: 'none', cursor: 'pointer' }} onClick={() => setShowCreateListModal(false)}>
                <img src="cancel-circle.png" alt="Close" style={{ width: 20, height: 20 }} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontFamily: 'Montserrat', fontSize: 13, fontWeight: 600, color: '#374151' }}>List Name</label>
                <input
                  type="text"
                  className="sidebar-search-input"
                  style={{ border: '1px solid var(--border)', borderRadius: 6, padding: '10px 14px', fontSize: 14, width: '100%', boxSizing: 'border-box' }}
                  placeholder="e.g. Founder, CEO, Tech Lead"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontFamily: 'Montserrat', fontSize: 13, fontWeight: 600, color: '#374151' }}>User Count (Size)</label>
                <input
                  type="number"
                  className="sidebar-search-input"
                  style={{ border: '1px solid var(--border)', borderRadius: 6, padding: '10px 14px', fontSize: 14, width: '100%', boxSizing: 'border-box' }}
                  placeholder="e.g. 1000, 2500"
                  value={newListSize}
                  onChange={(e) => setNewListSize(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 12, justifyContent: 'flex-end' }}>
                <button
                  className="btn btn-outline-grey"
                  style={{ padding: '10px 20px', borderRadius: 6 }}
                  onClick={() => setShowCreateListModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  style={{ padding: '10px 20px', borderRadius: 6 }}
                  onClick={handleInlineCreateLeadList}
                >
                  Create List
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Toast notifications are handled by global ToastContext */}
    </div>
  );
}

export default AdvancedWorkflowPage;
