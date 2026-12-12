import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import DocumentUpload from './components/DocumentUpload';
import ReportViewer from './components/ReportViewer';
import CorpusManager from './components/CorpusManager';
import WeightConfigurator from './components/WeightConfigurator';
import { fetchWeights, uploadAndAnalyzeDocument } from './services/api';
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [reportData, setReportData] = useState(null);
  const [weights, setWeights] = useState({ originality: 40, ai: 30, citation: 30 });
  const [currentUserRole, setCurrentUserRole] = useState('ADMIN');

  useEffect(() => {
    fetchWeights().then(data => {
      if (data) {
        setWeights({
          originality: data.originalityWeight || data.originality || 40,
          ai: data.aiWeight || data.ai || 30,
          citation: data.citationWeight || data.citation || 30,
        });
      }
    });
  }, []);

  const handleAnalysisComplete = (report) => {
    setReportData(report);
    setActiveTab('report');
  };

  const handleSelectSample = async (sample) => {
    setActiveTab('upload');
    const report = await uploadAndAnalyzeDocument(null, sample.text, weights);
    report.filename = sample.filename;
    setReportData(report);
    setActiveTab('report');
  };

  return (
    <div className="app-container">
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentUserRole={currentUserRole}
        setCurrentUserRole={setCurrentUserRole}
      />

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <Dashboard 
            setActiveTab={setActiveTab} 
            setReportData={setReportData}
            onSelectSample={handleSelectSample}
          />
        )}

        {activeTab === 'upload' && (
          <DocumentUpload 
            onAnalysisComplete={handleAnalysisComplete}
            weights={weights}
          />
        )}

        {activeTab === 'report' && (
          <ReportViewer 
            reportData={reportData} 
          />
        )}

        {activeTab === 'corpus' && (
          <CorpusManager />
        )}

        {activeTab === 'config' && (
          <WeightConfigurator 
            weights={weights} 
            setWeights={setWeights} 
          />
        )}
      </main>

      <footer style={{
        textAlign: 'center',
        padding: '24px',
        color: 'var(--text-muted)',
        fontSize: '0.8rem',
        borderTop: 'var(--glass-border)',
        marginTop: 'auto',
        background: 'rgba(11, 15, 25, 0.9)'
      }}>
        AVA • Authenticity Validator Agent © 2026 Academic Integrity System • Powered by FastAPI AI Service & Spring Boot Core
      </footer>
    </div>
  );
}
