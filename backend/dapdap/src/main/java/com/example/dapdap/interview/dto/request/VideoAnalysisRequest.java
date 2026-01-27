package com.example.dapdap.interview.dto.request;

import com.fasterxml.jackson.databind.JsonNode;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VideoAnalysisRequest {
    private JsonNode summary;
}
