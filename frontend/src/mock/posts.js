// 백엔드 GET /api/posts 응답(PostResponse: id, title, content, createdAt)과 같은 모양의 Mock Data
// categoryId는 카테고리 필터 확인용으로 추가 (Post-Category 연관관계 추가 후 백엔드 응답에 포함 예정)
export const mockPosts = [
  {
    id: 1,
    categoryId: 3,
    title: '가을 찬양집회 안내',
    content: '12월 5일(금) 저녁 7시, 효암채플에서 가을 찬양집회가 열립니다.\n누구나 참여할 수 있으니 많은 관심 부탁드립니다!',
    createdAt: '2026-11-28T10:00:00',
  },
  {
    id: 2,
    categoryId: 4,
    title: '웹 동아리 신입 부원 모집',
    content: 'React와 Spring Boot를 함께 공부할 신입 부원을 모집합니다.\n경험이 없어도 괜찮아요. 매주 목요일 저녁 스터디를 진행합니다.',
    createdAt: '2026-11-29T12:00:00',
  },
  {
    id: 3,
    categoryId: 1,
    title: '동계 방학 기숙사 퇴사 신청 안내',
    content: '동계 방학 퇴사 신청은 12월 15일까지입니다. 생활관 홈페이지에서 신청해 주세요.',
    createdAt: '2026-11-27T09:30:00',
  },
  {
    id: 4,
    categoryId: 5,
    title: '학관 앞에서 에어팟 케이스 주웠어요',
    content: '11월 29일 오후 학관 앞 벤치에서 흰색 에어팟 케이스를 주웠습니다. 학생지원팀에 맡겨 두었어요.',
    createdAt: '2026-11-29T16:20:00',
  },
  {
    id: 5,
    categoryId: 2,
    title: '세미나실 대여 가능 시간 공유',
    content: '이번 주 금요일 오후 2시~6시 뉴턴홀 세미나실이 비어 있습니다. 필요한 분은 연락 주세요.',
    createdAt: '2026-11-30T08:45:00',
  },
];
