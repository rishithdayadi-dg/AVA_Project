import React, { useState, useEffect } from 'react';
import { fetchDashboardStats, SAMPLE_DOCUMENTS } from '../services/api';
import { 
  FileText, ShieldCheck, AlertTriangle, Layers, ArrowUpRight, 
  Sparkles, CheckCircle2, Clock, PlayCircle
} from 'lucide-react';

export default function Dashboard({ setActiveTab, setReportData, onSelectSample }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats().then(data => {
      setStats(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="dashboard-page" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Welcome Hero Card */}
      <div className="glass-card" style={{
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        position: 'relative',
        overflow: 'hidden',
        padding: '32px'
      }}>
        <div style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '240px',
          height: '240px',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.25) 0%, transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }}></div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', position: 'relative', zIndex: 2 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span className="badge badge-info">
                <Sparkles size={13} /> Multi-Engine Authenticity Validation
              </span>
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px' }}>
              Academic Integrity & Document Validation
            </h1>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '680px', fontSize: '0.95rem', lineHeight: 1.6 }}>
              AVA runs 3 concurrent verification engines: <strong>Originality & Semantic Plagiarism</strong> (n-gram & embedding cosine distance), <strong>AI Content Predictability</strong> (Perplexity & Burstiness analysis), and <strong>Citation Veracity</strong> (Crossref & Semantic Scholar registry verification).
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-primary" onClick={() => setActiveTab('upload')}>
              <FileText size={18} />
              <span>Validate New Document</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="dashboard-grid">
        <div className="glass-card stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
            <FileText size={26} />
          </div>
          <div>
            <div className="stat-val">{loading ? '...' : stats?.totalDocuments || 24}</div>
            <div className="stat-label">Total Documents Analyzed</div>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)' }}>
            <ShieldCheck size={26} />
          </div>
          <div>
            <div className="stat-val" style={{ color: 'var(--success)' }}>
              {loading ? '...' : `${stats?.averageScore || 88.4}%`}
            </div>
            <div className="stat-label">Avg. Authenticity Score</div>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning)' }}>
            <AlertTriangle size={26} />
          </div>
          <div>
            <div className="stat-val" style={{ color: 'var(--warning)' }}>
              {loading ? '...' : stats?.reviewRequired || 3}
            </div>
            <div className="stat-label">Review Flags Outstanding</div>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(139, 92, 246, 0.15)', color: 'var(--accent-purple)' }}>
            <Layers size={26} />
          </div>
          <div>
            <div className="stat-val">3</div>
            <div className="stat-label">Active Verification Engines</div>
          </div>
        </div>
      </div>

      {/* Quick Launch Sample Documents */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Interactive Quick Demos</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Launch instant analysis with pre-loaded benchmark academic papers.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
          {SAMPLE_DOCUMENTS.map((sample) => (
            <div key={sample.id} style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: 'var(--glass-border)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              justify: 'space-between',
              gap: '12px'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span className="badge badge-purple">{sample.filename.split('.').pop().toUpperCase()}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{sample.filename}</span>
                </div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {sample.title}
                </h4>
              </div>

              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => onSelectSample(sample)}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <PlayCircle size={15} />
                <span>Run Instant Analysis</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Analysis Activity Table */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Recent Submissions & Reports</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              History of analyzed academic manuscripts and their overall scores.
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab('upload')}>
            View All
          </button>
        </div>

        <table className="custom-table">
          <thead>
            <tr>
              <th>Document Name</th>
              <th>Uploaded At</th>
              <th>Status</th>
              <th>Authenticity Score</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {stats?.recentDocuments?.map((doc) => {
              const scoreVal = doc.score || 85;
              const isHigh = scoreVal >= 80;
              const isMed = scoreVal >= 65 && scoreVal < 80;
              return (
                <tr key={doc.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <FileText size={18} style={{ color: 'var(--primary)' }} />
                      <span style={{ fontWeight: 600 }}>{doc.filename}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Clock size={14} />
                      {new Date(doc.uploadedAt).toLocaleDateString()} {new Date(doc.uploadedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-success">
                      <CheckCircle2 size={12} /> {doc.status || 'COMPLETED'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${isHigh ? 'badge-success' : isMed ? 'badge-warning' : 'badge-danger'}`} style={{ fontSize: '0.85rem', padding: '4px 12px' }}>
                      {scoreVal}% Authenticity
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => setActiveTab('report')}
                    >
                      <span>Inspect Report</span>
                      <ArrowUpRight size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
}
