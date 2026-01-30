package com.example.dapdap.interview.service;

import com.example.dapdap.interview.dto.response.StreakResponse;
import com.example.dapdap.interview.repository.InterviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class InterviewStreakService {
    private final InterviewRepository interviewRepository;
    public StreakResponse getCurrentStreak(long userId){
        List<java.sql.Date> sqlDates = interviewRepository.findAllFinishedDatesDesc(userId);
        List<LocalDate> allDates = sqlDates.stream()
                .map(java.sql.Date::toLocalDate)
                .toList();
        if(allDates.isEmpty()){
            return new StreakResponse(0, List.of());
        }

        // 2) 스트릭 계산용 (기존 로직 그대로, 필요시 365일 제한 유지/제거 선택)
        List<LocalDate> dates = allDates;

        if(dates.isEmpty()){
            return new StreakResponse(0, allDates);
        }

        Set<LocalDate> finishedSet = new HashSet<>(dates);
        LocalDate today = LocalDate.now();

        LocalDate anchor;
        if(finishedSet.contains(today)){
            anchor = today;
        } else if(finishedSet.contains(today.minusDays(1))){
            anchor = today.minusDays(1);
        } else {
            return new StreakResponse(0, allDates);
        }

        List<LocalDate> streakDates = new ArrayList<>();
        for(LocalDate d = anchor; finishedSet.contains(d); d = d.minusDays(1)){
            streakDates.add(d);
        }
        Collections.reverse(streakDates);

        // 여기서 streakDates 대신 allDates를 내려줌
        return new StreakResponse(streakDates.size(), allDates);
    }
}
