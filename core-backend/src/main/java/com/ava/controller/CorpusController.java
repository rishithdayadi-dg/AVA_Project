package com.ava.controller;

import com.ava.model.CorpusItem;
import com.ava.service.CorpusService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/corpus")
public class CorpusController {

    private final CorpusService corpusService;

    public CorpusController(CorpusService corpusService) {
        this.corpusService = corpusService;
    }

    @GetMapping
    public ResponseEntity<List<CorpusItem>> getCorpusItems() {
        return ResponseEntity.ok(corpusService.getAllCorpusItems());
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadCorpusDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "title", required = false) String title) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Please select a document file"));
        }
        try {
            String filename = file.getOriginalFilename();
            if (title == null || title.isBlank()) {
                title = filename != null ? filename : "Reference Document";
            }
            String textContent = new String(file.getBytes(), StandardCharsets.UTF_8);
            CorpusItem item = corpusService.addCorpusItem(title, filename, textContent);
            return ResponseEntity.ok(item);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCorpusItem(@PathVariable String id) {
        corpusService.deleteCorpusItem(id);
        return ResponseEntity.ok(Map.of("message", "Reference document removed successfully"));
    }
}
