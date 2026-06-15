package com.evaluation.springboot.repository;

import com.evaluation.springboot.entity.ReportEmbedding;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface ReportEmbeddingRepository extends MongoRepository<ReportEmbedding, String> {
    Optional<ReportEmbedding> findByReportId(Long reportId);
    void deleteByReportId(Long reportId);
}
