import React, { useState, useEffect } from 'react';
import { fetchCorpusItems, deleteCorpusItem } from '../services/api';
import { Database, Plus, Trash2, FileText, UploadCloud, Search, CheckCircle2 } from 'lucide-react';

export default function CorpusManager() {
  const [corpus, setCorpus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadCorpus = async () => {
    setLoading(true);
    const data = await fetchCorpusItems();
    setCorpus(data);
    setLoading(false);
  };

  useEffect(() => {
    loadCorpus();
  }, []);

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to remove this paper from the reference corpus?")) {
      await deleteCorpusItem(id);
      setCorpus(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleUploadNewCorpus = (e) => {
    e.preventDefault();
    if (!title || !file) {
      alert("Please enter a paper title and attach a document file.");
      return;
    }
    const newItem = {
      id: "CORPUS_" + Math.random().toString(36).substring(2, 7),
      title: title,
      filename: file.name,
      uploadedAt: new Date().toISOString(),
      textContent: "Sample text content for " + title
    };
    setCorpus(prev => [newItem, ...prev]);
    setShowAddModal(false);
    setTitle('');
    setFile(null);
  };

  const filtered = corpus.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="corpus-page" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div className="glass-card" style={{ padding: '24px 32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span className="badge badge-purple">
                <Database size={13} /> PLAGIARISM REFERENCE LIBRARY
              </span>
            </div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
              Academic Reference Corpus
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
              Manage benchmark manuscripts, journal papers, and student archives used for semantic plagiarism and N-gram similarity checks.
            </p>
          </div>

          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={18} />
            <span>Add Reference Paper</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="glass-card" style={{ padding: '16px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(0,0,0,0.2)', padding: '10px 16px', borderRadius: 'var(--radius-sm)', border: 'var(--glass-border)' }}>
          <Search size={18} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search reference library by paper title or filename..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'white',
              width: '100%',
              fontSize: '0.9rem',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Corpus Table */}
      <div className="glass-card">
        {loading ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '32px' }}>Loading corpus library...</p>
        ) : filtered.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '32px' }}>No reference papers found.</p>
        ) : (
          <table className="custom-table">
            <thead>
              <tr>
                <th>Paper Title</th>
                <th>Filename</th>
                <th>Added Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <FileText size={18} style={{ color: 'var(--accent-purple)' }} />
                      <div>
                        <strong style={{ fontSize: '0.95rem' }}>{item.title}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {item.id}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>{item.filename}</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    {new Date(item.uploadedAt || Date.now()).toLocaleDateString()}
                  </td>
                  <td>
                    <span className="badge badge-success">
                      <CheckCircle2 size={12} /> INDEXED
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(item.id)}
                    >
                      <Trash2 size={14} />
                      <span>Remove</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Upload Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', padding: '32px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '16px' }}>Add Paper to Reference Corpus</h3>
            <form onSubmit={handleUploadNewCorpus} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Paper Title / Publication Name:
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Deep Learning Benchmarks 2026"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(0,0,0,0.3)',
                    border: 'var(--glass-border)',
                    color: 'white',
                    fontSize: '0.9rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Document File (PDF / DOCX / TXT):
                </label>
                <input
                  type="file"
                  required
                  accept=".pdf,.docx,.txt"
                  onChange={(e) => setFile(e.target.files[0])}
                  style={{ color: 'var(--text-secondary)' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '12px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <UploadCloud size={16} />
                  <span>Index into Corpus</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
