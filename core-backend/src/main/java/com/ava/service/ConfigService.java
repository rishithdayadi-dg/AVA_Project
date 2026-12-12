package com.ava.service;

import com.ava.dto.WeightConfigRequest;
import com.ava.model.ScoringConfig;
import com.ava.repository.ConfigRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

@Service
public class ConfigService {

    private final ConfigRepository configRepository;

    public ConfigService(ConfigRepository configRepository) {
        this.configRepository = configRepository;
    }

    @PostConstruct
    public void initConfig() {
        if (!configRepository.existsById("scoring")) {
            configRepository.save(new ScoringConfig(40, 30, 30));
        }
    }

    public ScoringConfig getWeights() {
        return configRepository.findById("scoring")
                .orElseGet(() -> new ScoringConfig(40, 30, 30));
    }

    public ScoringConfig updateWeights(WeightConfigRequest request) {
        int sum = request.getOriginalityWeight() + request.getAiWeight() + request.getCitationWeight();
        if (sum != 100) {
            throw new IllegalArgumentException("Weight configuration total must equal 100%. Given sum: " + sum);
        }
        ScoringConfig config = new ScoringConfig(
                request.getOriginalityWeight(),
                request.getAiWeight(),
                request.getCitationWeight()
        );
        return configRepository.save(config);
    }
}
