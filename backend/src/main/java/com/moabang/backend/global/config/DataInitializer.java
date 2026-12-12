package com.moabang.backend.global.config;

import com.moabang.backend.domain.category.Category;
import com.moabang.backend.domain.category.CategoryRepository;
import com.moabang.backend.domain.post.PostRepository;
import com.moabang.backend.domain.subscription.SubscriptionRepository;
import com.moabang.backend.domain.user.User;
import com.moabang.backend.domain.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final PostRepository postRepository;
    private final SubscriptionRepository subscriptionRepository;

    // 화면에 보일 카테고리와 순서
    private static final List<String> CATEGORY_NAMES = List.of(
            "공지", "행사/공연", "장사", "리쿠르팅", "설문조사",
            "분실물", "홍보글", "총학공지", "신앙", "기타"
    );

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() == 0) {
            userRepository.save(User.builder()
                    .email("yunsena@handong.ac.kr")
                    .password("1234")
                    .name("윤세나")
                    .build());
        }

        syncCategories();
    }

    // 서버가 켜질 때마다 카테고리를 CATEGORY_NAMES와 똑같이 맞춘다
    private void syncCategories() {
        // 1. 학회/동아리 → 리쿠르팅 (id가 그대로라 글·구독이 유지된다)
        categoryRepository.findByName("학회/동아리").ifPresent(category -> {
            if (categoryRepository.findByName("리쿠르팅").isEmpty()) {
                category.rename("리쿠르팅");
            }
        });

        // 2. 목록 순서대로: 없으면 만들고, 순서와 관리자 전용 여부를 맞춘다
        for (int i = 0; i < CATEGORY_NAMES.size(); i++) {
            String name = CATEGORY_NAMES.get(i);
            Category category = categoryRepository.findByName(name)
                    .orElseGet(() -> categoryRepository.save(Category.builder().name(name).build()));
            category.updateSetting(i + 1, name.equals("공지"));
        }

        // 3. 공간 대여 삭제: 글은 기타로 옮기고, 구독은 지운 뒤 삭제
        categoryRepository.findByName("공간 대여").ifPresent(old -> {
            Category etc = categoryRepository.findByName("기타").orElseThrow();
            postRepository.moveCategory(old, etc);
            subscriptionRepository.deleteAllByCategory(old);
            categoryRepository.delete(old);
        });
    }
}