package com.ava.repository;

import com.ava.model.ScoringConfig;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ConfigRepository extends MongoRepository<ScoringConfig, String> {
}
