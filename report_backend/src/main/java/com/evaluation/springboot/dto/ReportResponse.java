package com.evaluation.springboot.dto;

import java.time.Instant;

public record ReportResponse(
        Long id,
        String title,
        String templateName,
        String createdBy,
        Instant createdAt
) {
}
