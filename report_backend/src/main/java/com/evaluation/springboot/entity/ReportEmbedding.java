package com.evaluation.springboot.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;
import java.util.Map;

@Document(collection = "report_embeddings")
public class ReportEmbedding {
    @Id
    private String id;
    private Long reportId;
    private String reportTitle;
    private Map<String, Integer> termFrequencies;
    private String contentSnippet;
    private Instant createdAt;

    public ReportEmbedding() {
    }

    public ReportEmbedding(Long reportId, String reportTitle, Map<String, Integer> termFrequencies, String contentSnippet) {
        this.reportId = reportId;
        this.reportTitle = reportTitle;
        this.termFrequencies = termFrequencies;
        this.contentSnippet = contentSnippet;
        this.createdAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public Long getReportId() { return reportId; }
    public void setReportId(Long reportId) { this.reportId = reportId; }

    public String getReportTitle() { return reportTitle; }
    public void setReportTitle(String reportTitle) { this.reportTitle = reportTitle; }

    public Map<String, Integer> getTermFrequencies() { return termFrequencies; }
    public void setTermFrequencies(Map<String, Integer> termFrequencies) { this.termFrequencies = termFrequencies; }

    public String getContentSnippet() { return contentSnippet; }
    public void setContentSnippet(String contentSnippet) { this.contentSnippet = contentSnippet; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
