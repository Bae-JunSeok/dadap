package com.example.dapdap.boards.repository;

import com.example.dapdap.boards.entity.BoardComment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BoardCommentRepository extends JpaRepository<BoardComment, Long> {
    List<BoardComment> findByPost_IdOrderByCreatedAtAsc(Long postId);
}
