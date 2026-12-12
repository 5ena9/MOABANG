import { formatDate, formatDday } from "./PostList";
import "./Post.css";

// 게시글 상세 화면
export default function PostDetail({
  post,
  categories,
  canEdit,
  onBack,
  onEdit,
  onDelete,
}) {
  if (!post) {
    return (
      <div className="placeholder-box">
        <p>존재하지 않는 게시글입니다.</p>
        <button type="button" className="post-back" onClick={onBack}>
          ← 목록으로
        </button>
      </div>
    );
  }

  const categoryName =
    post.categoryName ??
    categories.find((c) => c.categoryId === post.categoryId)?.name;

  return (
    <article className="post-detail">
      <button type="button" className="post-back" onClick={onBack}>
        ← 목록으로
      </button>

      <div className="post-card-top">
        {categoryName && <span className="post-badge">{categoryName}</span>}
        {post.expired && <span className="post-badge expired">마감</span>}
        {post.daysLeft != null && (
          <span
            className={`post-badge dday ${post.daysLeft <= 3 ? "urgent" : ""}`}
          >
            {formatDday(post.daysLeft)}
          </span>
        )}
      </div>

      <h2 className="post-detail-title">{post.title}</h2>

      <div className="post-meta-row">
        {post.authorName && (
          <span className="post-meta">{post.authorName}</span>
        )}
        <span className="post-meta">작성일 {formatDate(post.createdAt)}</span>
        {post.deadline && (
          <span className={`post-deadline ${post.expired ? "expired" : ""}`}>
            마감일 {formatDate(post.deadline)}
          </span>
        )}
      </div>

      {post.imagePath && (
        <img
          className="post-detail-image"
          src={post.imagePath}
          alt={`${post.title} 이미지`}
        />
      )}

      <p className="post-detail-content">{post.content}</p>

      {canEdit && (
        <div className="post-detail-actions">
          <button type="button" onClick={onEdit}>
            게시글 수정
          </button>
          <button type="button" onClick={() => onDelete(post.id)}>
            게시글 삭제
          </button>
        </div>
      )}
    </article>
  );
}
