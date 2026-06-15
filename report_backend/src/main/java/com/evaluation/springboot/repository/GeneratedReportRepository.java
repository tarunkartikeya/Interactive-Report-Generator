package com.evaluation.springboot.repository;

import com.evaluation.springboot.entity.GeneratedReport;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GeneratedReportRepository extends JpaRepository<GeneratedReport, Long> {
    List<GeneratedReport> findAllByOrderByCreatedAtDesc();
    List<GeneratedReport> findByCreatedByOrderByCreatedAtDesc(String createdBy);
}
