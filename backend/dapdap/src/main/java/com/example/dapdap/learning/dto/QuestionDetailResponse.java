package com.example.dapdap.learning.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuestionDetailResponse {
    Long questionId;
    int difficulty;
    Long parentId;
    String content;
    String modelAnswer;
}
