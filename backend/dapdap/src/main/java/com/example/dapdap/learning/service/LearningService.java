package com.example.dapdap.learning.service;


import com.example.dapdap.learning.dto.PageResponse;
import com.example.dapdap.learning.dto.QuestionListItemResponse;
import com.example.dapdap.learning.entity.Question;
import com.example.dapdap.learning.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class LearningService {
    private final QuestionRepository questionRepository;

    public PageResponse<QuestionListItemResponse> getQuestionByCategory(Long categoryId, int page, int size){
        Sort sort = Sort.by(
                Sort.Order.asc("parent").nullsFirst(),
                Sort.Order.asc("questionId")
        );

        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Question> result = questionRepository.findByCategory_CategoryId(categoryId, pageable);

        List<QuestionListItemResponse> items = result.getContent()
                .stream()
                .map(this::toListItem)
                .collect(Collectors.toList());

        return new PageResponse<>(
                items,
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages()
        );
    }

    public QuestionRes 
}
