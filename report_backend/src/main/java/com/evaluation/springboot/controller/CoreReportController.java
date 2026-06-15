package com.evaluation.springboot.controller;

import com.evaluation.springboot.dto.ReportCreateRequest;
import com.evaluation.springboot.dto.ReportResponse;
import com.evaluation.springboot.dto.SearchSourceResponse;
import com.evaluation.springboot.dto.TemplateResponse;
import com.evaluation.springboot.entity.GeneratedReport;
import com.evaluation.springboot.entity.ReportContentDocument;
import com.evaluation.springboot.entity.ReportTemplate;
import com.evaluation.springboot.entity.ReportLog;
import com.evaluation.springboot.entity.ReportEmbedding;
import com.evaluation.springboot.repository.GeneratedReportRepository;
import com.evaluation.springboot.repository.ReportContentRepository;
import com.evaluation.springboot.repository.ReportTemplateRepository;
import com.evaluation.springboot.repository.AppUserRepository;
import com.evaluation.springboot.repository.ReportLogRepository;
import com.evaluation.springboot.repository.ReportEmbeddingRepository;
import com.evaluation.springboot.repository.QueryHistoryRepository;
import com.evaluation.springboot.util.EmbeddingUtility;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping
public class CoreReportController {
    private final ReportTemplateRepository templateRepository;
    private final GeneratedReportRepository reportRepository;
    private final ReportContentRepository contentRepository;
    private final AppUserRepository userRepository;
    private final ReportLogRepository reportLogRepository;
    private final ReportEmbeddingRepository reportEmbeddingRepository;
    private final QueryHistoryRepository queryHistoryRepository;

    public CoreReportController(
            ReportTemplateRepository templateRepository,
            GeneratedReportRepository reportRepository,
            ReportContentRepository contentRepository,
            AppUserRepository userRepository,
            ReportLogRepository reportLogRepository,
            ReportEmbeddingRepository reportEmbeddingRepository,
            QueryHistoryRepository queryHistoryRepository
    ) {
        this.templateRepository = templateRepository;
        this.reportRepository = reportRepository;
        this.contentRepository = contentRepository;
        this.userRepository = userRepository;
        this.reportLogRepository = reportLogRepository;
        this.reportEmbeddingRepository = reportEmbeddingRepository;
        this.queryHistoryRepository = queryHistoryRepository;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok", "service", "report_backend");
    }

    @GetMapping("/api/dashboard/config")
    public Map<String, Long> dashboardConfig(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String role
    ) {
        long visibleReports = canSeeAll(role) || isBlank(username)
                ? reportRepository.count()
                : reportRepository.findByCreatedByOrderByCreatedAtDesc(username).size();

        return Map.of(
                "templateCount", templateRepository.count(),
                "totalReports", visibleReports,
                "systemReports", reportRepository.count(),
                "accountCount", userRepository.count()
        );
    }
    @GetMapping("/api/reports/templates")
    public List<TemplateResponse> templates() {
        return templateRepository.findAll().stream()
                .sorted(Comparator.comparing(ReportTemplate::getId))
                .map(template -> new TemplateResponse(template.getId(), template.getName(), template.getStyleCode()))
                .toList();
    }

    @PostMapping("/api/reports/create")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Long> createReport(@RequestBody ReportCreateRequest request) {
        if (isBlank(request.getTitle()) || isBlank(request.getSectionTitle()) || isBlank(request.getContent()) || request.getTemplateId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "title, templateId, sectionTitle and content are required.");
        }

        ReportTemplate template = templateRepository.findById(request.getTemplateId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Template not found."));
        ReportContentDocument content = contentRepository.save(new ReportContentDocument(request.getSectionTitle(), request.getContent()));
        String createdBy = isBlank(request.getCreatedBy()) ? "admin" : request.getCreatedBy().trim();
        GeneratedReport report = reportRepository.save(new GeneratedReport(request.getTitle(), createdBy, template, content));

        // Create ReportEmbedding in MongoDB
        try {
            String searchableText = String.join(" ",
                    report.getTitle(),
                    template.getName(),
                    content.getSectionTitle(),
                    content.getContent()
            );
            Map<String, Integer> termFrequencies = EmbeddingUtility.wordCounts(searchableText);
            String snippet = content.getContent();
            if (snippet.length() > 200) {
                snippet = snippet.substring(0, 200) + "...";
            }
            ReportEmbedding embedding = new ReportEmbedding(report.getId(), report.getTitle(), termFrequencies, snippet);
            reportEmbeddingRepository.save(embedding);
        } catch (Exception e) {
            System.err.println("Failed to save report embedding in MongoDB: " + e.getMessage());
        }

        // Log action in MongoDB
        try {
            reportLogRepository.save(new ReportLog("CREATE_REPORT", createdBy, "Report ID: " + report.getId() + ", Title: " + report.getTitle()));
        } catch (Exception e) {
            System.err.println("Failed to log CREATE_REPORT in MongoDB: " + e.getMessage());
        }

        return Map.of("reportId", report.getId());
    }

