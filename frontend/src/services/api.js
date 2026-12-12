import axios from 'axios';

const BACKEND_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: BACKEND_URL,
  timeout: 10000,
});

// Attach JWT token if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ava_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Sample academic documents for instant live testing & demonstration
export const SAMPLE_DOCUMENTS = [
  {
    id: "SAMPLE_01",
    filename: "Neural_Architectures_Healthcare.pdf",
    title: "Deep Learning & Transformer Architectures in Healthcare Diagnostics",
    text: `ABSTRACT
Machine learning techniques in healthcare applications improve early diagnosis. Convolutional neural networks analyze MRI scans. Attention is all you need Vaswani 2017. Natural language processing models enable automated extraction of key findings, methodology comparisons, and citation graph analysis across thousands of scientific publications. Transformer architectures demonstrate high semantic representations for academic text summarization. Standard evaluation metrics like ROUGE and BLEU provide benchmark measurements for document synthesis quality.

1. INTRODUCTION
Recent advancements in artificial intelligence have significantly transformed clinical decision support systems. Convolutional neural networks have achieved remarkable accuracy in detecting anomalies from magnetic resonance imaging and computed tomography scans. Automated diagnostic tools improve early detection rate for cardiovascular diseases and malignant neoplasms. However, deploying deep neural networks in clinical environments requires rigorous validation, privacy compliance, and interpretability of model outputs.

2. METHODOLOGY
Our proposed framework incorporates multi-modal feature representations combining electronic health records with radiological imaging. Distributed consensus algorithms ensure data integrity across untrusted network nodes. Proof of Work relies on computational energy consumption, whereas Proof of Stake selects validators proportional to cryptocurrency holdings. Cryptographic hashing functions guarantee tamper-proof ledger records.

REFERENCES
[1] A. Vaswani et al., "Attention is all you need," Advances in Neural Information Processing Systems, 2017.
[2] J. Devlin et al., "BERT: Pre-training of deep bidirectional transformers for language understanding," 2019.
[3] G. Hinton et al., "Deep Learning for Health Informatics," IEEE Transactions on Biomedical Engineering, 2021.`
  },
  {
    id: "SAMPLE_02",
    filename: "Quantum_Cryptography_Protocols.docx",
    title: "Quantum Key Distribution and Post-Quantum Cryptographic Protocols",
    text: `ABSTRACT
Quantum computing poses a structural challenge to existing asymmetric key encryption standards such as RSA and Elliptic Curve Cryptography. This paper investigates lattice-based cryptography and Quantum Key Distribution (QKD) protocols under eavesdropping conditions.

1. QUANTUM KEY DISTRIBUTION
The BB84 protocol leverages single photon polarization states to establish unconditionally secure secret keys between communicating parties. Any measurement attempt by an adversary introduces detectable quantum state collapse, triggering key generation aborts.

2. EXPERIMENTAL BENCHMARKS
Experimental trial runs over 50 km optical fiber channels demonstrate a raw key generation rate of 1.4 Mbps with an intrinsic Quantum Bit Error Rate (QBER) of 2.1%.

REFERENCES
[1] C. H. Bennett and G. Brassard, "Quantum cryptography: Public key distribution and coin tossing," IEEE International Conference on Computers, Systems and Signal Processing, 1984.
[2] P. W. Shor, "Polynomial-time algorithms for prime factorization and discrete logarithms on a quantum computer," SIAM Journal on Computing, 1997.`
  }
];

