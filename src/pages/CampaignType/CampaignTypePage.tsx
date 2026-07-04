import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdEmail, MdSms, MdNotifications, MdWhatsapp, MdCheck } from 'react-icons/md';
import { supabase } from '../../utils/supabaseClient';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import './CampaignTypePage.css';

interface CampaignType {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  dbType: 'Email' | 'SMS' | 'Push' | 'WhatsApp';
}

const campaignTypes: CampaignType[] = [
  {
    id: 'email',
    name: 'Email Campaign',
    description: 'Send targeted emails to your audience with rich HTML content.',
    icon: <MdEmail size={24} />,
    color: '#6C5CE7',
    dbType: 'Email',
  },
  {
    id: 'sms',
    name: 'SMS Campaign',
    description: 'Reach customers directly on their phones with text messages.',
    icon: <MdSms size={24} />,
    color: '#10B981',
    dbType: 'SMS',
  },
  {
    id: 'push',
    name: 'Push Notification',
    description: 'Send real-time push notifications to app and web users.',
    icon: <MdNotifications size={24} />,
    color: '#F59E0B',
    dbType: 'Push',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Campaign',
    description: 'Connect with customers on WhatsApp with template messages.',
    icon: <MdWhatsapp size={24} />,
    color: '#25D366',
    dbType: 'WhatsApp',
  },
];

function CampaignTypePage() {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState<CampaignType | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [config, setConfig] = useState({
    name: '',
    subject: '',
    sender: '',
  });
  const [launching, setLaunching] = useState(false);

  const steps = ['Select Type', 'Configure', 'Review'];

  const handleLaunch = async () => {
    if (!selectedType || !config.name.trim()) return;
    try {
      setLaunching(true);
      const newCampaign = {
        name: config.name,
        type: selectedType.dbType,
        status: 'Active' as const,
        audience_count: Math.floor(Math.random() * 20000) + 1000, // random audience size
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days
      };

      const { error } = await supabase
        .from('campaigns')
        .insert([newCampaign]);

      if (error) throw error;
      
      // Navigate to campaigns page to see it live!
      navigate('/campaign');
    } catch (err) {
      console.error('Error launching campaign:', err);
    } finally {
      setLaunching(false);
    }
  };

  return (
    <div className="campaign-type-page">
      <div className="page-header">
        <h1 className="page-title">Campaign Type</h1>
      </div>

      {/* Stepper */}
      <div className="stepper">
        {steps.map((step, idx) => (
          <div key={step} className="stepper-step">
            <div className={`stepper-circle ${idx + 1 < currentStep ? 'completed' : idx + 1 === currentStep ? 'active' : 'inactive'}`}>
              {idx + 1 < currentStep ? <MdCheck size={14} /> : idx + 1}
            </div>
            <span className="stepper-label">{step}</span>
            {idx < steps.length - 1 && <div className="stepper-line" />}
          </div>
        ))}
      </div>

      {/* Step 1 - Select Type */}
      {currentStep === 1 && (
        <div className="type-grid">
          {campaignTypes.map((type) => (
            <Card
              key={type.id}
              className={`type-card ${selectedType?.id === type.id ? 'selected' : ''}`}
            >
              <div style={{ height: '100%', width: '100%' }} onClick={() => setSelectedType(type)}>
                {selectedType?.id === type.id && (
                  <div className="type-check">
                    <MdCheck size={14} />
                  </div>
                )}
                <div className="type-icon" style={{ background: `${type.color}15`, color: type.color }}>
                  {type.icon}
                </div>
                <h3 className="type-name">{type.name}</h3>
                <p className="type-desc">{type.description}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Step 2 - Configure */}
      {currentStep === 2 && (
        <Card>
          <CardHeader title="Configure Campaign" />
          <CardBody>
            <div className="settings-form">
              <div className="form-group">
                <label className="form-label">Campaign Name</label>
                <input
                  className="form-input"
                  placeholder="Enter campaign name"
                  value={config.name}
                  onChange={(e) => setConfig({ ...config, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Subject Line</label>
                <input
                  className="form-input"
                  placeholder="Enter subject line"
                  value={config.subject}
                  onChange={(e) => setConfig({ ...config, subject: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Sender Name</label>
                <input
                  className="form-input"
                  placeholder="Enter sender name"
                  value={config.sender}
                  onChange={(e) => setConfig({ ...config, sender: e.target.value })}
                />
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Step 3 - Review */}
      {currentStep === 3 && (
        <Card>
          <CardBody style={{ textAlign: 'center', padding: '48px 32px' }}>
            <div style={{ fontSize: 48, color: 'var(--success)', marginBottom: 16 }}>
              <MdCheck />
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Ready to Launch!</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
              <strong>Campaign:</strong> {config.name} ({selectedType?.name})
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24 }}>
              Review your campaign settings and launch when ready.
            </p>
            <Button variant="primary" onClick={handleLaunch} disabled={launching}>
              {launching ? 'Launching...' : 'Launch Campaign'}
            </Button>
          </CardBody>
        </Card>
      )}

      {/* Navigation Buttons */}
      <div className="step-nav">
        {currentStep > 1 && (
          <Button variant="outline" onClick={() => setCurrentStep(currentStep - 1)} disabled={launching}>
            Back
          </Button>
        )}
        <div style={{ flex: 1 }} />
        {currentStep < 3 && (
          <Button
            variant="primary"
            disabled={(currentStep === 1 && !selectedType) || (currentStep === 2 && !config.name.trim())}
            onClick={() => setCurrentStep(currentStep + 1)}
          >
            {currentStep === 2 ? 'Review' : 'Next'}
          </Button>
        )}
      </div>
    </div>
  );
}

export default CampaignTypePage;
