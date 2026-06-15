package com.evaluation.springboot.repository;

import com.evaluation.springboot.entity.ReportContentDocument;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportContentRepository extends JpaRepository<ReportContentDocument, Long> {
}