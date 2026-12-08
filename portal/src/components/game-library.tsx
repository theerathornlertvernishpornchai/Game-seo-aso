"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Game } from "@/lib/games";

type Props = { games: Game[]; installedSlugs: string[] };

export function GameLibrary({ games, installedSlugs }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ทั้งหมด");
  const categories = useMemo(
    () => ["ทั้งหมด", ...new Set(games.map((game) => game.category?.name).filter((value): value is string => Boolean(value)))],
    [games],
  );
  const filtered = games.filter((game) => {
    const searchable = `${game.title} ${game.description} ${(game.tags || []).join(" ")}`.toLocaleLowerCase("th");
    return searchable.includes(query.trim().toLocaleLowerCase("th")) &&
      (category === "ทั้งหมด" || game.category?.name === category);
  });

  return (
    <section className="library" id="games" aria-labelledby="library-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">เลือกเกมที่ใช่</p>
          <h2 id="library-title">เกมทั้งหมด <span>{games.length.toString().padStart(2, "0")}</span></h2>
        </div>
        <label className="search-box">
          <span className="sr-only">ค้นหาเกม</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ค้นหาเกม..." />
          <kbd>/</kbd>
        </label>
      </div>

      <div className="filter-row" aria-label="กรองตามหมวดเกม">
        {categories.map((item) => (
          <button
            className={`filter-chip ${category === item ? "is-selected" : ""}`}
            key={item}
            onClick={() => setCategory(item)}
            type="button"
          >
            {item}
          </button>
        ))}
      </div>

      {filtered.length ? (
        <div className="game-grid">
          {filtered.map((game, index) => {
            const isInstalled = installedSlugs.includes(game.slug);
            return (
              <Link className="game-card" href={`/games/${game.slug}`} key={game.slug}>
                <div className={`game-art art-${index % 4}`}>
                  <div className="art-topline"><span>GAME NO. {String(index + 1).padStart(2, "0")}</span><span>✦</span></div>
                  <span className="art-orbit orbit-one" />
                  <span className="art-orbit orbit-two" />
                  <span className="art-token">{game.tags?.[0]?.slice(0, 1).toUpperCase() || "G"}</span>
                  <span className="art-label">{game.category?.name || "เกม"}</span>
                </div>
                <div className="game-card-copy">
                  <div className="card-title-row">
                    <h3>{game.title}</h3>
                    <span className={`play-state ${isInstalled ? "ready" : "pending"}`}>
                      <i />{isInstalled ? "พร้อมเล่น" : "รอซิงก์"}
                    </span>
                  </div>
                  <p>{game.description || "เกมเบราว์เซอร์ เล่นได้ทันที"}</p>
                  <div className="card-bottom">
                    <span>{game.tags?.slice(0, 2).join(" · ") || "เล่นบนเว็บ"}</span>
                    <span className="card-arrow" aria-hidden="true">＋</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-icon">⌕</span>
          <h3>{games.length ? "ยังไม่เจอเกมที่ค้นหา" : "ยังไม่มีเกมเผยแพร่"}</h3>
          <p>{games.length ? "ลองเปลี่ยนคำค้นหรือเลือกหมวดอื่น" : "เกมที่เผยแพร่และเข้าถึงได้ด้วย consumer key จะแสดงที่นี่"}</p>
        </div>
      )}
    </section>
  );
}
