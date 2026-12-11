package com.moabang.backend.domain.subscription;

import com.moabang.backend.domain.category.Category;
import com.moabang.backend.domain.user.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {

    boolean existsByUserAndCategory(User user, Category category);

    Optional<Subscription> findByUserAndCategory(User user, Category category);

    @EntityGraph(attributePaths = {"category"})
    List<Subscription> findAllByUser(User user);

    @Modifying
    @Query("DELETE FROM Subscription s WHERE s.category = :category")
    void deleteAllByCategory(@Param("category") Category category);
}