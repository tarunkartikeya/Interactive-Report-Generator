package com.evaluation.springboot.repository;

import com.evaluation.springboot.entity.ReportTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportTemplateRepository extends JpaRepository<ReportTemplate, Long> {
    boolean existsByName(String name);
}
