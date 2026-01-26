package com.example.dapdap.learning.controller;

import com.example.dapdap.global.response.GlobalApiResponse;
import com.example.dapdap.learning.dto.PageResponse;
import com.example.dapdap.learning.dto.QuestionDetailResponse;
import com.example.dapdap.learning.dto.QuestionListItemResponse;
import com.example.dapdap.learning.service.LearningService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/learning")
@RequiredArgsConstructor
public class LearningController {
    private final LearningService learningService;

    @GetMapping("/questions")
    public PageResponse<QuestionListItemResponse> getQuestions(@RequestParam(required = false) Long categoryId, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size){
        return learningService.getQuestionByCategory(categoryId, page, size);
    }

    @GetMapping("/questions/{questionId}")
    public QuestionDetailResponse getQuestionDetail(@PathVariable Long questionId){
        return learningService.getQuestionDetail(questionId);
    }
}
