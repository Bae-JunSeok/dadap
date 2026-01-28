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

    public String portfolioKey(Long userId, String originalFilename) {
        String uuid = UUID.randomUUID().toString();
        // 파일명에 공백이 있으면 처리하기 힘들 수 있으니 언더스코어로 치환하거나 그대로 사용
        return String.format("portfolios/%d/%s_%s", userId, uuid, originalFilename);
    }
}
