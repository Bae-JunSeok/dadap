package com.example.dapdap.ai.client;

import com.example.dapdap.ai.config.AiProperties;
import com.example.dapdap.ai.dto.AiAnalyzeRequest;
import com.example.dapdap.ai.dto.AiAnalyzeResponse;
import com.example.dapdap.ai.dto.AiReportRequest;
import com.example.dapdap.ai.dto.AiReportResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Component
@RequiredArgsConstructor
public class AiClient {

    private final WebClient aiWebClient;
    private final AiProperties props;

    // 기존
    public AiAnalyzeResponse analyze(AiAnalyzeRequest request) {
        return post(props.getAnalyzePath(), request);
    }

    // 신규
    public AiAnalyzeResponse analyzeAudio(AiAnalyzeRequest request) {
        // AI 서버가 /analyze/audio를 지원하면 그걸 쓰고, 아니면 기존 /analyze로 보냄(서버 측에서 audioKey만 보고 처리하도록)
        return post(props.getAnalyzeAudioPath() != null ? props.getAnalyzeAudioPath() : props.getAnalyzePath(), request);
    }

    public AiAnalyzeResponse analyzeVideo(AiAnalyzeRequest request) {
        return post(props.getAnalyzeVideoPath() != null ? props.getAnalyzeVideoPath() : props.getAnalyzePath(), request);
    }

    private AiAnalyzeResponse post(String path, Object body) {
        return aiWebClient.post()
                .uri(path)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(body)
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
