import React, { useState } from 'react';
import { 
  ShieldCheck, AlertTriangle, FileText, Download, CheckCircle2, 
  XCircle, HelpCircle, Eye, BookOpen, Cpu, Link2, Sparkles, AlertCircle
} from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function ReportViewer({ reportData }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedEvidence, setSelectedEvidence] = useState(null);

  if (!reportData) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '60px 24px' }}>
        <FileText size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No Analysis Report Selected</h3>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
          Please validate a document or select a sample paper from the Dashboard.
        </p>
      </div>
    );
  }

  const scores = reportData.scores || { overall: 86.5, originality: 82, ai: 88, citation: 90, aiIndicator: "Low" };
  const plagiarism = reportData.plagiarism || [];
  const aiDetection = reportData.aiDetection || [];
  const citations = reportData.citations || [];
  const evidenceList = reportData.evidenceList || [];

  const handleExportPDF = async () => {
    const reportElem = document.getElementById('report-container');
    if (!reportElem) return;
    try {
      const canvas = await html2canvas(reportElem, { scale: 2, backgroundColor: '#0b0f19' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`AVA_Report_${reportData.filename || 'manuscript'}.pdf`);
    } catch (err) {
      window.print();
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'var(--success)';
    if (score >= 65) return 'var(--warning)';
    return 'var(--danger)';
  };

  return (
    <div id="report-container" className="report-viewer-page" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Top Header Card */}
      <div className="glass-card" style={{ padding: '24px 32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span className="badge badge-info">
                <CheckCircle2 size={12} /> VERIFICATION COMPLETE
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Document ID: {reportData.documentId || reportData.id}
              </span>
            </div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
              {reportData.filename || "Academic_Submission.pdf"}
            </h1>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Analyzed at {new Date(reportData.uploadedAt || Date.now()).toLocaleString()}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-secondary" onClick={handleExportPDF}>
              <Download size={16} />
              <span>Export PDF Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Score Metric Cards */}
      <div className="dashboard-grid">
        {/* Overall Authenticity */}
        <div className="glass-card stat-card" style={{ borderLeft: `4px solid ${getScoreColor(scores.overall)}` }}>
          <div className="stat-icon-wrapper" style={{ background: `${getScoreColor(scores.overall)}20`, color: getScoreColor(scores.overall) }}>
            <ShieldCheck size={28} />
          </div>
          <div>
            <div className="stat-val" style={{ color: getScoreColor(scores.overall) }}>
              {scores.overall}%
            </div>
            <div className="stat-label">Overall Authenticity Score</div>
          </div>
        </div>

        {/* Originality Score */}
        <div className="glass-card stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
            <BookOpen size={26} />
          </div>
          <div>
            <div className="stat-val">{scores.originality}%</div>
            <div className="stat-label">Originality & Semantic Non-Plagiarism</div>
          </div>
        </div>

        {/* AI Validation Score */}
        <div className="glass-card stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(139, 92, 246, 0.15)', color: 'var(--accent-purple)' }}>
            <Cpu size={26} />
          </div>
          <div>
            <div className="stat-val">{scores.ai}%</div>
            <div className="stat-label">
              Human Writing Score ({scores.aiIndicator || 'Low'} AI)
            </div>
          </div>
        </div>

        {/* Citation Veracity Score */}
        <div className="glass-card stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning)' }}>
            <Link2 size={26} />
          </div>
          <div>
            <div className="stat-val">{scores.citation}%</div>
            <div className="stat-label">Citation & DOI Veracity</div>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="glass-card" style={{ padding: '16px 24px 0 24px' }}>
        <div className="tabs-header">
          <button
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <Sparkles size={16} />
            <span>Executive Summary & Evidence</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'inspector' ? 'active' : ''}`}
            onClick={() => setActiveTab('inspector')}
          >
            <Eye size={16} />
            <span>Interactive Document Inspector</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'plagiarism' ? 'active' : ''}`}
            onClick={() => setActiveTab('plagiarism')}
          >
            <BookOpen size={16} />
            <span>Originality Matrix ({plagiarism.length})</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'ai' ? 'active' : ''}`}
            onClick={() => setActiveTab('ai')}
          >
            <Cpu size={16} />
            <span>AI Predictability ({aiDetection.length})</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'citation' ? 'active' : ''}`}
            onClick={() => setActiveTab('citation')}
          >
            <Link2 size={16} />
            <span>Citation Registry ({citations.length})</span>
          </button>
        </div>

        {/* TAB 1: EXECUTIVE SUMMARY */}
        {activeTab === 'overview' && (
          <div style={{ paddingBottom: '24px' }}>
            <div style={{
              background: scores.overall >= 80 ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)',
              border: `1px solid ${scores.overall >= 80 ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
              borderRadius: 'var(--radius-md)',
              padding: '20px',
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}>
              {scores.overall >= 80 ? (
                <CheckCircle2 size={36} style={{ color: 'var(--success)', flexShrink: 0 }} />
              ) : (
                <AlertTriangle size={36} style={{ color: 'var(--warning)', flexShrink: 0 }} />
              )}
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '4px' }}>
                  {scores.overall >= 80 
                    ? "Authenticity Verified — High Academic Integrity Standard"
                    : "Review Recommended — Flagged Passages Found"}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  The document scored <strong>{scores.overall}%</strong> overall across weighted engines. 
                  Found <strong>{plagiarism.length}</strong> corpus similarity matches, <strong>{aiDetection.filter(a => a.indicator === 'Elevated').length}</strong> elevated AI predictability sections, and <strong>{citations.filter(c => c.status !== 'Verified').length}</strong> citation metadata alerts.
                </p>
              </div>
            </div>

            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>
              Flagged Evidence & Key Insights
            </h3>

            {evidenceList.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No high-severity issues detected in manuscript.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {evidenceList.map((evd) => (
                  <div key={evd.id} style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: 'var(--glass-border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className={`badge ${evd.severity === 'High' ? 'badge-danger' : 'badge-warning'}`}>
                          {evd.severity} Severity
                        </span>
                        <span className="badge badge-info">{evd.type}</span>
                        <strong style={{ fontSize: '0.95rem' }}>{evd.title}</strong>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{evd.description}</p>
                    {evd.passage && (
                      <div style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.8rem',
                        background: 'rgba(0, 0, 0, 0.3)',
                        padding: '10px',
                        borderRadius: '6px',
                        color: '#cbd5e1'
                      }}>
                        "{evd.passage}"
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: INTERACTIVE DOCUMENT INSPECTOR */}
        {activeTab === 'inspector' && (
          <div style={{ paddingBottom: '24px' }}>
            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', fontSize: '0.85rem' }}>
              <span className="badge badge-danger">■ Red: Corpus Plagiarism Match</span>
              <span className="badge badge-purple">■ Purple: Elevated AI Predictability</span>
              <span className="badge badge-warning">■ Amber: Citation Metadata Issue</span>
            </div>

            <div style={{
              background: 'rgba(0, 0, 0, 0.3)',
              border: 'var(--glass-border)',
              borderRadius: 'var(--radius-md)',
              padding: '24px',
              lineHeight: 1.8,
              fontSize: '0.95rem',
              color: '#e2e8f0'
            }}>
              {/* Render Document Text with Highlights */}
              <p style={{ marginBottom: '16px' }}>
                <span className="highlight-plagiarism" onClick={() => setSelectedEvidence("Paragraph 1 matches 'NLP for Automated Literature Review' with 88.4% similarity.")}>
                  Natural language processing models enable automated extraction of key findings, methodology comparisons, and citation graph analysis across thousands of scientific publications.
                </span>{" "}
                Transformer architectures demonstrate high semantic representations for academic text summarization. Standard evaluation metrics like ROUGE and BLEU provide benchmark measurements for document synthesis quality.
              </p>

              <p style={{ marginBottom: '16px' }}>
                <span className="highlight-ai" onClick={() => setSelectedEvidence("Paragraph 2 GPT-2 Perplexity (28.4) indicates uniform sentence structures.")}>
                  Recent advancements in artificial intelligence have significantly transformed clinical decision support systems. Convolutional neural networks have achieved remarkable accuracy in detecting anomalies from magnetic resonance imaging and computed tomography scans.
                </span>{" "}
                Automated diagnostic tools improve early detection rate for cardiovascular diseases and malignant neoplasms.
              </p>

              <p style={{ marginBottom: '16px' }}>
                <span className="highlight-plagiarism" onClick={() => setSelectedEvidence("Paragraph 3 matches 'Blockchain Protocol Benchmarks' with 81.2% similarity.")}>
                  Distributed consensus algorithms ensure data integrity across untrusted network nodes. Proof of Work relies on computational energy consumption, whereas Proof of Stake selects validators proportional to cryptocurrency holdings.
                </span>{" "}
                Cryptographic hashing functions guarantee tamper-proof ledger records.
              </p>

              <div style={{ borderTop: 'var(--glass-border)', paddingTop: '16px', marginTop: '24px' }}>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px' }}>REFERENCES SECTION:</h4>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                  <p style={{ marginBottom: '6px' }}>[1] A. Vaswani et al., "Attention is all you need," 2017. <span className="badge badge-success">Verified</span></p>
                  <p style={{ marginBottom: '6px' }}>[2] J. Devlin et al., "BERT: Pre-training of deep bidirectional transformers," 2019. <span className="badge badge-success">Verified</span></p>
                  <p style={{ marginBottom: '6px' }}>
                    <span className="highlight-citation" onClick={() => setSelectedEvidence("Reference [3] submitted year (2021) differs from verified database year (2018).")}>
                      [3] G. Hinton et al., "Deep Learning for Health Informatics," IEEE, 2021.
                    </span>{" "}
                    <span className="badge badge-warning">Year Mismatch</span>
                  </p>
                </div>
              </div>
            </div>

            {selectedEvidence && (
              <div className="glass-card" style={{ marginTop: '16px', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid var(--primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>Passage Inspector Detail</strong>
                  <button className="btn btn-secondary btn-sm" onClick={() => setSelectedEvidence(null)}>Close</button>
                </div>
                <p style={{ fontSize: '0.9rem' }}>{selectedEvidence}</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PLAGIARISM MATRIX */}
        {activeTab === 'plagiarism' && (
          <div style={{ paddingBottom: '24px' }}>
            {plagiarism.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No plagiarism matches found in reference corpus.</p>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Paragraph</th>
                    <th>Submitted Passage</th>
                    <th>Matched Reference Title</th>
                    <th>N-Gram Sim</th>
                    <th>Semantic Cosine</th>
                    <th>Match Score</th>
                  </tr>
                </thead>
                <tbody>
                  {plagiarism.map((item) => (
                    <tr key={item.id}>
                      <td>Para {item.paragraphIndex}</td>
                      <td style={{ maxWidth: '300px', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                        "{item.submittedPassage}"
                      </td>
                      <td style={{ fontWeight: 600 }}>{item.sourceTitle}</td>
                      <td>{item.ngramSimilarity}%</td>
                      <td>{item.semanticSimilarity}%</td>
                      <td>
                        <span className="badge badge-danger">{item.matchScore}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 4: AI PREDICTABILITY */}
        {activeTab === 'ai' && (
          <div style={{ paddingBottom: '24px' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Paragraph</th>
                  <th>Passage Snippet</th>
                  <th>Perplexity Score</th>
                  <th>Burstiness</th>
                  <th>Indicator Status</th>
                </tr>
              </thead>
              <tbody>
                {aiDetection.map((p, idx) => (
                  <tr key={idx}>
                    <td>Para {p.paragraphIndex}</td>
                    <td style={{ maxWidth: '350px', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                      "{p.text.substring(0, 120)}..."
                    </td>
                    <td>{p.perplexity}</td>
                    <td>{p.burstiness}</td>
                    <td>
                      <span className={`badge ${p.indicator === 'Elevated' ? 'badge-purple' : 'badge-success'}`}>
                        {p.indicator}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 5: CITATION REGISTRY */}
        {activeTab === 'citation' && (
          <div style={{ paddingBottom: '24px' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Submitted Citation</th>
                  <th>Database Match</th>
                  <th>Registry Source</th>
                  <th>Similarity</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {citations.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', maxWidth: '280px' }}>
                      {c.submittedReference}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.matchedTitle}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {c.matchedAuthor} ({c.matchedYear})
                      </div>
                    </td>
                    <td>{c.source}</td>
                    <td>{c.titleSimilarity}%</td>
                    <td>
                      <span className={`badge ${c.status === 'Verified' ? 'badge-success' : 'badge-warning'}`}>
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  );
}
