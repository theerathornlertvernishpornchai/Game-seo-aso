export type NewsArticle = {
  slug: string;
  gameSlug: string;
  gameTitle: string;
  title: string;
  summary: string;
  category: "เกมเข้าใหม่" | "แนะนำเกม";
  paragraphs: readonly string[];
};

// Add new stories at the top. gameSlug matches the published game in News Intake.
export const newsArticles: readonly NewsArticle[] = [
  {
    slug: "town-drop-on-playroom",
    gameSlug: "town-drop",
    gameTitle: "Town Drop",
    title: "Town Drop เปิดให้ลองเล่นบน PLAYROOM",
    summary: "ทำความรู้จัก Town Drop แล้วเปิดเกมจากท้ายบทความได้เลย",
    category: "เกมเข้าใหม่",
    paragraphs: [
      "Town Drop อยู่ในคลังเกมของ PLAYROOM แล้ว ถ้าเพิ่งเจอเกมนี้เป็นครั้งแรก ลองเปิดจากปุ่มท้ายบทความแล้วดูวิธีเล่นที่แสดงในเกมก่อนเริ่มรอบแรก",
      "ลองเล่นสักรอบเพื่อจับจังหวะของเกม แล้วค่อยกลับมาลองอีกครั้งเพื่อดูว่ารอบที่สองไปได้ไกลขึ้นไหม เกมเปิดในเบราว์เซอร์และกลับมาที่คลังเกมได้จากหน้าเล่น",
    ],
  },
  {
    slug: "chikenroad-first-run",
    gameSlug: "chikenroad",
    gameTitle: "Chikenroad",
    title: "ลองพาไก่ข้ามถนนใน Chikenroad",
    summary: "ก่อนออกตัว ลองดูจังหวะรถแล้วค่อยเลือกช่องว่างที่จะข้าม",
    category: "แนะนำเกม",
    paragraphs: [
      "Chikenroad ให้คุณพาไก่ข้ามถนน ลองสังเกตทิศทางรถในเลนถัดไปก่อนขยับ แล้วค่อยข้ามเมื่อเห็นช่องว่าง",
      "ถ้ารอบแรกจบเร็ว ลองเริ่มใหม่แล้วจดจำเลนที่พลาด จุดไหนที่เคยรีบข้าม ลองรออีกจังหวะในรอบถัดไป กดปุ่มด้านล่างเพื่อเข้าเกมได้เลย",
    ],
  },
];

export function getNewsArticle(slug: string) {
  return newsArticles.find((article) => article.slug === slug);
}
