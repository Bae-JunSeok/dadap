package com.example.dapdap.storage.service;

import com.example.dapdap.storage.dto.S3UploadResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;

@Service
@RequiredArgsConstructor
public class S3UploadService {

    private final S3Client s3Client;

    @Value("${app.s3.bucket}")
    private String bucket;

    /**
     * MultipartFile을 S3에 업로드하고, 업로드된 key를 반환한다.
     */
    public S3UploadResponse upload(MultipartFile file, String key) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("업로드 파일이 비어있습니다.");
        }

        String contentType = file.getContentType();
        long size = file.getSize();

        PutObjectRequest put = PutObjectRequest.builder()
                .bucket(bucket)
                .key(key)
                .contentType(contentType)
                .build();

        try {
            s3Client.putObject(
                    put,
                    RequestBody.fromInputStream(file.getInputStream(), size)
            );
        } catch (IOException e) {
            throw new IllegalStateException("S3 업로드 중 파일 스트림 처리 실패", e);
        }

        return new S3UploadResponse(key, size, contentType);
    }
}
