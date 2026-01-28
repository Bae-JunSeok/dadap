package com.example.dapdap.ai.client;

import com.example.dapdap.ai.config.AiProperties;
import com.example.dapdap.ai.dto.AiReportRequest;
import com.example.dapdap.ai.dto.AiReportResponse;
import com.example.dapdap.ai.dto.external.AiAnalyzeRequestPayload;
import com.example.dapdap.ai.dto.external.AiAnalyzeResponsePayload;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Component
@RequiredArgsConstructor
public class AiClient {

    private final WebClient aiWebClient;
    private final AiProperties props;

    // 湲곗〈
    public AiAnalyzeResponsePayload analyze(AiAnalyzeRequestPayload request) {
        return post(props.getAnalyzePath(), request);
    }

    // ?좉퇋
    public AiAnalyzeResponsePayload analyzeAudio(AiAnalyzeRequestPayload request) {
        // AI ?쒕쾭媛 /analyze/audio瑜?吏?먰븯硫?洹멸구 ?곌퀬, ?꾨땲硫?湲곗〈 /analyze濡?蹂대깂(?쒕쾭 痢≪뿉??audioKey留?蹂닿퀬 泥섎━?섎룄濡?
        return post(props.getAnalyzeAudioPath() != null ? props.getAnalyzeAudioPath() : props.getAnalyzePath(), request);
    }

    public AiAnalyzeResponsePayload analyzeVideo(AiAnalyzeRequestPayload request) {
        return post(props.getAnalyzeVideoPath() != null ? props.getAnalyzeVideoPath() : props.getAnalyzePath(), request);
    }

    private AiAnalyzeResponsePayload post(String path, Object body) {
        return aiWebClient.post()
                .uri(path)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(AiAnalyzeResponsePayload.class)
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
