package com.ava.dto;

public class WeightConfigRequest {
    private int originalityWeight;
    private int aiWeight;
    private int citationWeight;

    public WeightConfigRequest() {}

    public int getOriginalityWeight() { return originalityWeight; }
    public void setOriginalityWeight(int originalityWeight) { this.originalityWeight = originalityWeight; }

    public int getAiWeight() { return aiWeight; }
    public void setAiWeight(int aiWeight) { this.aiWeight = aiWeight; }

    public int getCitationWeight() { return citationWeight; }
    public void setCitationWeight(int citationWeight) { this.citationWeight = citationWeight; }
}