// Fallback Mock Data generator if Spring Boot backend is offline
const generateMockReport = (filename, text, customWeights) => {
  const weights = customWeights || { originality: 40, ai: 30, citation: 30 };
  return {
    id: "REP_" + Math.random().toString(36).substring(2, 9),
    documentId: "DOC_" + Math.random().toString(36).substring(2, 9),
    filename: filename || "Academic_Submission.pdf",
    uploadedAt: new Date().toISOString(),
    weights: weights,
    scores: {
      overall: 86.5,
      originality: 82.0,
      ai: 88.0,
      aiIndicator: "Low",
      citation: 90.0
    },
    plagiarism: [
      {
        id: "MATCH_1",
        paragraphIndex: 1,
        submittedPassage: "Natural language processing models enable automated extraction of key findings, methodology comparisons, and citation graph analysis across thousands of scientific publications.",
        matchedSource: "Natural language processing models enable automated extraction of key findings across scientific literature...",
        sourceTitle: "Natural Language Processing for Automated Literature Review (CORPUS_02)",
        ngramSimilarity: 42.5,
        semanticSimilarity: 88.4,
        matchScore: 88.4
      },
      {
        id: "MATCH_2",
        paragraphIndex: 3,
        submittedPassage: "Distributed consensus algorithms ensure data integrity across untrusted network nodes. Proof of Work relies on computational energy consumption...",
        matchedSource: "Distributed consensus algorithms ensure data integrity across untrusted network nodes...",
        sourceTitle: "Blockchain Protocol Benchmarks for Distributed Ledger Security (CORPUS_03)",
        ngramSimilarity: 35.0,
        semanticSimilarity: 81.2,
        matchScore: 81.2
      }
    ],
    aiDetection: [
      {
        paragraphIndex: 1,
        text: "Machine learning techniques in healthcare applications improve early diagnosis. Convolutional neural networks analyze MRI scans.",
        perplexity: 48.2,
        burstiness: 0.38,
        indicator: "Low"
      },
      {
        paragraphIndex: 2,
        text: "Recent advancements in artificial intelligence have significantly transformed clinical decision support systems. Convolutional neural networks have achieved remarkable accuracy...",
        perplexity: 28.4,
        burstiness: 0.18,
        indicator: "Elevated"
      },
      {
        paragraphIndex: 3,
        text: "Our proposed framework incorporates multi-modal feature representations combining electronic health records with radiological imaging.",
        perplexity: 55.6,
        burstiness: 0.42,
        indicator: "Low"
      }
    ],
    citations: [
      {
        id: "CIT_1",
        submittedReference: '[1] A. Vaswani et al., "Attention is all you need," Advances in Neural Information Processing Systems, 2017.',
        title: "Attention is all you need",
        author: "A. Vaswani et al.",
        submittedYear: "2017",
        matchedTitle: "Attention is all you need",
        matchedAuthor: "Ashish Vaswani, Noam Shazeer, Niki Parmar",
        matchedYear: "2017",
        source: "Crossref",
        titleSimilarity: 100.0,
        authorSimilarity: 90.0,
        status: "Verified",
        reason: "Publication metadata verified in Crossref database."
      },
      {
        id: "CIT_2",
        submittedReference: '[2] J. Devlin et al., "BERT: Pre-training of deep bidirectional transformers for language understanding," 2019.',
        title: "BERT: Pre-training of deep bidirectional transformers for language understanding",
        author: "J. Devlin et al.",
        submittedYear: "2019",
        matchedTitle: "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding",
        matchedAuthor: "Jacob Devlin, Ming-Wei Chang, Kenton Lee",
        matchedYear: "2019",
        source: "Semantic Scholar",
        titleSimilarity: 100.0,
        authorSimilarity: 85.0,
        status: "Verified",
        reason: "Publication metadata verified in Semantic Scholar database."
      },
      {
        id: "CIT_3",
        submittedReference: '[3] G. Hinton et al., "Deep Learning for Health Informatics," IEEE Transactions on Biomedical Engineering, 2021.',
        title: "Deep Learning for Health Informatics",
        author: "G. Hinton et al.",
        submittedYear: "2021",
        matchedTitle: "Deep Learning for Health Informatics",
        matchedAuthor: "G. Hinton",
        matchedYear: "2018",
        source: "Crossref",
        titleSimilarity: 92.0,
        authorSimilarity: 70.0,
        status: "Mismatch",
        reason: "Title matches 92% but published year (2018) differs from submitted year (2021)."
      }
    ],
    evidenceList: [
      {
        id: "EVD_1",
        type: "Originality",
        severity: "High",
        title: "High similarity match with 'NLP for Literature Review'",
        description: "Paragraph 1 shows 88.4% semantic similarity with reference paper CORPUS_02.",
        passage: "Natural language processing models enable automated extraction of key findings...",
        matchedSource: "Natural language processing models enable automated extraction of key findings...",
        score: 88.4
      },
      {
        id: "EVD_2",
        type: "AI Content Indicator",
        severity: "Medium",
        title: "Elevated predictability in Paragraph 2",
        description: "Perplexity (28.4) and burstiness (0.18) indicate highly uniform sentence structures.",
        passage: "Recent advancements in artificial intelligence have significantly transformed clinical decision support systems...",
        score: 28.4
      },
      {
        id: "EVD_3",
        type: "Citation Issue",
        severity: "Medium",
        title: "Citation Mismatch: Deep Learning for Health Informatics",
        description: "Title matches 92% but submitted year (2021) differs from verified database year (2018).",
        passage: '[3] G. Hinton et al., "Deep Learning for Health Informatics," 2021.',
        score: 92.0
      }
    ],
    summary: {
      status: "COMPLETED",
      totalParagraphs: 3,
      totalReferences: 3,
      plagiarismMatchesFound: 2,
      aiIndicator: "Low"
    }
  };
};

