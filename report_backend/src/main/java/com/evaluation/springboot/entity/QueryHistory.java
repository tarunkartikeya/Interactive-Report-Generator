package com.evaluation.springboot.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "query_history")
public class QueryHistory {
    @Id
    private String id;
    private String query;
    private String username;
    private Instant timestamp;
    private int resultCount;

    public QueryHistory() {
    }

    public QueryHistory(String query, String username, int resultCount) {
        this.query = query;
        this.username = username;
        this.resultCount = resultCount;
        this.timestamp = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getQuery() { return query; }
    public void setQuery(String query) { this.query = query; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public Instant getTimestamp() { return timestamp; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }

    public int getResultCount() { return resultCount; }
    public void setResultCount(int resultCount) { this.resultCount = resultCount; }
}
