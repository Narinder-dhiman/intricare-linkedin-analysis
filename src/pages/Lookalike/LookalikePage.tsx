import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  MdChevronRight,
  MdList,
  MdDeleteOutline,
  MdAdd,
} from 'react-icons/md';
import { supabase } from '../../utils/supabaseClient';
import { useToast } from '../../context/ToastContext';
import './LookalikePage.css';
import '../AdvancedWorkflow/AdvancedWorkflowPage.css';

interface Audience {
  id: string;
  name: string;
  size: number;
}

function LookalikePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const campaignId = searchParams.get('campaignId');
  const { showToast } = useToast();

  const [audiences, setAudiences] = useState<Audience[]>([]);
  const [selectedList, setSelectedList] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListSize, setNewListSize] = useState('1000');

  const fetchAudiences = async () => {
    try {
      const { data, error } = await supabase
        .from('audiences')
        .select('*');
      if (error) throw error;
      setAudiences(data || []);
    } catch (err) {
      console.error('Error fetching audiences:', err);
    }
  };

  useEffect(() => {
    fetchAudiences();
  }, []);

  useEffect(() => {
    if (campaignId) {
      const loadCampaignLookalike = async () => {
        try {
          const { data, error } = await supabase
            .from('campaigns')
            .select('lookalike_list')
            .eq('id', campaignId)
            .single();
          if (error) throw error;
          if (data && data.lookalike_list) {
            setSelectedList(data.lookalike_list);
          }
        } catch (err) {
          console.error('Error loading campaign lookalike list:', err);
        }
      };
      loadCampaignLookalike();
    }
  }, [campaignId]);

  const handleCreateList = async () => {
    if (!newListName.trim()) {
      showToast('Please enter a list name.');
      return;
    }
    try {
      const { error } = await supabase
        .from('audiences')
        .insert([
          { name: newListName.trim(), size: parseInt(newListSize) || 1000 }
        ]);
      if (error) throw error;
      showToast(`Created audience "${newListName}"!`, 'success');
      setNewListName('');
      setNewListSize('1000');
      setShowCreateForm(false);
      fetchAudiences();
    } catch (err) {
      console.error('Error creating list:', err);
      showToast('Error creating lookalike list.', 'error');
    }
  };

  const handleDeleteList = async (id: string, name: string) => {
    try {
      const { error } = await supabase
        .from('audiences')
        .delete()
        .eq('id', id);
      if (error) throw error;
      showToast(`Deleted list "${name}".`, 'success');
      if (selectedList === id) setSelectedList(null);
      fetchAudiences();
    } catch (err) {
      console.error('Error deleting list:', err);
      showToast('Error deleting list.', 'error');
    }
  };

  const handleSelect = async () => {
    if (!selectedList) return;
    try {
      if (campaignId) {
        const { error } = await supabase
          .from('campaigns')
          .update({ lookalike_list: selectedList })
          .eq('id', campaignId);
        if (error) throw error;
        showToast('Lookalike list selected successfully!', 'success');
      } else {
        showToast('Lookalike selection saved successfully!', 'success');
      }
      navigate('/campaign');
    } catch (err) {
      console.error('Error selecting list:', err);
      showToast('Error saving selection.', 'error');
    }
  };

  return (
    <div className="workflow-page-container">
      {/* Page Header */}
      <div className="workflow-breadcrumbs-bar">
        <span className="breadcrumb-nav-link" onClick={() => navigate('/campaign')}>Campaign</span>
        <MdChevronRight size={14} className="breadcrumb-sep" />
        <span className="breadcrumb-nav-active">Lookalikes</span>
      </div>

      <div className="workflow-mode-dialog" style={{ maxWidth: '100%', marginTop: 8, boxShadow: 'none', border: '1px solid var(--border-light)' }}>
        <div className="dialog-header">
          <div className="dialog-title-group">
            <h3 className="dialog-title" style={{ fontSize: 15, fontWeight: 700 }}>Lookalikes</h3>
            <p className="dialog-subtext">Select a lookalike list for this campaign</p>
          </div>
        </div>

        <div className="dialog-body" style={{ minHeight: 'auto', justifyContent: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            
            {audiences.map((aud) => (
              <div 
                key={aud.id}
                className={`lookalike-list-item-card ${selectedList === aud.id ? 'selected' : ''}`}
                onClick={() => setSelectedList(aud.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <MdList size={16} style={{ color: '#4F46E5' }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#1F2937' }}>{aud.name}</span>
                  <span style={{ fontSize: 11, color: '#6B7280' }}>({aud.size || 1000}+ Users in the List)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }} onClick={(e) => e.stopPropagation()}>
                  <input 
                    type="checkbox" 
                    checked={selectedList === aud.id} 
                    onChange={() => setSelectedList(aud.id)}
                    style={{ accentColor: '#5E76F6' }}
                  />
                  <button className="properties-delete-btn" onClick={() => handleDeleteList(aud.id, aud.name)} style={{ padding: 4 }}>
                    <MdDeleteOutline size={16} />
                  </button>
                </div>
              </div>
            ))}

            {showCreateForm ? (
              <div style={{ padding: 12, border: '1px dashed #E5E7EB', borderRadius: 8, marginTop: 12 }}>
                <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Create New Audience</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <input 
                    type="text" 
                    placeholder="List Name (e.g. Founder List)" 
                    className="form-input" 
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    style={{ width: '100%', height: 38 }}
                  />
                  <input 
                    type="number" 
                    placeholder="Audience Size" 
                    className="form-input" 
                    value={newListSize}
                    onChange={(e) => setNewListSize(e.target.value)}
                    style={{ width: '100%', height: 38 }}
                  />
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
                    <button className="btn btn-outline-grey" onClick={() => setShowCreateForm(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleCreateList}>Create</button>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'right', marginTop: 4 }}>
                <span className="blue-link" style={{ fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }} onClick={() => setShowCreateForm(true)}>
                  <MdAdd size={14} /> Add New
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="dialog-footer">
          <button className="btn btn-outline-grey" onClick={() => navigate('/campaign')}>
            Cancel
          </button>
          <button 
            className="btn btn-primary"
            onClick={handleSelect}
            disabled={!selectedList}
          >
            Select List
          </button>
        </div>
      </div>
    </div>
  );
}

export default LookalikePage;
