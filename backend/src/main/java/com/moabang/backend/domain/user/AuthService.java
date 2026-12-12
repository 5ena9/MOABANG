package com.moabang.backend.domain.user;

import com.moabang.backend.config.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Value("${google.client-id:}")
    private String googleClientId;

    private String validateAndNormalizeHandongEmail(String rawEmail) {
        String email = rawEmail != null ? rawEmail.trim().toLowerCase() : "";
        if (!email.endsWith("@handong.ac.kr") && !email.endsWith("@handong.edu")) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "한동대학교 이메일(@handong.ac.kr, @handong.edu)만 사용할 수 있습니다."
            );
        }
        return email;
    }

    public AuthDtos.AuthResponse signup(AuthDtos.SignupRequest request) {
        String email = validateAndNormalizeHandongEmail(request.getEmail());

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이미 가입된 이메일입니다.");
        }

        User user = User.builder()
                .email(email)
                .password(passwordEncoder.encode(request.getPassword()))
                .name(request.getName().trim())
                .build();

        User saved = userRepository.save(user);
        String token = jwtUtil.createToken(saved.getEmail());

        return new AuthDtos.AuthResponse(token, saved.getUserId(), saved.getEmail(), saved.getName());
    }

    @Transactional(readOnly = true)
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        String email = validateAndNormalizeHandongEmail(request.getEmail());

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "이메일 또는 비밀번호가 올바르지 않습니다."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "이메일 또는 비밀번호가 올바르지 않습니다.");
        }

        String token = jwtUtil.createToken(user.getEmail());
        return new AuthDtos.AuthResponse(token, user.getUserId(), user.getEmail(), user.getName());
    }

    public AuthDtos.AuthResponse googleLogin(String credential) {
        if (googleClientId == null || googleClientId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "서버에 Google Client ID가 설정되지 않았습니다.");
        }

        Map<String, Object> tokenInfo;
        try {
            tokenInfo = RestClient.create()
                    .get()
                    .uri("https://oauth2.googleapis.com/tokeninfo?id_token={idToken}", credential)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "유효하지 않은 구글 인증 토큰입니다.");
        }

        if (tokenInfo == null || !googleClientId.equals(String.valueOf(tokenInfo.get("aud")))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "구글 클라이언트 정보가 일치하지 않습니다.");
        }

        if (!"true".equalsIgnoreCase(String.valueOf(tokenInfo.get("email_verified")))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "이메일 인증이 완료되지 않은 구글 계정입니다.");
        }

        String email = validateAndNormalizeHandongEmail(
                tokenInfo.get("email") != null ? String.valueOf(tokenInfo.get("email")) : ""
        );

        String rawName = tokenInfo.get("name") != null
                ? String.valueOf(tokenInfo.get("name")).trim()
                : "";
        if (rawName.isEmpty()) {
            rawName = email.substring(0, email.indexOf('@'));
        }
        if (rawName.length() > 50) {
            rawName = rawName.substring(0, 50);
        }

        final String finalName = rawName;
        User user = userRepository.findByEmail(email)
                .orElseGet(() -> userRepository.save(
                        User.builder()
                                .email(email)
                                .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                                .name(finalName)
                                .build()
                ));

        String token = jwtUtil.createToken(user.getEmail());
        return new AuthDtos.AuthResponse(token, user.getUserId(), user.getEmail(), user.getName());
    }
}