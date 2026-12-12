package com.ava.repository;

import com.ava.model.Report;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface ReportRepository extends MongoRepository<Report, String> {
    Optional<Report> findByDocumentId(String documentId);
}
