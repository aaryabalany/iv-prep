package com.ivprep.backend.service;

import com.ivprep.backend.model.ExecutionRequest;
import com.ivprep.backend.model.ExecutionResponse;
import com.ivprep.backend.model.TestResult;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class Judge0Service {

    private final RestClient restClient;
    private final String apiKey;
    private static final int JAVA_LANGUAGE_ID = 62;

    public Judge0Service(@Value("${judge0.api.key:}") String apiKey) {
        this.apiKey = apiKey;
        this.restClient = RestClient.create("https://judge0-ce.p.rapidapi.com");
    }

    public ExecutionResponse execute(ExecutionRequest request) {
        List<TestResult> results = new ArrayList<>();

        for (ExecutionRequest.TestCase tc : request.getTestCases()) {
            String fullCode = request.getSourceCode() + "\n\n" + request.getHarness();

            Map<String, Object> submission = Map.of(
                    "source_code", fullCode,
                    "language_id", JAVA_LANGUAGE_ID,
                    "stdin", tc.getStdin() != null ? tc.getStdin() : "",
                    "expected_output", tc.getExpectedOutput(),
                    "cpu_time_limit", 5,
                    "memory_limit", 262144
            );

            try {
                @SuppressWarnings("unchecked")
                Map<String, Object> response = restClient.post()
                        .uri("/submissions?base64_encoded=false&wait=true")
                        .header("X-RapidAPI-Key", apiKey)
                        .header("X-RapidAPI-Host", "judge0-ce.p.rapidapi.com")
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(submission)
                        .retrieve()
                        .body(Map.class);

                String statusDesc = extractStatusDesc(response);
                boolean passed = "Accepted".equals(statusDesc);
                String stdout = extractString(response, "stdout");
                String stderr = extractString(response, "stderr");
                String compileOutput = extractString(response, "compile_output");

                results.add(TestResult.builder()
                        .label(tc.getLabel() != null ? tc.getLabel() : "Test " + (results.size() + 1))
                        .passed(passed)
                        .stdout(stdout.trim())
                        .expectedOutput(tc.getExpectedOutput())
                        .stderr(stderr)
                        .compileOutput(compileOutput)
                        .status(statusDesc)
                        .hidden(tc.isHidden())
                        .build());
            } catch (Exception e) {
                results.add(TestResult.builder()
                        .label(tc.getLabel() != null ? tc.getLabel() : "Test " + (results.size() + 1))
                        .passed(false)
                        .stdout("")
                        .expectedOutput(tc.getExpectedOutput())
                        .stderr(e.getMessage())
                        .compileOutput("")
                        .status("Internal Error")
                        .hidden(tc.isHidden())
                        .build());
            }
        }

        long passedCount = results.stream().filter(TestResult::isPassed).count();
        return ExecutionResponse.builder()
                .results(results)
                .passedCount((int) passedCount)
                .totalCount(results.size())
                .allPassed(passedCount == results.size())
                .build();
    }

    @SuppressWarnings("unchecked")
    private String extractStatusDesc(Map<String, Object> response) {
        if (response == null) return "Unknown";
        Object status = response.get("status");
        if (status instanceof Map<?, ?> statusMap) {
            Object desc = statusMap.get("description");
            return desc != null ? desc.toString() : "Unknown";
        }
        return "Unknown";
    }

    private String extractString(Map<String, Object> response, String key) {
        if (response == null || response.get(key) == null) return "";
        return response.get(key).toString();
    }
}
