import React, { useState } from 'react';
import { uploadAndAnalyzeDocument, SAMPLE_DOCUMENTS } from '../services/api';
import { UploadCloud, FileText, Sparkles, CheckCircle2, Sliders, PlayCircle, Loader2 } from 'lucide-react';

export default function DocumentUpload({ onAnalysisComplete, weights }) {
  const [file, setFile] = useState(null);
  const [rawText, setRawText] = useState('');
  const [selectedSample, setSelectedSample] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);

  const steps = [
    "Parsing document structure & extracting text...",
    "Running N-Gram & Embedding Cosine Plagiarism Check...",
    "Calculating Perplexity & Sentence Burstiness (AI Indicator)...",
    "Querying Crossref & Semantic Scholar for Citation DOIs...",
    "Compiling evidence & calculating weighted authenticity score..."
  ];

  const handleFileDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      setSelectedSample(null);
    }
  };

  const handleSampleClick = (sample) => {
    setSelectedSample(sample);
    setRawText(sample.text);
    setFile(null);
  };

  const handleStartAnalysis = async () => {
    if (!file && !rawText.strip && !selectedSample) {
      alert("Please upload a file, enter text, or select a sample document.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisStep(0);

    // Simulate multi-step progress bar for smooth feedback UX
    const interval = setInterval(() => {
      setAnalysisStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        clearInterval(interval);
        return prev;
      });
    }, 600);

    try {
      const textToAnalyze = file ? '' : rawText || selectedSample?.text || '';
      const filenameToUse = file ? file.name : selectedSample ? selectedSample.filename : "Academic_Submission.pdf";
      
      const report = await uploadAndAnalyzeDocument(file, textToAnalyze, weights);
      report.filename = filenameToUse;
      
      setTimeout(() => {
        clearInterval(interval);
        setIsAnalyzing(false);
        onAnalysisComplete(report);
      }, 3000);
    } catch (err) {
      clearInterval(interval);
      setIsAnalyzing(false);
      alert("Error carrying out document analysis: " + err.message);
    }
  };

  return (
    <div className="upload-page" style={{ maxWidth: '900px', margin: '0 auto' }}>
      
      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
            <UploadCloud size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Upload Academic Document</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Accepts PDF, DOCX, or TXT manuscripts for multi-engine verification.
            </p>
          </div>
        </div>
      </div>

      {isAnalyzing ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px 32px' }}>
          <div style={{ margin: '0 auto 24px', position: 'relative', width: '80px', height: '80px' }}>
            <Loader2 size={80} style={{ color: 'var(--primary)', animation: 'spin 1.5s linear infinite' }} />
          </div>

          <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '12px' }}>
            Analyzing Academic Manuscript...
          </h3>

          <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.95rem', marginBottom: '24px' }}>
            {steps[analysisStep]}
          </div>

          {/* Progress bar */}
          <div style={{
            width: '100%',
            maxWidth: '500px',
            height: '8px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '4px',
            margin: '0 auto',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${((analysisStep + 1) / steps.length) * 100}%`,
              height: '100%',
              background: 'linear-gradient(90deg, var(--primary), var(--accent-purple))',
              transition: 'width 0.4s ease'
            }}></div>
          </div>
        </div>
      ) : (
        <>
          {/* Main Upload Box */}
          <div className="glass-card" style={{ marginBottom: '24px' }}>
            <div
              className={`dropzone ${file ? 'active' : ''}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleFileDrop}
              onClick={() => document.getElementById('file-input').click()}
            >
              <input
                id="file-input"
                type="file"
                accept=".pdf,.docx,.txt"
                style={{ display: 'none' }}
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setFile(e.target.files[0]);
                    setSelectedSample(null);
                  }
                }}
              />

              <div className="dropzone-icon">
                <FileText size={32} />
              </div>

              {file ? (
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--success)' }}>
                    File Selected: {file.name}
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    {(file.size / 1024).toFixed(1)} KB • Click or drag to replace file
                  </p>
                </div>
              ) : selectedSample ? (
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)' }}>
                    Selected Sample: {selectedSample.filename}
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    {selectedSample.title}
                  </p>
                </div>
              ) : (
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px' }}>
                    Drag & Drop your manuscript file here
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Supports PDF, DOCX, and TXT files up to 10MB
                  </p>
                  <button className="btn btn-secondary btn-sm" style={{ marginTop: '16px' }} onClick={(e) => e.stopPropagation()}>
                    Browse Files
                  </button>
                </div>
              )}
            </div>

            {/* Direct Text Paste Option */}
            <div style={{ marginTop: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-secondary)' }}>
                Or Paste Document Text Directly:
              </label>
              <textarea
                value={rawText}
                onChange={(e) => {
                  setRawText(e.target.value);
                  if (e.target.value) {
                    setFile(null);
                    setSelectedSample(null);
                  }
                }}
                placeholder="Paste abstract, introduction, body paragraphs, and references..."
                rows={5}
                style={{
                  width: '100%',
                  background: 'rgba(0, 0, 0, 0.2)',
                  border: 'var(--glass-border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '12px',
                  color: 'white',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>
          </div>

          {/* Quick Select Benchmark Sample Papers */}
          <div className="glass-card" style={{ marginBottom: '24px' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={16} style={{ color: 'var(--primary)' }} />
              Or Select Benchmark Sample Paper:
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              {SAMPLE_DOCUMENTS.map((sample) => (
                <div
                  key={sample.id}
                  onClick={() => handleSampleClick(sample)}
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-sm)',
                    background: selectedSample?.id === sample.id ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                    border: selectedSample?.id === sample.id ? '1px solid var(--primary)' : 'var(--glass-border)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{sample.filename}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>{sample.title}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Scoring Weight Configuration Summary */}
          <div className="glass-card" style={{ marginBottom: '24px', background: 'rgba(99, 102, 241, 0.05)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sliders size={18} style={{ color: 'var(--primary)' }} />
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Engine Weight Profile:</span>
              </div>
              <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem', fontWeight: 700 }}>
                <span>Originality: <strong style={{ color: 'var(--primary)' }}>{weights.originality}%</strong></span>
                <span>AI Indicator: <strong style={{ color: 'var(--accent-purple)' }}>{weights.ai}%</strong></span>
                <span>Citation: <strong style={{ color: 'var(--warning)' }}>{weights.citation}%</strong></span>
              </div>
            </div>
          </div>

          {/* Launch Button */}
          <button
            className="btn btn-primary"
            onClick={handleStartAnalysis}
            style={{ width: '100%', padding: '16px', fontSize: '1.05rem', justifyContent: 'center' }}
          >
            <PlayCircle size={20} />
            <span>Run Multi-Engine Authenticity Validation</span>
          </button>
        </>
      )}

    </div>
  );
}
