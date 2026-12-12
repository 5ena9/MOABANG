import "./Post.css";

export const formatDate = (value) =>
  value ? value.slice(0, 10).replaceAll("-", ".") : "";
export const formatDday = (daysLeft) =>
  daysLeft === 0 ? "D-DAY" : `D-${daysLeft}`;

// 게시글 목록: 서버가 검색·정렬해서 준 목록을 그대로 보여 준다.
export default function PostList({ posts, categories, onSelectPost }) {
  // 응답의 categoryName을 쓰고, 없으면 카테고리 목록에서 찾는다.
  const getCategoryName = (post) =>
    post.categoryName ??
    categories.find((c) => c.categoryId === post.categoryId)?.name;

  if (posts.length === 0) {
    return (
      <div className="placeholder-box">
        <p>조건에 맞는 게시글이 없습니다.</p>
      </div>
    );
  }

  return (
    <ul className="post-list">
      {posts.map((post) => (
        <li key={post.id}>
          <button
            type="button"
            className={`post-card ${post.expired ? "expired" : ""}`}
            onClick={() => onSelectPost(post.id)}
          >
            <div className="post-card-top">
              {getCategoryName(post) && (
                <span className="post-badge">{getCategoryName(post)}</span>
              )}
              {post.expired && <span className="post-badge expired">마감</span>}
              {post.daysLeft != null && (
                <span
                  className={`post-badge dday ${post.daysLeft <= 3 ? "urgent" : ""}`}
                >
                  {formatDday(post.daysLeft)}
                </span>
              )}
            </div>

            <h3 className="post-card-title">{post.title}</h3>
            {post.imagePath && (
              <img
                className="post-card-image"
                src={post.imagePath}
                alt={post.title}
              />
            )}
            <p className="post-card-preview">{post.content}</p>

            <div className="post-meta-row">
              <span className="post-meta">
                작성 {formatDate(post.createdAt)}
              </span>
              {post.deadline && (
                <span
                  className={`post-deadline ${post.expired ? "expired" : ""}`}
                >
                  마감 {formatDate(post.deadline)}
                </span>
              )}
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}
