import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout/Layout';
import CampaignPage from './pages/Campaign/CampaignPage';
import StatsPage from './pages/Stats/StatsPage';
import SettingPage from './pages/Setting/SettingPage';
import LookalikePage from './pages/Lookalike/LookalikePage';
import MappingPage from './pages/Mapping/MappingPage';
import UploadCSVPage from './pages/UploadCSV/UploadCSVPage';
import CampaignTypePage from './pages/CampaignType/CampaignTypePage';
import AdvancedWorkflowPage from './pages/AdvancedWorkflow/AdvancedWorkflowPage';

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              {/* Default redirect to campaign */}
              <Route index element={<Navigate to="/campaign" replace />} />
              <Route path="campaign" element={<CampaignPage />} />
              <Route path="stats" element={<StatsPage />} />
              <Route path="setting" element={<SettingPage />} />
              <Route path="lookalike" element={<LookalikePage />} />
              <Route path="mapping" element={<MappingPage />} />
              <Route path="upload-csv" element={<UploadCSVPage />} />
              <Route path="campaign-type" element={<CampaignTypePage />} />
              <Route path="advanced-workflow" element={<AdvancedWorkflowPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
