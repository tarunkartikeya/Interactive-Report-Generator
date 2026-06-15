package com.evaluation.springboot.repository;

import com.evaluation.springboot.entity.ReportLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ReportLogRepository extends MongoRepository<ReportLog, String> {
    List<ReportLog> findAllByOrderByTimestampDesc();
    List<ReportLog> findByUsernameOrderByTimestampDesc(String username);
}
