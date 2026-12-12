package com.moabang.backend.domain.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

public class AuthDtos {

    @Getter
    @AllArgsConstructor
    public static class AuthResponse {
        private String token;
        private Long userId;
        private String email;
        private String name;
    }

    @Getter
    @NoArgsConstructor
    public static class GoogleLoginRequest {
        @jakarta.validation.constraints.NotBlank(message = "구글 인증 토큰이 필요합니다.")
        private String credential;
    }
}