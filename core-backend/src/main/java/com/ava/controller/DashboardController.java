package com.ava.controller;

import com.ava.model.DocumentEntity;
import com.ava.model.Report;
import com.ava.repository.DocumentRepository;
import com.ava.repository.ReportRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DocumentRepository documentRepository;
    private final ReportRepository reportRepository;

    public DashboardController(DocumentRepository documentRepository, ReportRepository reportRepository) {
        this.documentRepository = documentRepository;
        this.reportRepository = reportRepository;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats(Authentication authentication) {
        List<DocumentEntity> allDocs = documentRepository.findAllByOrderByUploadedAtDesc();
        
        long totalDocuments = allDocs.size();
        long analyzedDocuments = allDocs.stream().filter(d -> "COMPLETED".equalsIgnoreCase(d.getStatus())).count();
        long reviewRequired = 0;
        
        double totalOverallScore = 0;
        int scoreCount = 0;

        List<Map<String, Object>> recentDocs = new ArrayList<>();

        for (DocumentEntity doc : allDocs) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", doc.getId());
            map.put("filename", doc.getFilename());
            map.put("uploadedAt", doc.getUploadedAt());
            map.put("status", doc.getStatus());

            if (doc.getReportId() != null) {
                Optional<Report> repOpt = reportRepository.findById(doc.getReportId());
                if (repOpt.isPresent()) {
                    Report r = repOpt.get();
                    Map<String, Object> scores = r.getScores();
                    if (scores != null && scores.containsKey("overall")) {
                        Number overallNum = (Number) scores.get("overall");
                        double overallVal = overallNum.doubleValue();
                        map.put("score", Math.round(overallVal));
                        totalOverallScore += overallVal;
                        scoreCount++;
                        
                        if (overallVal < 75) {
                            reviewRequired++;
                        }
                    }
                }
            }
            if (recentDocs.size() < 10) {
                recentDocs.add(map);
            }
        }

        double averageScore = scoreCount > 0 ? (totalOverallScore / scoreCount) : 0;

        Map<String, Object> response = new HashMap<>();
        response.put("totalDocuments", totalDocuments);
        response.put("analyzedDocuments", analyzedDocuments);
        response.put("reviewRequired", reviewRequired);
        response.put("averageScore", Math.round(averageScore * 10.0) / 10.0);
        response.put("recentDocuments", recentDocs);

        return ResponseEntity.ok(response);
    }
}
