package com.ava.controller;

import com.ava.dto.WeightConfigRequest;
import com.ava.model.ScoringConfig;
import com.ava.service.ConfigService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/config")
public class ConfigController {

    private final ConfigService configService;

    public ConfigController(ConfigService configService) {
        this.configService = configService;
    }

    @GetMapping("/weights")
    public ResponseEntity<ScoringConfig> getWeights() {
        return ResponseEntity.ok(configService.getWeights());
    }

    @PostMapping("/weights")
    public ResponseEntity<?> updateWeights(@RequestBody WeightConfigRequest request) {
        try {
            ScoringConfig updated = configService.updateWeights(request);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }
}
