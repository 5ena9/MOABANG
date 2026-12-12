import { useCallback, useEffect, useState } from "react";
import BoardHeader from "./components/BoardHeader";
import PostList from "./components/PostList";
import PostForm from "./components/PostForm";
import PostDetail from "./components/PostDetail";
import AuthForm from "./components/AuthForm";

import { getCategories } from "./api/categoryApi";
import {
    getPosts,
    getMyFeed,
    createPost,
    updatePost,
    deletePost,
} from "./api/postApi";
import {
    getMySubscriptions,
    subscribeCategory,
    unsubscribeCategory,
} from "./api/subscriptionApi";

import { TOKEN_KEY, USER_KEY, getErrorMessage } from "./api/client";

import "./App.css";
import "./components/PostStatus.css";

// 새로고침해도 로그인 유지
const loadSavedUser = () => {
    try {
        return JSON.parse(localStorage.getItem(USER_KEY));
    } catch {
        return null;
    }
};

function App() {
    const [categories, setCategories] = useState([]);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [isFeedMode, setIsFeedMode] = useState(false);
    const [keyword, setKeyword] = useState("");
    const [sort, setSort] = useState("latest");

    const [formMode, setFormMode] = useState(null);
    const [selectedPostId, setSelectedPostId] = useState(null);

    const [user, setUser] = useState(loadSavedUser);
    const [isAuthOpen, setIsAuthOpen] = useState(false);

    const [subscribedCategoryIds, setSubscribedCategoryIds] = useState([]);
    const [subscribing, setSubscribing] = useState(false);

    // 토큰 만료 등으로 401이 오면 로그아웃 상태로 전환
    useEffect(() => {
        const handleForcedLogout = () => {
            setUser(null);
            setSubscribedCategoryIds([]);
            setIsFeedMode(false);
        };

        window.addEventListener("auth:logout", handleForcedLogout);

        return () => {
            window.removeEventListener("auth:logout", handleForcedLogout);
        };
    }, []);

    // 로그인 화면 열기
    const openAuth = () => {
        setIsAuthOpen(true);
        setFormMode(null);
        setSelectedPostId(null);
    };

    // 로그인 성공
    const handleAuthSuccess = (data) => {
        const loginUser = {
            userId: data.userId,
            email: data.email,
            name: data.name,
        };

        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(loginUser));

        setUser(loginUser);
        setIsAuthOpen(false);
    };

    // 로그아웃
    const handleLogout = () => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);

        setUser(null);
        setSubscribedCategoryIds([]);
        setIsFeedMode(false);
        setFormMode(null);
        setIsAuthOpen(false);
    };

    // 카테고리 불러오기
    useEffect(() => {
        getCategories()
            .then(setCategories)
            .catch((err) => console.error(err));
    }, []);

    // 로그인 시 구독 카테고리 불러오기
    useEffect(() => {
        if (!user) {
            setSubscribedCategoryIds([]);
            return;
        }

        getMySubscriptions()
            .then(setSubscribedCategoryIds)
            .catch((err) => console.error(err));
    }, [user]);

    // 카테고리 구독 / 구독 취소
    const handleToggleSubscribe = async (categoryId) => {
        if (!user) {
            alert("로그인이 필요합니다.");
            openAuth();
            return;
        }

        if (subscribing) return;

        const isSubscribed = subscribedCategoryIds.includes(categoryId);

        setSubscribing(true);

        try {
            if (isSubscribed) {
                await unsubscribeCategory(categoryId);

                setSubscribedCategoryIds((prev) =>
                    prev.filter((id) => id !== categoryId),
                );
            } else {
                await subscribeCategory(categoryId);

                setSubscribedCategoryIds((prev) => [...prev, categoryId]);
            }
        } catch (err) {
            alert(getErrorMessage(err, "구독 처리에 실패했습니다."));
        } finally {
            setSubscribing(false);
        }
    };

    // 게시글 목록 불러오기
    const loadPosts = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            if (isFeedMode) {
                // 내 피드에는 실제 구독 게시글만 표시
                const data = await getMyFeed();
                setPosts(data);
            } else {
                const data = await getPosts({
                    categoryId: selectedCategoryId,
                    keyword,
                    sort,
                });
                setPosts(data);
            }
        } catch (err) {
            setError(getErrorMessage(err, "게시글을 불러오지 못했습니다."));
        } finally {
            setLoading(false);
        }
    }, [isFeedMode, selectedCategoryId, keyword, sort]);

    useEffect(() => {
        loadPosts();
    }, [loadPosts]);

    // 카테고리 선택
    const handleSelectCategory = (categoryId) => {
        setIsFeedMode(false);
        setSelectedCategoryId(categoryId);
        setSelectedPostId(null);
    };

    // 내 피드 선택
    const handleSelectFeed = () => {
        if (!user) {
            alert("로그인이 필요합니다.");
            openAuth();
            return;
        }

        setIsFeedMode(true);
        setSelectedCategoryId(null);
        setSelectedPostId(null);
        setFormMode(null);
    };

    // 게시글 검색
    const handleSearch = (value) => {
        setIsFeedMode(false);
        setKeyword(value);
        setSelectedPostId(null);
    };

    // 게시글 등록
    const handleCreatePost = async (postData) => {
        try {
            await createPost(postData);

            alert("게시글이 등록되었습니다.");
            setFormMode(null);

            await loadPosts();
        } catch (err) {
            alert(getErrorMessage(err, "게시글 등록에 실패했습니다."));
        }
    };

    const handleUpdatePost = async (postData) => {
        try {
            await updatePost(selectedPostId, postData);

            alert("게시글이 수정되었습니다.");
            setFormMode(null);

            await loadPosts();
        } catch (err) {
            alert(getErrorMessage(err, "게시글 수정에 실패했습니다."));
        }
    };

    // 게시글 삭제
    const handleDeletePost = async (postId) => {
        if (!window.confirm("정말 게시글을 삭제하시겠습니까?")) {
            return;
        }

        try {
            // 실제 게시글은 서버에서 삭제
            await deletePost(postId);

            alert("게시글이 삭제되었습니다.");
            setSelectedPostId(null);

            await loadPosts();
        } catch (err) {
            alert(getErrorMessage(err, "게시글 삭제에 실패했습니다."));
        }
    };

    // 현재 선택된 게시글
    const selectedPost = posts.find((post) => post.id === selectedPostId);

    const selectedCategory = categories.find(
        (cat) => cat.categoryId === selectedCategoryId,
    );

    const isCurrentCategorySubscribed =
        selectedCategory &&
        subscribedCategoryIds.includes(selectedCategory.categoryId);

    // 게시글 목록 화면
    const renderList = () => {
        if (loading) {
            return (
                <div className="placeholder-box">
                    <p>게시글을 불러오는 중입니다…</p>
                </div>
            );
        }

        if (error) {
            return (
                <div className="placeholder-box">
                    <p>{error}</p>
                </div>
            );
        }

        if (isFeedMode && subscribedCategoryIds.length === 0) {
            return (
                <div className="placeholder-box">
                    <p>아직 구독 중인 카테고리가 없습니다.</p>
                    <p className="sub-text">
                        관심 있는 카테고리를 선택해 구독 버튼을 눌러보세요!
                    </p>
                </div>
            );
        }

        return (
            <PostList
                posts={posts}
                categories={categories}
                onSelectPost={setSelectedPostId}
            />
        );
    };

    return (
        <div className="app-container">
            <BoardHeader
                categories={categories}
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={handleSelectCategory}
                isFeedMode={isFeedMode}
                onSelectFeed={handleSelectFeed}
                keyword={keyword}
                onSearch={handleSearch}
                user={user}
                onLogin={openAuth}
                onLogout={handleLogout}
            />

            <main className="board-content">
                {isAuthOpen ? (
                    <AuthForm
                        onSuccess={handleAuthSuccess}
                        onCancel={() => setIsAuthOpen(false)}
                    />
                ) : (
                    <>
                        <div className="board-top">
                            {!formMode && !selectedPostId && (
                                <div className="board-top-left">
                                    {isFeedMode ? (
                                        <span className="feed-badge">
                      구독 중인 카테고리 {subscribedCategoryIds.length}개 ·
                      최신순
                    </span>
                                    ) : (
                                        <select
                                            className="sort-select"
                                            value={sort}
                                            onChange={(e) => setSort(e.target.value)}
                                            aria-label="정렬 기준"
                                        >
                                            <option value="latest">최신순</option>
                                            <option value="deadline">마감 임박순</option>
                                        </select>
                                    )}

                                    {!isFeedMode && selectedCategory && (
                                        <button
                                            type="button"
                                            className={`subscribe-btn ${
                                                isCurrentCategorySubscribed ? "subscribed" : ""
                                            }`}
                                            onClick={() =>
                                                handleToggleSubscribe(selectedCategory.categoryId)
                                            }
                                            disabled={subscribing}
                                        >
                                            {isCurrentCategorySubscribed
                                                ? `✓ ${selectedCategory.name} 구독중`
                                                : `+ ${selectedCategory.name} 구독`}
                                        </button>
                                    )}
                                </div>
                            )}

                            {user && !formMode && !selectedPostId && (
                                <button
                                    type="button"
                                    className="post-create-button"
                                    onClick={() => setFormMode("create")}
                                >
                                    게시글 등록
                                </button>
                            )}
                        </div>

                        {formMode && (
                            <PostForm
                                post={formMode === "edit" ? selectedPost : null}
                                categories={categories}
                                onSubmit={
                                    formMode === "edit" ? handleUpdatePost : handleCreatePost
                                }
                                onCancel={() => setFormMode(null)}
                            />
                        )}

                        {!formMode && selectedPostId && (
                            <PostDetail
                                post={selectedPost}
                                categories={categories}
                                canEdit={Boolean(user)}
                                onBack={() => setSelectedPostId(null)}
                                onEdit={() => setFormMode("edit")}
                                onDelete={handleDeletePost}
                            />
                        )}

                        {!formMode && !selectedPostId && renderList()}
                    </>
                )}
            </main>
        </div>
    );
}

export default App;