package com.example.dapdap.boards.repository;

import com.example.dapdap.boards.entity.BoardPost;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BoardPostRepository extends JpaRepository<BoardPost, Long> {
    List<BoardPost> findAllByOrderByCreatedAtDesc();

    List<BoardPost> findAllByOrderByLikesDescCreatedAtDesc();

    List<BoardPost> findAllByOrderByViewsDescCreatedAtDesc();
}
