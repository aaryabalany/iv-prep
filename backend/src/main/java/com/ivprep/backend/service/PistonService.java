package com.ivprep.backend.service;

import com.ivprep.backend.model.ExecutionRequest;
import com.ivprep.backend.model.ExecutionResponse;
import com.ivprep.backend.model.TestResult;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Service
public class PistonService {
    private final RestClient client;
    // Java source mode starts the first class in the file. Preserve student
    // imports and comments, but put Main before Solution and its helper classes.
    private static final Pattern PREAMBLE = Pattern.compile(
            "\\A(?:\\s++|//[^\\r\\n]*+|/\\*[\\s\\S]*?\\*/|import\\s+[^;]+;)*");

    static String combine(String source, String harness) {
        var prefix = PREAMBLE.matcher(source);
        prefix.find();
        return prefix.group() + "\n" + harness + "\n" + source.substring(prefix.end());
    }

    public PistonService(@Value("${piston.url}") String url) {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(2000);
        factory.setReadTimeout(25000);
        this.client = RestClient.builder().baseUrl(url).requestFactory(factory).build();
    }

    public ExecutionResponse execute(ExecutionRequest request) {
        List<TestResult> results = new ArrayList<>();
        String code = combine(request.getSourceCode(), request.getHarness());
        for (var tc : request.getTestCases()) {
            var body = Map.of("language", "java", "version", "*",
                    "files", List.of(Map.of("name", "Main.java", "content", code)),
                    "stdin", tc.getStdin() == null ? "" : tc.getStdin());
            try {
                Map<?, ?> response = client.post().uri("/api/v2/execute").body(body)
                        .retrieve().body(Map.class);
                results.add(grade(response, tc, results.size() + 1));
            } catch (RestClientException | IllegalStateException ex) {
                return ExecutionResponse.builder().results(List.of())
                        .totalCount(request.getTestCases().size())
                        .error("Java runner unavailable. Check Docker and restart IV Prep.").build();
            }
        }
        int passed = (int) results.stream().filter(TestResult::isPassed).count();
        return ExecutionResponse.builder().results(results).passedCount(passed)
                .totalCount(results.size()).allPassed(!results.isEmpty() && passed == results.size()).build();
    }

    static TestResult grade(Map<?, ?> response, ExecutionRequest.TestCase tc, int index) {
        if (response == null) throw new IllegalStateException();
        boolean compilation = response.get("compile") instanceof Map<?, ?> compile
                && !Integer.valueOf(0).equals(compile.get("code"));
        if (!(response.get(compilation ? "compile" : "run") instanceof Map<?, ?> stage)) {
            throw new IllegalStateException();
        }
        String output = text(stage, "stdout").strip();
        String error = text(stage, "stderr").strip();
        boolean timeout = "TO".equals(stage.get("status"));
        boolean success = Integer.valueOf(0).equals(stage.get("code"))
                && stage.get("signal") == null && !timeout;
        boolean compilerError = compilation || (!success && error.contains(".java:")
                && error.contains("error:"));
        boolean passed = success && output.equals(tc.getExpectedOutput().strip());
        boolean hidden = tc.isHidden();
        String status = timeout ? "Time Limit Exceeded" : compilerError ? "Compilation Error"
                : !success ? "Runtime Error" : passed ? "Accepted" : "Wrong Answer";
        return TestResult.builder().label(hidden ? "Hidden test" :
                        tc.getLabel() == null ? "Test " + index : tc.getLabel())
                .passed(passed).status(status).hidden(hidden)
                .stdout(hidden ? "" : output).expectedOutput(hidden ? "" : tc.getExpectedOutput())
                .stderr(hidden || compilerError ? "" : error)
                .compileOutput(hidden || !compilerError ? "" : error).build();
    }

    private static String text(Map<?, ?> stage, String field) {
        return stage.get(field) instanceof String value ? value : "";
    }
}
