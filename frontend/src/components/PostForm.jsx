import { useState } from "react";
import client from "../api/client";
import "./Post.css";

export default function PostForm({ post, categories, onSubmit, onCancel }) {
  const isEdit = Boolean(post);

  const [title, setTitle] = useState(post?.title || "");
  const [content, setContent] = useState(post?.content || "");
  const [categoryId, setCategoryId] = useState(
    post?.categoryId ?? categories[0]?.categoryId ?? "",
  );
  const [imageUrl, setImageUrl] = useState(post?.imagePath || "");
  const [deadline, setDeadline] = useState(
    post?.deadline ? post.deadline.slice(0, 10) : "",
  );
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  // 이미지 업로드
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    setError("");

    try {
      const response = await client.post("/api/files/images", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setImageUrl(response.data.imageUrl);
    } catch (error) {
      setError(
        error.response?.data?.message || "이미지 업로드에 실패했습니다.",
      );
    } finally {
      setUploading(false);
    }
  };

  // 게시글 등록 및 수정
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim() || !categoryId) {
      setError("카테고리, 제목, 내용을 모두 입력해 주세요.");
      return;
    }

    if (uploading) {
      setError("이미지 업로드가 완료될 때까지 기다려 주세요.");
      return;
    }

    onSubmit({
      title: title.trim(),
      content: content.trim(),
      categoryId: Number(categoryId),
      imagePath: imageUrl,
      deadline: deadline ? `${deadline}T23:59:59` : null,
    });
  };

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <h2>{isEdit ? "게시글 수정" : "게시글 등록"}</h2>

      <label htmlFor="post-category">카테고리</label>
      <select
        id="post-category"
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
      >
        {categories.map((category) => (
          <option key={category.categoryId} value={category.categoryId}>
            {category.name}
          </option>
        ))}
      </select>

      <label htmlFor="post-title">제목</label>
      <input
        id="post-title"
        type="text"
        value={title}
        maxLength={100}
        placeholder="제목을 입력하세요."
        onChange={(e) => setTitle(e.target.value)}
      />

      <label htmlFor="post-content">내용</label>
      <textarea
        id="post-content"
        value={content}
        rows={10}
        placeholder="내용을 입력하세요."
        onChange={(e) => setContent(e.target.value)}
      />
      <label htmlFor="post-deadline">마감일 (선택)</label>
      <input
        id="post-deadline"
        type="date"
        value={deadline}
        min={new Date().toLocaleDateString("sv-SE")}
        onClick={(e) => e.target.showPicker?.()}
        onChange={(e) => setDeadline(e.target.value)}
      />

      <label htmlFor="post-image">이미지 첨부</label>
      <input
        id="post-image"
        type="file"
        accept="image/png, image/jpeg, image/gif"
        onChange={handleImageUpload}
        disabled={uploading}
      />

      {uploading && <p>이미지 업로드 중...</p>}

      {imageUrl && (
        <div>
          <p>이미지 미리보기</p>
          <img
            src={imageUrl}
            alt="첨부 이미지"
            style={{
              maxWidth: "300px",
              maxHeight: "300px",
              objectFit: "contain",
              marginTop: "10px",
            }}
          />
        </div>
      )}

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="button" onClick={onCancel}>
          취소
        </button>

        <button type="submit" disabled={uploading}>
          {uploading
            ? "이미지 업로드 중..."
            : isEdit
              ? "수정 완료"
              : "등록하기"}
        </button>
      </div>
    </form>
  );
}