    @GetMapping("/api/reports/history")
    public List<ReportResponse> history(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String role
    ) {
        List<GeneratedReport> reports = canSeeAll(role) || isBlank(username)
                ? reportRepository.findAllByOrderByCreatedAtDesc()
                : reportRepository.findByCreatedByOrderByCreatedAtDesc(username);

        return reports.stream()
                .map(this::toReportResponse)
                .toList();
    }

    @GetMapping("/api/reports/{id}")
    public Map<String, Object> reportDetails(
            @PathVariable Long id,
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String role
    ) {
        GeneratedReport report = reportRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Report not found."));
        if (!canAccess(report, username, role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only inspect reports available to your account.");
        }
        ReportContentDocument content = report.getContent();

        // Log action in MongoDB
        String loggedUser = isBlank(username) ? "admin" : username;
        try {
            reportLogRepository.save(new ReportLog("VIEW_REPORT", loggedUser, "Report ID: " + id + ", Title: " + report.getTitle()));
        } catch (Exception e) {
            System.err.println("Failed to log VIEW_REPORT in MongoDB: " + e.getMessage());
        }

        return Map.of(
                "metadata", toReportResponse(report),
                "content", Map.of(
                        "id", content.getId(),
                        "sectionTitle", content.getSectionTitle(),
                        "content", content.getContent()
                )
        );
    }

    @DeleteMapping("/api/reports/{id}")
    public Map<String, String> deleteReport(
            @PathVariable Long id,
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String role
    ) {
        GeneratedReport report = reportRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Report not found."));
        if (!canAccess(report, username, role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only remove reports available to your account.");
        }

        ReportContentDocument content = report.getContent();
        reportRepository.delete(report);
        contentRepository.delete(content);

        // Delete ReportEmbedding in MongoDB
        try {
            reportEmbeddingRepository.deleteByReportId(id);
        } catch (Exception e) {
            System.err.println("Failed to delete report embedding in MongoDB: " + e.getMessage());
        }

        // Log action in MongoDB
        String loggedUser = isBlank(username) ? "admin" : username;
        try {
            reportLogRepository.save(new ReportLog("DELETE_REPORT", loggedUser, "Report ID: " + id + ", Title: " + report.getTitle()));
        } catch (Exception e) {
            System.err.println("Failed to log DELETE_REPORT in MongoDB: " + e.getMessage());
        }

        return Map.of("status", "deleted");
    }

    @GetMapping("/api/analytics/summary")
    public Map<String, Object> analyticsSummary() {
        long pgCount = templateRepository.count() + reportRepository.count() + contentRepository.count();
        long mongoLogs = 0;
        long mongoEmbeddings = 0;
        long mongoQueryHistory = 0;
        try {
            mongoLogs = reportLogRepository.count();
            mongoEmbeddings = reportEmbeddingRepository.count();
            mongoQueryHistory = queryHistoryRepository.count();
        } catch (Exception e) {
            System.err.println("Failed to fetch MongoDB counts: " + e.getMessage());
        }

        long totalMongo = mongoLogs + mongoEmbeddings + mongoQueryHistory;

        return Map.of(
                "totalPostgreSqlRows", pgCount,
                "totalMongoDocuments", totalMongo,
                "mongoLogsCount", mongoLogs,
                "mongoEmbeddingsCount", mongoEmbeddings,
                "mongoQueryHistoryCount", mongoQueryHistory,
                "totalAccounts", userRepository.count(),
                "totalReports", reportRepository.count()
        );
    }

    @GetMapping("/api/logs")
    public List<ReportLog> getLogs(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String role
    ) {
        try {
            if (canSeeAll(role) || isBlank(username)) {
                return reportLogRepository.findAllByOrderByTimestampDesc();
            } else {
                return reportLogRepository.findByUsernameOrderByTimestampDesc(username);
            }
        } catch (Exception e) {
            System.err.println("Failed to fetch logs from MongoDB: " + e.getMessage());
            return List.of();
        }
    }

    @GetMapping("/internal/reports/search-source")
    public List<SearchSourceResponse> searchSource() {
        return reportRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(report -> new SearchSourceResponse(
                        report.getId(),
                        report.getTitle(),
                        report.getTemplate().getName(),
                        report.getContent().getSectionTitle(),
                        report.getContent().getContent()
                ))
                .toList();
    }

    private ReportResponse toReportResponse(GeneratedReport report) {
        return new ReportResponse(
                report.getId(),
                report.getTitle(),
                report.getTemplate().getName(),
                report.getCreatedBy(),
                report.getCreatedAt()
        );
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private boolean canSeeAll(String role) {
        return "ADMIN".equalsIgnoreCase(role) || "MANAGER".equalsIgnoreCase(role);
    }

    private boolean canAccess(GeneratedReport report, String username, String role) {
        return canSeeAll(role) || (!isBlank(username) && username.equalsIgnoreCase(report.getCreatedBy()));
    }
}
