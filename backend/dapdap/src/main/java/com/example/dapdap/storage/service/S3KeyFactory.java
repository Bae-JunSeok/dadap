package com.example.dapdap.storage.service;

import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class S3KeyFactory {

    public String interviewVideoKey(long interviewId, int turnIndex) {
        return "interviews/" + interviewId + "/turn-" + turnIndex + "/video-" + UUID.randomUUID() + ".webm";
    }

    public String interviewAudioKey(long interviewId, int turnIndex) {
        return "interviews/" + interviewId + "/turn-" + turnIndex + "/audio-" + UUID.randomUUID() + ".webm";
    }

    public String portfolioKey(long userId, String originalFilename) {
        return "portfolios/user-" + userId + "/" + UUID.randomUUID() + "-" + sanitize(originalFilename);
    }

    public String profileImageKey(long userId, String extension, String uuid) {
        String safeExt = (extension == null || extension.isBlank()) ? "png" : extension.toLowerCase();
        return "users/" + userId + "/profile/" + uuid + "." + safeExt;
    }

    public String boardImageKey(long userId, String originalFilename) {
        return "boards/user-" + userId + "/" + UUID.randomUUID() + "-" + sanitize(originalFilename);
    }

    private String sanitize(String name) {
        if (name == null || name.isBlank()) return "file";
        return name.replaceAll("[^a-zA-Z0-9._-]", "_");
    }
}
