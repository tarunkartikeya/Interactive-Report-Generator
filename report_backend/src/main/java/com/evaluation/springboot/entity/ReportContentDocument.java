package com.evaluation.springboot.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "report_contents")
public class ReportContentDocument {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String sectionTitle;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    protected ReportContentDocument() {
    }

    public ReportContentDocument(String sectionTitle, String content) {
        this.sectionTitle = sectionTitle;
        this.content = content;
    }

    public Long getId() { return id; }
    public String getSectionTitle() { return sectionTitle; }
    public String getContent() { return content; }
}