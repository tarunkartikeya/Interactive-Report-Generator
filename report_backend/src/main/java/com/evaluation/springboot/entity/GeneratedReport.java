package com.evaluation.springboot.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "generated_reports")
public class GeneratedReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String createdBy;

    @Column(nullable = false)
    private Instant createdAt;

    @ManyToOne
    @JoinColumn(name = "template_id", nullable = false)
    private ReportTemplate template;

    @OneToOne
    @JoinColumn(name = "content_id", nullable = false)
    private ReportContentDocument content;

    protected GeneratedReport() {
    }

    public GeneratedReport(String title, String createdBy, ReportTemplate template, ReportContentDocument content) {
        this.title = title;
        this.createdBy = createdBy;
        this.template = template;
        this.content = content;
    }

    @PrePersist
    void beforeCreate() {
        if (createdAt == null) createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getCreatedBy() { return createdBy; }
    public Instant getCreatedAt() { return createdAt; }
    public ReportTemplate getTemplate() { return template; }
    public ReportContentDocument getContent() { return content; }
}