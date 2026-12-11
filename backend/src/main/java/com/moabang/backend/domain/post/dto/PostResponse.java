package com.moabang.backend.domain.post.dto;

import com.moabang.backend.domain.post.Post;
import jakarta.persistence.Column;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;


@Getter
public class PostResponse {

    private final Long id;
    private final String title;
    private final String content;
    private final LocalDateTime createdAt;
    private final Long categoryId;
    private final String categoryName;
    private final String authorName;
    private final LocalDateTime deadline;
    private final boolean status;
    private final boolean expired;
    private final Long daysLeft;
    private final String imagePath;

    @Column(nullable = false, unique = true, length = 30)
    private String name;

    @Column(nullable = false)
    private int sortOrder;

    @Column(nullable = false)
    private boolean adminOnly;

    public void rename(String name) {
        this.name = name;
    }

    public void updateSetting(int sortOrder, boolean adminOnly) {
        this.sortOrder = sortOrder;
        this.adminOnly = adminOnly;
    }


    public PostResponse(Post post) {
        this.id = post.getId();
        this.title = post.getTitle();
        this.content = post.getContent();
        this.createdAt = post.getCreatedAt();
        this.categoryId = post.getCategory() != null
                ? post.getCategory().getCategoryId()
                : null;
        this.categoryName = post.getCategory() != null
                ? post.getCategory().getName()
                : null;
        this.authorName = post.getUser() != null
                ? post.getUser().getName()
                : null;
        this.deadline = post.getDeadline();
        this.status = post.getStatus();
        this.expired = this.status ||(this.deadline!= null
                && this.deadline.isBefore(LocalDateTime.now(ZoneId.of("Asia/Seoul"))));
        if (this.deadline != null && !this.expired) {
            LocalDate today = LocalDate.now(ZoneId.of("Asia/Seoul"));
            this.daysLeft = ChronoUnit.DAYS.between(today, this.deadline.toLocalDate());
        } else {
            this.daysLeft = null;
        }
        this.imagePath = post.getImagePath();
    }
}
