import React, { useState, useEffect } from 'react';
import { updateWeights } from '../services/api';
import { Sliders, Save, CheckCircle2, RotateCcw, AlertCircle, BookOpen, Cpu, Link2 } from 'lucide-react';

export default function WeightConfigurator({ weights, setWeights }) {
  const [orig, setOrig] = useState(weights.originality || 40);
  const [ai, setAi] = useState(weights.ai || 30);
  const [cit, setCit] = useState(weights.citation || 30);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setOrig(weights.originality || 40);
    setAi(weights.ai || 30);
    setCit(weights.citation || 30);
  }, [weights]);

  const total = orig + ai + cit;
  const isValid = total === 100;

  const handleSave = async () => {
    if (!isValid) {
      alert("Total weight must sum exactly to 100%. Current total: " + total + "%");
      return;
    }

    const updated = {
      originalityWeight: orig,
      aiWeight: ai,
      citationWeight: cit,
      originality: orig,
      ai: ai,
      citation: cit
    };

    await updateWeights(updated);
    setWeights(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const applyPreset = (presetOrig, presetAi, presetCit) => {
    setOrig(presetOrig);
    setAi(presetAi);
    setCit(presetCit);
  };

  return (
    <div className="weight-config-page" style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
            <Sliders size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Scoring Algorithm & Weights Configurator</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Customize how AVA calculates the overall Authenticity Score across the 3 core verification engines.
            </p>
          </div>
        </div>
      </div>

      {/* Preset Profiles */}
      <div className="glass-card">
        <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px' }}>Quick Preset Profiles:</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={() => applyPreset(40, 30, 30)}>
            Standard Balanced (40-30-30)
          </button>
          <button className="btn btn-secondary" onClick={() => applyPreset(60, 20, 20)}>
            Heavy Originality (60-20-20)
          </button>
          <button className="btn btn-secondary" onClick={() => applyPreset(30, 20, 50)}>
            Strict Citation (30-20-50)
          </button>
        </div>
      </div>

      {/* Sliders Container */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Slider 1: Originality */}
        <div className="slider-item">
          <div className="slider-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
              <BookOpen size={18} style={{ color: 'var(--primary)' }} />
              Originality & Semantic Non-Plagiarism Weight
            </span>
            <span className="badge badge-info" style={{ fontSize: '0.9rem' }}>{orig}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={orig}
            onChange={(e) => setOrig(parseInt(e.target.value))}
          />
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Evaluates Jaccard N-gram overlap and SentenceTransformer embedding cosine distances against reference corpus documents.
          </p>
        </div>

        {/* Slider 2: AI Indicator */}
        <div className="slider-item">
          <div className="slider-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
              <Cpu size={18} style={{ color: 'var(--accent-purple)' }} />
              AI Content Indicator Weight
            </span>
            <span className="badge badge-purple" style={{ fontSize: '0.9rem' }}>{ai}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={ai}
            onChange={(e) => setAi(parseInt(e.target.value))}
          />
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Evaluates statistical language predictability using GPT-2 perplexity and sentence-length burstiness variance.
          </p>
        </div>

        {/* Slider 3: Citation Veracity */}
        <div className="slider-item">
          <div className="slider-header">
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
              <Link2 size={18} style={{ color: 'var(--warning)' }} />
              Citation & DOI Registry Veracity Weight
            </span>
            <span className="badge badge-warning" style={{ fontSize: '0.9rem' }}>{cit}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={cit}
            onChange={(e) => setCit(parseInt(e.target.value))}
          />
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Verifies IEEE citation metadata, titles, authors, and years against Crossref and Semantic Scholar public publication APIs.
          </p>
        </div>

        {/* Total Sum indicator */}
        <div style={{
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          padding: '16px',
          borderRadius: 'var(--radius-sm)',
          background: isValid ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          border: `1px solid ${isValid ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isValid ? (
              <CheckCircle2 size={20} style={{ color: 'var(--success)' }} />
            ) : (
              <AlertCircle size={20} style={{ color: 'var(--danger)' }} />
            )}
            <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>
              {isValid ? "Weights configuration is valid (Total = 100%)" : `Total weight must equal 100% (Current sum: ${total}%)`}
            </span>
          </div>
          <button
            className="btn btn-primary"
            disabled={!isValid}
            onClick={handleSave}
          >
            <Save size={16} />
            <span>Save Configuration</span>
          </button>
        </div>

        {savedSuccess && (
          <div style={{ color: 'var(--success)', fontSize: '0.9rem', textAlign: 'center', fontWeight: 600 }}>
            ✓ Engine weights updated successfully!
          </div>
        )}

      </div>

    </div>
  );
}
