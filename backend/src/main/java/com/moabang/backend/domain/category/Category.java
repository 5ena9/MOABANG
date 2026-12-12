package com.moabang.backend.domain.category;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "category")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long categoryId;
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
}