package com.example.dapdap.interview.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class NextQuestionResponse {
    private Long interviewId;
    private Long turnId;
    private int turnIndex;
    private String questionText;
    private boolean isFollowUp;
    private Long parentTurnId; // 硫붿씤 吏덈Ц?대㈃ null
    private List<String> keywords;
}
