package com.ivprep.backend.model;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class ExecutionResponse {
    private List<TestResult> results;
    private int passedCount;
    private int totalCount;
    private boolean allPassed;
    private String error;
}
