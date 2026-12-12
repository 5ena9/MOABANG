import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { googleLogin } from '../api/authApi';
import { getErrorMessage } from '../api/client';
import './Post.css';
import './Auth.css';

export default function AuthForm({ onSuccess, onCancel }) {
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

    return (
        <div className="post-form auth-form">
            <h2>로그인</h2>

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

            {submitting && <p className="google-domain-hint">로그인 처리 중…</p>}
            {error && <p className="form-error">{error}</p>}

            <div className="form-actions">
                <button type="button" onClick={onCancel} disabled={submitting}>
                    취소
                </button>
            </div>
        </div>
    );
}