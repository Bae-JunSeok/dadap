package com.example.dapdap.boards.repository;

import com.example.dapdap.boards.entity.BoardPostLike;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BoardPostLikeRepository extends JpaRepository<BoardPostLike, Long> {
    Optional<BoardPostLike> findByPost_IdAndUser_Id(Long postId, Long userId);
}
