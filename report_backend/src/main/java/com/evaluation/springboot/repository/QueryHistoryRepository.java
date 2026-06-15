package com.evaluation.springboot.repository;

import com.evaluation.springboot.entity.QueryHistory;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface QueryHistoryRepository extends MongoRepository<QueryHistory, String> {
    List<QueryHistory> findAllByOrderByTimestampDesc();
    List<QueryHistory> findByUsernameOrderByTimestampDesc(String username);
    void deleteByUsername(String username);
}
