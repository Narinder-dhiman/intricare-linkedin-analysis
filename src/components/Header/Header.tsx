import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MdChevronRight } from 'react-icons/md';
import './Header.css';

const routeLabels: Record<string, string> = {
  '/campaign': 'Campaign',
  '/stats': 'Stats',
  '/setting': 'Setting',
  '/lookalike': 'Lookalike',
  '/mapping': 'Mapping Screen',
  '/upload-csv': 'Upload CSV',
  '/campaign-type': 'Campaign Type',
  '/advanced-workflow': 'Advanced Workflow',
};

interface HeaderProps {
  onToggleSidebar: () => void;
}

function Header({ onToggleSidebar }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [dynamicCampaignName, setDynamicCampaignName] = useState(
    localStorage.getItem('currentCampaignName') || 'Advance Campaign'
  );

  useEffect(() => {
    const handleNameChange = () => {
      setDynamicCampaignName(localStorage.getItem('currentCampaignName') || 'Advance Campaign');
    };
    window.addEventListener('campaignNameChanged', handleNameChange);
    return () => {
      window.removeEventListener('campaignNameChanged', handleNameChange);
    };
  }, []);

  const renderBreadcrumbs = () => {
    const path = location.pathname;
    if (path === '/advanced-workflow') {
      return (
        <>
          <span className="breadcrumb-link" onClick={() => navigate('/campaign')}>Campaign</span>
          <MdChevronRight size={14} className="breadcrumb-sep" />
          <span className="breadcrumb-page">{dynamicCampaignName}</span>
        </>
      );
    }
    if (path === '/campaign-type') {
      return (
        <>
          <span className="breadcrumb-link" onClick={() => navigate('/campaign')}>Campaign</span>
          <MdChevronRight size={14} className="breadcrumb-sep" />
          <span className="breadcrumb-page">Campaign Type</span>
        </>
      );
    }
    if (path === '/campaign') {
      return <span className="breadcrumb-page">Campaign</span>;
    }
    const label = routeLabels[path] || 'Dashboard';
    return (
      <>
        <span className="breadcrumb-link" onClick={() => navigate('/campaign')}>Campaign</span>
        <MdChevronRight size={14} className="breadcrumb-sep" />
        <span className="breadcrumb-page">{label}</span>
      </>
    );
  };

  return (
    <header className="header">
      <div className="header-left">
        <button 
          className="header-sidebar-toggle-btn" 
          onClick={onToggleSidebar}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, marginRight: 12, alignItems: 'center' }}
        >
          <img src="/toggle-sidebar.png" alt="Toggle Sidebar" style={{ width: 18, height: 18 }} />
        </button>
        <nav className="header-breadcrumb">
          {renderBreadcrumbs()}
        </nav>
      </div>

      <div className="header-right">
        <div className="header-user-meta">
          <span className="header-user-name">John Doe</span>
          <span className="header-user-role">Admin</span>
        </div>
        <div className="header-user-avatar-wrapper">
          <img
            src="/profile-img-only.png"
            alt="John Doe"
            width={28}
            height={28}
            className="header-user-avatar"
          />
          <span className="header-user-status-dot"></span>
        </div>
      </div>
    </header>
  );
}

export default Header;
