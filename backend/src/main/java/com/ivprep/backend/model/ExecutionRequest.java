package com.ivprep.backend.model;

import lombok.Data;
import java.util.List;

@Data
public class ExecutionRequest {
    private String sourceCode;
    private String harness;
    private List<TestCase> testCases;

    @Data
    public static class TestCase {
        private String stdin;
        private String expectedOutput;
        private String label;
        private boolean hidden;
    }
}
