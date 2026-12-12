import { useState } from "react";
import "./Auth.css";

export default function BoardHeader({
                                        categories,
                                        selectedCategoryId,
                                        onSelectCategory,
                                        isFeedMode,
                                        onSelectFeed,
                                        keyword,
                                        onSearch,
                                        user,
                                        onLogin,
                                        onLogout,
                                    }) {
    const [inputValue, setInputValue] = useState(keyword);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSearch(inputValue.trim());
    };

    const handleReset = () => {
        setInputValue("");
        onSearch("");
        onSelectCategory(null);
    };

    return (
        <header className="board-header">
            <div className="header-top">
                <div className="brand" onClick={handleReset} role="button" tabIndex={0}>
                    <span className="brand-badge">CAMPUS</span>
                    <h1 className="brand-title">모아방</h1>
                </div>

                <form className="search-form" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        className="search-input"
                        placeholder="제목으로 게시글 검색..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                    />
                    {inputValue && (
                        <button
                            type="button"
                            className="clear-btn"
                            onClick={() => {
                                setInputValue("");
                                onSearch("");
                            }}
                            aria-label="검색어 지우기"
                        >
                            ✕
                        </button>
                    )}
                    <button type="submit" className="search-btn">
                        검색
                    </button>
                </form>

                <div className="auth-area">
                    {user ? (
                        <>
                            <span className="auth-user">{user.name}님</span>
                            <button type="button" className="auth-btn" onClick={onLogout}>
                                로그아웃
                            </button>
                        </>
                    ) : (
                        <button
                            type="button"
                            className="auth-btn primary"
                            onClick={onLogin}
                        >
                            로그인
                        </button>
                    )}
                </div>
            </div>

            <nav className="category-nav" aria-label="게시판 카테고리">
                <button
                    type="button"
                    className={`category-chip ${
                        !isFeedMode && selectedCategoryId === null ? "active" : ""
                    }`}
                    onClick={() => onSelectCategory(null)}
                >
                    전체
                </button>

                {user && (
                    <button
                        type="button"
                        className={`category-chip ${isFeedMode ? "active" : ""}`}
                        onClick={onSelectFeed}
                    >
                        내 피드
                    </button>
                )}

                {categories.map((category) => (
                    <button
                        key={category.categoryId}
                        type="button"
                        className={`category-chip ${
                            !isFeedMode && selectedCategoryId === category.categoryId
                                ? "active"
                                : ""
                        }`}
                        onClick={() => onSelectCategory(category.categoryId)}
                    >
                        {category.name}
                    </button>
                ))}
            </nav>
        </header>
    );
}