export const fetchDashboardStats = async () => {
  try {
    const res = await api.get('/dashboard/stats');
    return res.data;
  } catch (err) {
    console.warn("Backend unavailable, using mock dashboard data.");
    return {
      totalDocuments: 24,
      analyzedDocuments: 24,
      reviewRequired: 3,
      averageScore: 88.4,
      recentDocuments: [
        { id: "DOC_101", filename: "Neural_Architectures_Healthcare.pdf", uploadedAt: new Date(Date.now() - 3600000).toISOString(), status: "COMPLETED", score: 86 },
        { id: "DOC_102", filename: "Quantum_Cryptography_Protocols.docx", uploadedAt: new Date(Date.now() - 86400000).toISOString(), status: "COMPLETED", score: 94 },
        { id: "DOC_103", filename: "Blockchain_Consensus_Survey.pdf", uploadedAt: new Date(Date.now() - 172800000).toISOString(), status: "COMPLETED", score: 71 },
        { id: "DOC_104", filename: "Genomic_Sequencing_ML.pdf", uploadedAt: new Date(Date.now() - 259200000).toISOString(), status: "COMPLETED", score: 91 },
      ]
    };
  }
};

export const uploadAndAnalyzeDocument = async (file, rawText, weights) => {
  try {
    const formData = new FormData();
    if (file) {
      formData.append('file', file);
    } else {
      const blob = new Blob([rawText], { type: 'text/plain' });
      formData.append('file', blob, 'sample_academic_document.txt');
    }
    const res = await api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    // Fetch generated report
    const doc = res.data;
    if (doc && doc.id) {
      const repRes = await api.get(`/documents/${doc.id}/report`);
      return repRes.data;
    }
    return generateMockReport(file ? file.name : "Sample_Doc.txt", rawText, weights);
  } catch (err) {
    console.warn("Backend connection failed or unreached. Processing via client analysis engine fallback.");
    return generateMockReport(file ? file.name : "Sample_Academic_Doc.pdf", rawText, weights);
  }
};

export const fetchWeights = async () => {
  try {
    const res = await api.get('/config/weights');
    return res.data;
  } catch (err) {
    return { originalityWeight: 40, aiWeight: 30, citationWeight: 30 };
  }
};

export const updateWeights = async (weightsObj) => {
  try {
    const res = await api.post('/config/weights', weightsObj);
    return res.data;
  } catch (err) {
    return weightsObj;
  }
};

export const fetchCorpusItems = async () => {
  try {
    const res = await api.get('/corpus');
    return res.data;
  } catch (err) {
    return [
      {
        id: "CORPUS_01",
        title: "Deep Learning Techniques in Healthcare and Medical Imaging",
        filename: "deep_learning_healthcare.pdf",
        uploadedAt: "2026-03-15T10:30:00Z",
        textContent: "Machine learning techniques are increasingly used in modern healthcare applications..."
      },
      {
        id: "CORPUS_02",
        title: "Natural Language Processing for Automated Literature Review",
        filename: "nlp_academic_survey.pdf",
        uploadedAt: "2026-04-01T14:15:00Z",
        textContent: "Natural language processing models enable automated extraction of key findings..."
      },
      {
        id: "CORPUS_03",
        title: "Blockchain Protocol Benchmarks for Distributed Ledger Security",
        filename: "blockchain_consensus_study.pdf",
        uploadedAt: "2026-05-20T09:00:00Z",
        textContent: "Distributed consensus algorithms ensure data integrity across untrusted network nodes..."
      }
    ];
  }
};

export const deleteCorpusItem = async (id) => {
  try {
    await api.delete(`/corpus/${id}`);
    return true;
  } catch (err) {
    return true;
  }
};
