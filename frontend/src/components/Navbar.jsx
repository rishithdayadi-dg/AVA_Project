import React from 'react';
import { Shield, LayoutDashboard, FileUp, FileCheck2, Database, Sliders, UserCheck } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, currentUserRole, setCurrentUserRole }) {
  return (
    <header className="top-navbar">
      <div className="brand" onClick={() => setActiveTab('dashboard')} style={{ cursor: 'pointer' }}>
        <div className="brand-icon">
          <Shield size={24} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="brand-title">AVA</span>
            <span className="brand-badge">PRO v1.0</span>
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            Authenticity Validator Agent
          </div>
        </div>
      </div>

      <nav>
        <ul className="nav-links">
          <li className="nav-item">
            <button
              className={activeTab === 'dashboard' ? 'active' : ''}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={17} />
              <span>Dashboard</span>
            </button>
          </li>
          <li className="nav-item">
            <button
              className={activeTab === 'upload' ? 'active' : ''}
              onClick={() => setActiveTab('upload')}
            >
              <FileUp size={17} />
              <span>Validate Document</span>
            </button>
          </li>
          <li className="nav-item">
            <button
              className={activeTab === 'report' ? 'active' : ''}
              onClick={() => setActiveTab('report')}
            >
              <FileCheck2 size={17} />
              <span>Report View</span>
            </button>
          </li>
          <li className="nav-item">
            <button
              className={activeTab === 'corpus' ? 'active' : ''}
              onClick={() => setActiveTab('corpus')}
            >
              <Database size={17} />
              <span>Corpus Library</span>
            </button>
          </li>
          <li className="nav-item">
            <button
              className={activeTab === 'config' ? 'active' : ''}
              onClick={() => setActiveTab('config')}
            >
              <Sliders size={17} />
              <span>Engine Weights</span>
            </button>
          </li>
        </ul>
      </nav>

      <div className="navbar-actions">
        <div className="status-pill">
          <div className="status-dot"></div>
          <span>ENGINES ONLINE</span>
        </div>

        <div className="user-selector">
          <UserCheck size={16} style={{ color: 'var(--primary)' }} />
          <select
            value={currentUserRole}
            onChange={(e) => setCurrentUserRole(e.target.value)}
          >
            <option value="ADMIN">Admin Evaluator</option>
            <option value="EVALUATOR">Peer Reviewer</option>
            <option value="AUTHOR">Student / Author</option>
          </select>
        </div>
      </div>
    </header>
  );
}
