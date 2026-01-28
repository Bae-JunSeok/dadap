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
        List<LocalDate> dates = interviewRepository.findFinishedDatesDesc(userId, 365);

        if(dates.isEmpty()){
            return new StreakResponse(0, List.of());
        }

        Set<LocalDate> finishedSet = new HashSet<>(dates);
        LocalDate today = LocalDate.now();

        LocalDate anchor;
        if(finishedSet.contains(today)){
            anchor = today;
        } else if(finishedSet.contains(today.minusDays(1))){
            anchor = today.minusDays(1);
        } else {
            return new StreakResponse(0, List.of());
        }
        List<LocalDate> streakDates = new ArrayList<>();
        for(LocalDate d = anchor; finishedSet.contains(d); d = d.minusDays(1)){
            streakDates.add(d);
        }
        Collections.reverse(streakDates);

        return new StreakResponse(streakDates.size(), streakDates);
    }
}
