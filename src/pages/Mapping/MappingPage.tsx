import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdChevronRight,
  MdDeleteOutline,
  MdSearch,
} from 'react-icons/md';
import { supabase } from '../../utils/supabaseClient';
import { useToast } from '../../context/ToastContext';
import './MappingPage.css';
import '../AdvancedWorkflow/AdvancedWorkflowPage.css';

function MappingPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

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

  return (
    <div className="workflow-page-container">
      {/* Page Header */}
      <div className="workflow-breadcrumbs-bar">
        <span className="breadcrumb-nav-link" onClick={() => navigate('/campaign')}>Campaign</span>
        <MdChevronRight size={14} className="breadcrumb-sep" />
        <span className="breadcrumb-nav-active">Mapping Properties</span>
      </div>

      <div className="timeline-content-card" style={{ marginTop: 8 }}>
        <div className="accordion-body map-properties-layout-container">
          <div className="map-properties-card-header">
            <div className="map-properties-card-title-group">
              <h3 className="properties-title">Map Properties</h3>
              <span className="success-banner-msg">
                <img src="/tick-01.png" alt="Checked" style={{ marginRight: 6 }} />
                Make sure file includes contact name and phone number
              </span>
            </div>
            <button className="properties-delete-btn" onClick={() => navigate('/campaign')}>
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
                <MdSearch size={14} className="search-box-icon" />
                <input type="text" placeholder="Search" className="sidebar-search-input" />
              </div>
              <div className="unmapped-items-list">
                <div className="unmapped-item-row">
                  <div className="unmapped-name-with-icon">
                    <img src="/check-list.png" alt="List" />
                    <span className="unmapped-name">Location (9)</span>
                  </div>
                  <span className="unmapped-match-badge">(3)</span>
                </div>
                <div className="unmapped-item-row">
                  <div className="unmapped-name-with-icon">
                    <img src="/check-list.png" alt="List" />
                    <span className="unmapped-name">Industry (3)</span>
                  </div>
                  <span className="unmapped-match-badge">(3)</span>
                </div>
                <div className="unmapped-item-row">
                  <div className="unmapped-name-with-icon">
                    <img src="/check-list.png" alt="List" />
                    <span className="unmapped-name">Notes (9)</span>
                  </div>
                  <span className="unmapped-match-badge">(9)</span>
                </div>
              </div>
              <button className="clear-all-matched-btn">Clear All Matched</button>
            </div>
          </div>

          <div className="form-actions" style={{ marginTop: 24, justifyContent: 'flex-end', display: 'flex', gap: 12 }}>
            <button className="btn btn-outline-grey" onClick={() => navigate('/campaign')}>Back</button>
            <button className="btn btn-primary" onClick={() => showToast('Mappings saved successfully!')}>Next</button>
          </div>
        </div>
      </div>
      {/* Toast handled globally by ToastContext */}
    </div>
  );
}

export default MappingPage;
