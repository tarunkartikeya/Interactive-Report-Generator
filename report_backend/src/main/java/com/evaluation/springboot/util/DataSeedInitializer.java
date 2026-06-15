package com.evaluation.springboot.util;

import com.evaluation.springboot.entity.GeneratedReport;
import com.evaluation.springboot.entity.ReportContentDocument;
import com.evaluation.springboot.entity.ReportTemplate;
import com.evaluation.springboot.entity.ReportLog;
import com.evaluation.springboot.entity.ReportEmbedding;
import com.evaluation.springboot.repository.GeneratedReportRepository;
import com.evaluation.springboot.repository.ReportContentRepository;
import com.evaluation.springboot.repository.ReportTemplateRepository;
import com.evaluation.springboot.repository.ReportLogRepository;
import com.evaluation.springboot.repository.ReportEmbeddingRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeedInitializer implements CommandLineRunner {
    private final ReportTemplateRepository templateRepository;
    private final GeneratedReportRepository reportRepository;
    private final ReportContentRepository contentRepository;
    private final ReportLogRepository reportLogRepository;
    private final ReportEmbeddingRepository reportEmbeddingRepository;

    public DataSeedInitializer(
            ReportTemplateRepository templateRepository,
            GeneratedReportRepository reportRepository,
            ReportContentRepository contentRepository,
            ReportLogRepository reportLogRepository,
            ReportEmbeddingRepository reportEmbeddingRepository
    ) {
        this.templateRepository = templateRepository;
        this.reportRepository = reportRepository;
        this.contentRepository = contentRepository;
        this.reportLogRepository = reportLogRepository;
        this.reportEmbeddingRepository = reportEmbeddingRepository;
    }

    @Override
    public void run(String... args) {
        seedTemplate("Executive Summary", "EXEC-01");
        seedTemplate("Technical Deep Dive", "TECH-02");
        seedTemplate("Operational Audit", "OPS-03");

        if (reportRepository.count() == 0) {
            ReportTemplate template = templateRepository.findAll().get(0);
            ReportContentDocument content = contentRepository.save(new ReportContentDocument(
                    "Initial Platform Readiness",
                    "PostgreSQL tables in the Report Generator database are connected to the Spring Boot backend. The React frontend can create, preview, search, and list generated reports through this service."
            ));
            GeneratedReport report = reportRepository.save(new GeneratedReport("Sample Infrastructure Report", "admin", template, content));

            // Seed MongoDB embedding
            try {
                String searchableText = String.join(" ",
                        report.getTitle(),
                        template.getName(),
                        content.getSectionTitle(),
                        content.getContent()
                );
                ReportEmbedding embedding = new ReportEmbedding(
                        report.getId(),
                        report.getTitle(),
                        EmbeddingUtility.wordCounts(searchableText),
                        content.getContent()
                );
                reportEmbeddingRepository.save(embedding);
            } catch (Exception e) {
                System.err.println("Failed to seed report embedding in MongoDB on startup: " + e.getMessage());
            }

            // Seed MongoDB log
            try {
                reportLogRepository.save(new ReportLog("SYSTEM_INIT", "system", "Seeded initial infrastructure report and embedding."));
            } catch (Exception e) {
                System.err.println("Failed to seed log in MongoDB on startup: " + e.getMessage());
            }
        }
    }

    private void seedTemplate(String name, String styleCode) {
        if (!templateRepository.existsByName(name)) {
            templateRepository.save(new ReportTemplate(name, styleCode));
        }
    }
}