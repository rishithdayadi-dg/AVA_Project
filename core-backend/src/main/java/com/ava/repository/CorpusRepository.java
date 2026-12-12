package com.ava.repository;

import com.ava.model.CorpusItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface CorpusRepository extends MongoRepository<CorpusItem, String> {
    List<CorpusItem> findAllByOrderByAddedAtDesc();
}
