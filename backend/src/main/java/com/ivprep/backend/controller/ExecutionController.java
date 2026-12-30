package com.ivprep.backend.controller;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.ivprep.backend.model.ExecutionRequest;
import com.ivprep.backend.model.ExecutionRequest.TestCase;
import com.ivprep.backend.model.ExecutionResponse;
import com.ivprep.backend.service.PistonService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ExecutionController {
    public record Submission(String problemId, String sourceCode) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    record Problem(String id, String category, String harness,
                   List<TestCase> visibleTests, List<TestCase> hiddenTests) {}

    private final PistonService piston;
    private final ObjectMapper json;
    private final Path problems;

    public ExecutionController(PistonService piston, ObjectMapper json,
                               @Value("${iv.problems-dir}") String problems) {
        this.piston = piston;
        this.json = json;
        this.problems = Path.of(problems);
    }

    private Problem findProblem(String id) throws IOException {
        if (id == null || !id.matches("[a-z0-9-]{1,100}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        try (var categories = Files.list(problems)) {
            Path file = categories.map(c -> c.resolve(id).resolve("meta.json"))
                    .filter(Files::isRegularFile).findFirst()
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
            return json.readValue(file.toFile(), Problem.class);
        }
    }

    @PostMapping("/execute")
    public ExecutionResponse execute(@RequestBody Submission submission) throws IOException {
        String source = submission.sourceCode();
        if (source == null || source.isBlank() || source.length() > 100_000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        Problem p = findProblem(submission.problemId());
        if (!submission.problemId().equals(p.id()) || "jvm-gc".equals(p.category())
                || p.visibleTests().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        var tests = new ArrayList<>(p.visibleTests());
        p.hiddenTests().forEach(t -> t.setHidden(true));
        tests.addAll(p.hiddenTests());
        var request = new ExecutionRequest();
        request.setSourceCode(source);
        request.setHarness(p.harness());
        request.setTestCases(tests);
        return piston.execute(request);
    }

    @GetMapping("/health")
    public String health() {
        return "ok";
    }
}
