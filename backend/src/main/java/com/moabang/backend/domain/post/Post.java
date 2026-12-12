package com.moabang.backend.domain.post;

import com.moabang.backend.domain.category.Category;
import com.moabang.backend.domain.user.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.ZoneId;
import java.time.LocalDateTime;

@Entity
@Table(name = "posts")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Post {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(length = 1000)
    private String imagePath;

    private LocalDateTime deadline;

    @Builder.Default
    @Column(nullable = false)
    private Boolean status = false;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.status == null) {
            this.status = false;
        }
    }

    public void update(String title, String content) {
        this.title = title;
        this.content = content;
    }

    public void update(String title, String content, Category category,
                       LocalDateTime deadline) {
        this.title = title;
        this.content = content;
        this.category = category;
        this.deadline = deadline;
    }

    public void update(Category category, String title, String content,
                       String imagePath, LocalDateTime deadline) {
        this.category = category;
        this.title = title;
        this.content = content;
        this.imagePath = imagePath;
        this.deadline = deadline;

        if(deadline ==null||deadline.isAfter(LocalDateTime.now(ZoneId.of("Asia/Seoul")))){
            this.status = false;
        }
    }



    public void closePost() {
        this.status = true;
    }
}
