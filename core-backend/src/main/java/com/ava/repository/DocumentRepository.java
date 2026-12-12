package com.ava.repository;

import com.ava.model.DocumentEntity;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface DocumentRepository extends MongoRepository<DocumentEntity, String> {
    List<DocumentEntity> findByUserIdOrderByUploadedAtDesc(String userId);
    List<DocumentEntity> findAllByOrderByUploadedAtDesc();
}
