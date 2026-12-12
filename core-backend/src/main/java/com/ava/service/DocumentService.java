package com.ava.service;

import com.ava.client.AnalysisClient;
import com.ava.model.CorpusItem;
import com.ava.model.DocumentEntity;
import com.ava.model.Report;
import com.ava.model.ScoringConfig;
import com.ava.repository.DocumentRepository;
import com.ava.repository.ReportRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;

@Service
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final ReportRepository reportRepository;
    private final ConfigService configService;
    private final CorpusService corpusService;
    private final AnalysisClient analysisClient;

    public DocumentService(DocumentRepository documentRepository,
                           ReportRepository reportRepository,
                           ConfigService configService,
                           CorpusService corpusService,
                           AnalysisClient analysisClient) {
        this.documentRepository = documentRepository;
        this.reportRepository = reportRepository;
        this.configService = configService;
        this.corpusService = corpusService;
        this.analysisClient = analysisClient;
    }

    public List<DocumentEntity> getDocumentsForUser(String userId, String role) {
        if ("ADMIN".equals(role) || "EVALUATOR".equals(role)) {
            return documentRepository.findAllByOrderByUploadedAtDesc();
        }
        return documentRepository.findByUserIdOrderByUploadedAtDesc(userId);
    }

    public Optional<DocumentEntity> getDocumentById(String id) {
        return documentRepository.findById(id);
    }

    public Optional<Report> getReportByDocumentId(String documentId) {
        return reportRepository.findByDocumentId(documentId);
    }

    public DocumentEntity uploadAndAnalyze(MultipartFile file, String userId) throws IOException {
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null) originalFilename = "academic_doc.pdf";

        // File validation
        String lowerName = originalFilename.toLowerCase();
        if (!lowerName.endsWith(".pdf") && !lowerName.endsWith(".docx") && !lowerName.endsWith(".txt")) {
            throw new IllegalArgumentException("Unsupported file format. AVA accepts PDF, DOCX, and TXT files.");
        }

        DocumentEntity doc = new DocumentEntity();
        doc.setFilename(originalFilename);
        doc.setOriginalFilename(originalFilename);
        doc.setContentType(file.getContentType());
        doc.setSize(file.getSize());
        doc.setUserId(userId);
        doc.setStatus("PROCESSING");
        doc.setUploadedAt(Instant.now());
        doc = documentRepository.save(doc);

        // Extract raw text content from uploaded file
        String extractedText = extractText(file);

        // Get current weight config
        ScoringConfig weightsConfig = configService.getWeights();
        Map<String, Integer> weights = Map.of(
                "originality", weightsConfig.getOriginalityWeight(),
                "ai", weightsConfig.getAiWeight(),
                "citation", weightsConfig.getCitationWeight()
        );

        // Fetch corpus items for plagiarism matching
        List<CorpusItem> corpusItems = corpusService.getAllCorpusItems();
        List<Map<String, Object>> corpusDocs = new ArrayList<>();
        for (CorpusItem item : corpusItems) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", item.getId());
            map.put("title", item.getTitle());
            map.put("filename", item.getFilename());
            map.put("text", item.getTextContent());
            corpusDocs.add(map);
        }

        // Send to FastAPI AI microservice for 3-engine analysis
        Map<String, Object> aiResult = analysisClient.analyzeDocument(
                doc.getId(), doc.getFilename(), extractedText, weights, corpusDocs
        );

        // Build and save Report document in MongoDB
        Report report = new Report();
        report.setDocumentId(doc.getId());
        report.setFilename(doc.getFilename());
        report.setUploadedAt(doc.getUploadedAt());
        
        @SuppressWarnings("unchecked")
        Map<String, Object> scores = (Map<String, Object>) aiResult.getOrDefault("scores", Map.of());
        report.setScores(scores);
        report.setWeights(weights);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> plagiarism = (List<Map<String, Object>>) aiResult.getOrDefault("plagiarism", List.of());
        report.setPlagiarism(plagiarism);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> aiDetection = (List<Map<String, Object>>) aiResult.getOrDefault("aiDetection", List.of());
        report.setAiDetection(aiDetection);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> citations = (List<Map<String, Object>>) aiResult.getOrDefault("citations", List.of());
        report.setCitations(citations);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> evidenceList = (List<Map<String, Object>>) aiResult.getOrDefault("evidenceList", List.of());
        report.setEvidenceList(evidenceList);

        @SuppressWarnings("unchecked")
        Map<String, Object> summary = (Map<String, Object>) aiResult.getOrDefault("summary", Map.of());
        report.setSummary(summary);

        report = reportRepository.save(report);

        // Update document status
        doc.setStatus("COMPLETED");
        doc.setReportId(report.getId());
        return documentRepository.save(doc);
    }

    private String extractText(MultipartFile file) {
        try {
            byte[] bytes = file.getBytes();
            // Prefix with BASE64: so the Python service knows to decode and parse it
            return "BASE64:" + Base64.getEncoder().encodeToString(bytes);
        } catch (Exception e) {
            return "Sample Academic Document text for analysis.";
        }
    }
}
