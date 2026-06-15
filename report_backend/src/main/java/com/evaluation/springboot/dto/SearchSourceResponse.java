package com.evaluation.springboot.dto;

public record SearchSourceResponse(
        Long id,
        String title,
        String templateName,
        String sectionTitle,
        String content
) {
}
