package com.ava.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Document(collection = "reports")
public class Report {
    @Id
    private String id;
    private String documentId;
    private String filename;
    private Instant uploadedAt;
    
    private Map<String, Object> scores; // { overall: 86, originality: 89, ai: 78, citation: 92 }
    private Map<String, Integer> weights; // { originality: 40, ai: 30, citation: 30 }
    
    private List<Map<String, Object>> plagiarism;
    private List<Map<String, Object>> aiDetection;
    private List<Map<String, Object>> citations;
    private List<Map<String, Object>> evidenceList;
    
    private Map<String, Object> summary;

    public Report() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDocumentId() { return documentId; }
    public void setDocumentId(String documentId) { this.documentId = documentId; }

    public String getFilename() { return filename; }
    public void setFilename(String filename) { this.filename = filename; }

    public Instant getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(Instant uploadedAt) { this.uploadedAt = uploadedAt; }

    public Map<String, Object> getScores() { return scores; }
    public void setScores(Map<String, Object> scores) { this.scores = scores; }

    public Map<String, Integer> getWeights() { return weights; }
    public void setWeights(Map<String, Integer> weights) { this.weights = weights; }

    public List<Map<String, Object>> getPlagiarism() { return plagiarism; }
    public void setPlagiarism(List<Map<String, Object>> plagiarism) { this.plagiarism = plagiarism; }

    public List<Map<String, Object>> getAiDetection() { return aiDetection; }
    public void setAiDetection(List<Map<String, Object>> aiDetection) { this.aiDetection = aiDetection; }

    public List<Map<String, Object>> getCitations() { return citations; }
    public void setCitations(List<Map<String, Object>> citations) { this.citations = citations; }

    public List<Map<String, Object>> getEvidenceList() { return evidenceList; }
    public void setEvidenceList(List<Map<String, Object>> evidenceList) { this.evidenceList = evidenceList; }

    public Map<String, Object> getSummary() { return summary; }
    public void setSummary(Map<String, Object> summary) { this.summary = summary; }
}
