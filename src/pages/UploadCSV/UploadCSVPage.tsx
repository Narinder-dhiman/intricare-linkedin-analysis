import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdChevronRight,
  MdCloudUpload,
} from 'react-icons/md';
import { useToast } from '../../context/ToastContext';
import './UploadCSVPage.css';
import '../AdvancedWorkflow/AdvancedWorkflowPage.css';

function UploadCSVPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isCsvUploaded, setIsCsvUploaded] = useState(false);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = (file: File) => {
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    if (fileExt !== 'csv' && fileExt !== 'pdf') {
      showToast('Only CSV and PDF files are allowed. Upload failed.', 'error');
      setIsCsvUploaded(false);
      setFileName('');
      return;
    }
    setIsCsvUploaded(true);
    setFileName(file.name);
    showToast(`File "${file.name}" uploaded successfully!`, 'success');
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileBrowseClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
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
  };

  return (
    <div className="workflow-page-container">
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".csv,.pdf"
        style={{ display: 'none' }}
      />
      {/* Page Header */}
      <div className="workflow-breadcrumbs-bar">
        <span className="breadcrumb-nav-link" onClick={() => navigate('/campaign')}>Campaign</span>
        <MdChevronRight size={14} className="breadcrumb-sep" />
        <span className="breadcrumb-nav-active">Upload CSV</span>
      </div>

      <div className="timeline-content-card" style={{ marginTop: 8 }}>
        <div className="accordion-header">
          <div className="accordion-title-group">
            <span className="accordion-title">Upload CSV File</span>
            <span className="step-badge-indicator">Step 1 of 2</span>
          </div>
        </div>

        <div className="accordion-body">
          <div 
            className="csv-dropzone-box"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleFileDrop}
            onClick={handleFileBrowseClick}
            style={{ padding: '64px 32px' }}
          >
            <MdCloudUpload className="dropzone-icon" size={32} />
            <span className="dropzone-main-text">Drag a File or <span className="blue-link">click a browse</span></span>
            <span className="dropzone-sub-text">File with up to 100 rows works best</span>
          </div>
          <div className="csv-download-sample-row" style={{ marginTop: 16 }}>
            <MdCloudUpload size={14} className="dl-icon" />
            <span className="dl-link" onClick={handleDownloadSample}>Download a sample file</span>
          </div>

          {isCsvUploaded && (
            <div style={{ marginTop: 24, padding: 12, background: 'rgba(16, 185, 129, 0.08)', color: '#10B981', borderRadius: 8, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>✓ File {fileName} uploaded successfully. Ready to map properties!</span>
            </div>
          )}

          <div className="form-actions" style={{ marginTop: 24, justifyContent: 'flex-end', display: 'flex', gap: 12 }}>
            <button className="btn btn-outline-grey" onClick={() => navigate('/campaign')}>Cancel</button>
            <button className="btn btn-primary" onClick={() => navigate('/mapping')} disabled={!isCsvUploaded}>
              Map Fields
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadCSVPage;
