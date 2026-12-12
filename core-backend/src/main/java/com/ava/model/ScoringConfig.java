package com.ava.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "config")
public class ScoringConfig {
    @Id
    private String id = "scoring";
    private int originalityWeight = 40;
    private int aiWeight = 30;
    private int citationWeight = 30;

    public ScoringConfig() {}

    public ScoringConfig(int originalityWeight, int aiWeight, int citationWeight) {
        this.id = "scoring";
        this.originalityWeight = originalityWeight;
        this.aiWeight = aiWeight;
        this.citationWeight = citationWeight;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public int getOriginalityWeight() { return originalityWeight; }
    public void setOriginalityWeight(int originalityWeight) { this.originalityWeight = originalityWeight; }

    public int getAiWeight() { return aiWeight; }
    public void setAiWeight(int aiWeight) { this.aiWeight = aiWeight; }

    public int getCitationWeight() { return citationWeight; }
    public void setCitationWeight(int citationWeight) { this.citationWeight = citationWeight; }
}
