package com.evaluation.springboot.controller;

import com.evaluation.springboot.entity.QueryHistory;
import com.evaluation.springboot.entity.ReportEmbedding;
import com.evaluation.springboot.entity.ReportLog;
import com.evaluation.springboot.repository.QueryHistoryRepository;
import com.evaluation.springboot.repository.ReportEmbeddingRepository;
import com.evaluation.springboot.repository.ReportLogRepository;
import com.evaluation.springboot.util.EmbeddingUtility;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/search")
public class SemanticSearchController {
    private final ReportEmbeddingRepository embeddingRepository;
    private final QueryHistoryRepository queryHistoryRepository;
    private final ReportLogRepository reportLogRepository;

    public SemanticSearchController(
            ReportEmbeddingRepository embeddingRepository,
            QueryHistoryRepository queryHistoryRepository,
            ReportLogRepository reportLogRepository
    ) {
        this.embeddingRepository = embeddingRepository;
        this.queryHistoryRepository = queryHistoryRepository;
        this.reportLogRepository = reportLogRepository;
    }

    @PostMapping("/semantic")
    public List<Map<String, Object>> semanticSearch(@RequestBody Map<String, String> body) {
        String query = body.getOrDefault("query", "").trim();
        if (query.isEmpty()) return List.of();

        String username = body.getOrDefault("username", "admin");
        if (username == null || username.trim().isEmpty()) {
            username = "admin";
        }

        List<ReportEmbedding> embeddings = new ArrayList<>();
        try {
            embeddings = embeddingRepository.findAll();
        } catch (Exception e) {
            System.err.println("Failed to fetch embeddings from MongoDB: " + e.getMessage());
        }

        Map<String, Integer> queryCounts = EmbeddingUtility.wordCounts(query);
        List<Map<String, Object>> results = new ArrayList<>();

        for (ReportEmbedding emb : embeddings) {
            double score = EmbeddingUtility.cosineSimilarity(queryCounts, emb.getTermFrequencies());
            if (score > 0) {
                Map<String, Object> result = new HashMap<>();
                result.put("reportId", emb.getReportId());
                result.put("reportTitle", emb.getReportTitle());
                result.put("content", emb.getContentSnippet());
                result.put("score", score);
                results.add(result);
            }
        }

        // Sort by score descending
        results.sort((left, right) -> Double.compare((Double) right.get("score"), (Double) left.get("score")));
        List<Map<String, Object>> limitedResults = results.stream().limit(8).toList();

        // Save history to MongoDB
        try {
            QueryHistory history = new QueryHistory(query, username, limitedResults.size());
            queryHistoryRepository.save(history);
        } catch (Exception e) {
            System.err.println("Failed to save search history: " + e.getMessage());
        }

        // Save log to MongoDB
        try {
            reportLogRepository.save(new ReportLog("SEMANTIC_SEARCH", username, "Query: '" + query + "', Results: " + limitedResults.size()));
        } catch (Exception e) {
            System.err.println("Failed to save search log: " + e.getMessage());
        }

        return limitedResults;
    }

    @GetMapping("/history")
    public List<QueryHistory> getHistory(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String role
    ) {
        try {
            if (canSeeAll(role) || username == null || username.trim().isEmpty()) {
                return queryHistoryRepository.findAllByOrderByTimestampDesc();
            } else {
                return queryHistoryRepository.findByUsernameOrderByTimestampDesc(username.trim());
            }
        } catch (Exception e) {
            System.err.println("Failed to fetch query history: " + e.getMessage());
            return List.of();
        }
    }

    @DeleteMapping("/history")
    public Map<String, String> clearHistory(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String role
    ) {
        try {
            if (canSeeAll(role) || username == null || username.trim().isEmpty()) {
                queryHistoryRepository.deleteAll();
            } else {
                queryHistoryRepository.deleteByUsername(username.trim());
            }
        } catch (Exception e) {
            System.err.println("Failed to clear query history: " + e.getMessage());
        }
        return Map.of("status", "cleared");
    }

    private boolean canSeeAll(String role) {
        return "ADMIN".equalsIgnoreCase(role) || "MANAGER".equalsIgnoreCase(role);
    }
}