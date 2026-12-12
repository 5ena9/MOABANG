import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { googleLogin, login, signup } from '../api/authApi';
import { getErrorMessage } from '../api/client';
import './Post.css';
import './Auth.css';

const isHandongEmail = (email) =>
    email.endsWith('@handong.ac.kr') || email.endsWith('@handong.edu');

// mode: 'login' | 'signup'
export default function AuthForm({ mode, onSuccess, onSwitchMode, onCancel }) {
    const isSignup = mode === 'signup';

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleGoogleSuccess = async (credentialResponse) => {
        setError('');
        setSubmitting(true);
        try {
            const data = await googleLogin(credentialResponse.credential);
            onSuccess(data);
        } catch (err) {
            setError(
                getErrorMessage(
                    err,
                    '한동대학교 이메일(@handong.ac.kr, @handong.edu)로만 로그인할 수 있습니다.'
                )
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail || !password || (isSignup && !name.trim())) {
            setError(
                isSignup
                    ? '이름, 이메일, 비밀번호를 모두 입력해 주세요.'
                    : '이메일과 비밀번호를 입력해 주세요.'
            );
            return;
        }

        if (!isHandongEmail(normalizedEmail)) {
            setError('한동대학교 이메일(@handong.ac.kr, @handong.edu)만 사용할 수 있습니다.');
            return;
        }

        setSubmitting(true);
        try {
            const data = isSignup
                ? await signup({ name: name.trim(), email: normalizedEmail, password })
                : await login({ email: normalizedEmail, password });
            onSuccess(data);
        } catch (err) {
            const fallback = isSignup
                ? '회원가입에 실패했습니다. 이미 가입된 이메일인지 확인해 주세요.'
                : '이메일 또는 비밀번호가 올바르지 않습니다.';
            const status = err.response?.status;
            setError(status && status < 500 ? getErrorMessage(err, fallback) : fallback);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form className="post-form auth-form" onSubmit={handleSubmit}>
            <h2>{isSignup ? '회원가입' : '로그인'}</h2>

            <div className="google-auth-box">
                <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => setError('구글 로그인 창을 불러오지 못했습니다.')}
                    text="continue_with"
                    shape="rectangular"
                    width="100%"
                />
                <p className="google-domain-hint">
                    한동대학교 계정(@handong.ac.kr, @handong.edu)만 로그인 가능합니다.
                </p>
            </div>

            <div className="auth-divider">
                <span>또는 이메일로 계속하기</span>
            </div>

            {isSignup && (
                <>
                    <label htmlFor="auth-name">이름</label>
                    <input
                        id="auth-name"
                        type="text"
                        value={name}
                        maxLength={50}
                        placeholder="이름을 입력하세요."
                        onChange={(e) => setName(e.target.value)}
                    />
                </>
            )}

            <label htmlFor="auth-email">이메일</label>
            <input
                id="auth-email"
                type="email"
                value={email}
                autoComplete="email"
                placeholder="example@handong.ac.kr"
                onChange={(e) => setEmail(e.target.value)}
            />

            <label htmlFor="auth-password">비밀번호</label>
            <input
                id="auth-password"
                type="password"
                value={password}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                placeholder="비밀번호를 입력하세요."
                onChange={(e) => setPassword(e.target.value)}
            />

            {error && <p className="form-error">{error}</p>}

            <div className="form-actions">
                <button type="button" onClick={onCancel}>
                    취소
                </button>
                <button type="submit" disabled={submitting}>
                    {submitting ? '처리 중…' : isSignup ? '가입하기' : '로그인'}
                </button>
            </div>

            <p className="auth-switch">
                {isSignup ? '이미 계정이 있나요?' : '아직 계정이 없나요?'}
                <button type="button" onClick={onSwitchMode}>
                    {isSignup ? '로그인' : '회원가입'}
                </button>
            </p>
        </form>
    );
}