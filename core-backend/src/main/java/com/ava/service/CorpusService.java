package com.ava.service;

import com.ava.model.CorpusItem;
import com.ava.repository.CorpusRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CorpusService {

    private final CorpusRepository corpusRepository;

    public CorpusService(CorpusRepository corpusRepository) {
        this.corpusRepository = corpusRepository;
    }

    public List<CorpusItem> getAllCorpusItems() {
        return corpusRepository.findAllByOrderByAddedAtDesc();
    }

    public CorpusItem addCorpusItem(String title, String filename, String textContent) {
        CorpusItem item = new CorpusItem();
        item.setTitle(title);
        item.setFilename(filename);
        item.setTextContent(textContent);
        item.setStatus("INDEXED");
        return corpusRepository.save(item);
    }

    public void deleteCorpusItem(String id) {
        corpusRepository.deleteById(id);
    }
}
