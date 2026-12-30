package com.ivprep.backend.model;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class TestResult {
    private String label;
    private boolean passed;
    private String stdout;
    private String expectedOutput;
    private String stderr;
    private String compileOutput;
    private String status;
    private boolean hidden;
}
