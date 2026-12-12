package com.ava.controller;

import com.ava.model.DocumentEntity;
import com.ava.model.Report;
import com.ava.security.JwtUtils;
import com.ava.service.DocumentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService documentService;
    private final JwtUtils jwtUtils;

    public DocumentController(DocumentService documentService, JwtUtils jwtUtils) {
        this.documentService = documentService;
        this.jwtUtils = jwtUtils;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadDocument(@RequestParam("file") MultipartFile file, Authentication authentication) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Please select a file to upload"));
        }
        try {
            String username = authentication != null ? authentication.getName() : "student01";
            DocumentEntity doc = documentService.uploadAndAnalyze(file, username);
            return ResponseEntity.ok(doc);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to process document: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<DocumentEntity>> getDocuments(Authentication authentication) {
        String username = authentication != null ? authentication.getName() : "student01";
        // Role check
        String role = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN")) ? "ADMIN" : "AUTHOR";
        List<DocumentEntity> docs = documentService.getDocumentsForUser(username, role);
        return ResponseEntity.ok(docs);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getDocumentById(@PathVariable String id) {
        Optional<DocumentEntity> docOpt = documentService.getDocumentById(id);
        if (docOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(docOpt.get());
    }

    @GetMapping("/{id}/report")
    public ResponseEntity<?> getReportForDocument(@PathVariable String id) {
        Optional<Report> reportOpt = documentService.getReportByDocumentId(id);
        if (reportOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(reportOpt.get());
    }
}
