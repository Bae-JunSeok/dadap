package com.example.dapdap.ai.client;

import com.example.dapdap.ai.config.AiProperties;
import com.example.dapdap.ai.dto.AiReportRequest;
import com.example.dapdap.ai.dto.AiReportResponse;
import com.example.dapdap.ai.dto.AiAnalyzeRequest;
import com.example.dapdap.ai.dto.AiAnalyzeResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Component
@RequiredArgsConstructor
public class AiClient {

    private final WebClient aiWebClient;
    private final AiProperties props;

    public AiAnalyzeResponse analyze(AiAnalyzeRequest request) {
        return aiWebClient.post()
                .uri(props.getAnalyzePath())
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(request)
                .retrieve()
                .bodyToMono(AiAnalyzeResponse.class)
                .block();
    }

    public AiReportResponse generateReport(AiReportRequest request) {
        return aiWebClient.post()
                .uri(props.getReportPath())
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(request)
                .retrieve()
                .bodyToMono(AiReportResponse.class)
                .block();
    }
}
