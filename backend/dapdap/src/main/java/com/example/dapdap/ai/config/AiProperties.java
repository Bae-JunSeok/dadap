package com.example.dapdap.ai.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "app.ai")
public class AiProperties {

    private String baseUrl;
    private String analyzePath = "/analyze";

    private long connectTimeoutMillis = 2000;
    private long responseTimeoutMillis = 15000;

    private boolean mock = false;

    private String reportPath = "/report";
}
