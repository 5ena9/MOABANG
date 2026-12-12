package com.moabang.backend.domain.post;

import com.moabang.backend.domain.category.Category;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {

    @Transactional
    @Modifying(clearAutomatically = true)
    @Query("UPDATE Post p SET p.status = true WHERE p.status = false AND p.deadline < :now")
    int expireOverduePosts(@Param("now") LocalDateTime now);

    @Modifying
    @Query("UPDATE Post p SET p.category = :to WHERE p.category = :from")
    int moveCategory(@Param("from") Category from, @Param("to") Category to);

    @Query("""
            SELECT p FROM Post p
            LEFT JOIN FETCH p.category c
            LEFT JOIN FETCH p.user u
            Where (:categoryId IS NULL OR c.categoryId = :categoryId)
            AND (:keyword IS NULL OR p.title LIKE CONCAT('%',:keyword,"%"))
            AND (:createdFrom IS NULL OR p.createdAt >= : createdFrom)
            AND (:deadlineFrom IS NULL OR p.deadline >= : deadlineFrom)
            AND (:deadlineTo IS NULL OR p.deadline < :deadlineTo)
            """)
    List<Post> search(@Param("categoryId") Long categoryId,
                      @Param("keyword") String keyword,
                      @Param("createdFrom") LocalDateTime createdFrom,
                      @Param("deadlineFrom") LocalDateTime deadlineFrom,
                      @Param("deadlineTo") LocalDateTime deadlineTo,
                      Sort sort);

    @EntityGraph(attributePaths = {"category", "user"})
    List<Post> findByCategoryInOrderByCreatedAtDescIdDesc(List<Category> categories);
}