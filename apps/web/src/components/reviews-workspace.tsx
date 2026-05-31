"use client";

import { useMemo, useState } from "react";
import { acknowledgeReviewAction, createReviewCycleAction } from "@/app/actions";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import { RadarChart } from "@/components/charts";
import type { User } from "@/lib/types";

type ReviewEntry = {
  id: string; cycleId: string; cycleName: string;
  reviewee: User; reviewer: User; type: string; status: string;
  rating: number; achievements: string; nextGoals: string;
  kpiScoreSnapshot: number; okrScoreSnapshot: number;
  reviewScore: number; performanceScore: number;
  bonusMultiplier: number; bonusAmount: number;
  answers: { question: string; answer: string }[];
};

type Props = {
  currentUser: User;
  cycles: { id: string; name: string; type: string; status: string; startDate: string; endDate: string; reviewTypes: string[] }[];
  entries: ReviewEntry[];
  users: User[];
};

export function ReviewsWorkspace(props: Props) {
  const [entries, setEntries] = useState(props.entries);
  const [activeEntryId, setActiveEntryId] = useState(props.entries[0]?.id ?? "");
  const [ratingDraft, setRatingDraft] = useState("4");
  const [achievementsDraft, setAchievementsDraft] = useState("");
  const [nextGoalsDraft, setNextGoalsDraft] = useState("");
  const [bonusSlider, setBonusSlider] = useState("1.0");
  const [activeTab, setActiveTab] = useState("my-reviews");

  const activeEntry = entries.find((e) => e.id === activeEntryId) ?? entries[0];
  const myEntries = useMemo(() => entries.filter((e) => e.reviewer.id === props.currentUser.id || e.reviewee.id === props.currentUser.id), [entries, props.currentUser.id]);

  const radarData = useMemo(() => {
    if (!activeEntry) return [];
    return [
      { category: "KPI", score: activeEntry.kpiScoreSnapshot },
      { category: "OKR", score: activeEntry.okrScoreSnapshot },
      { category: "Review", score: activeEntry.reviewScore },
      { category: "Performance", score: activeEntry.performanceScore }
    ];
  }, [activeEntry]);

  async function handleSubmitReview() {
    if (!activeEntry) return;
    const rating = Number(ratingDraft);
    await fetch(`/api/reviews/entries/${activeEntry.id}/submit`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, achievements: achievementsDraft, nextGoals: nextGoalsDraft })
    });
    const reviewScore = Math.round((rating / 5) * 100);
    const perf = Math.round(activeEntry.kpiScoreSnapshot * 0.5 + activeEntry.okrScoreSnapshot * 0.3 + reviewScore * 0.2);
    setEntries((current) => current.map((e) => e.id === activeEntry.id ? { ...e, status: "SUBMITTED", rating, achievements: achievementsDraft, nextGoals: nextGoalsDraft, reviewScore, performanceScore: perf } : e));
  }

  async function handleBonusSimulate() {
    if (!activeEntry) return;
    await fetch("/api/reports/bonus-simulate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ multiplier: Number(bonusSlider) })
    });
  }

  return (
    <div className="page-grid">
      <Card>
        <div className="toolbar" style={{ gap: 4 }}>
          {["my-reviews", "peer-reviews", "cycles"].map((tab) => (
            <button key={tab} type="button" className={`ghost-button ${activeTab === tab ? "active" : ""}`} onClick={() => setActiveTab(tab)}>
              {tab === "my-reviews" ? "My reviews" : tab === "peer-reviews" ? "Peer reviews" : "Cycles"}
            </button>
          ))}
        </div>
      </Card>

      {activeTab === "cycles" && (
        <>
          <Card>
            <SectionTitle>Create cycle</SectionTitle>
            <form action={createReviewCycleAction} className="project-grid">
              <input className="input" name="name" defaultValue="Q4 2026 Review" />
              <select className="select" name="type" defaultValue="QUARTERLY">
                <option value="QUARTERLY">Quarterly</option>
                <option value="SEMI_ANNUAL">Semi-annual</option>
                <option value="ANNUAL">Annual</option>
              </select>
              <input className="input" type="date" name="startDate" />
              <input className="input" type="date" name="endDate" />
              <label><input type="checkbox" name="reviewTypes" value="SELF" defaultChecked /> Self</label>
              <label><input type="checkbox" name="reviewTypes" value="MANAGER" defaultChecked /> Manager</label>
              <label><input type="checkbox" name="reviewTypes" value="PEER" defaultChecked /> Peer</label>
              <button className="button" type="submit">Create</button>
            </form>
          </Card>

          <Card>
            <SectionTitle>Cycles</SectionTitle>
            {props.cycles.map((c) => (
              <div key={c.id} className="task-card">
                <div className="row"><strong>{c.name}</strong><span className="tag">{c.status}</span></div>
                <div className="task-meta"><span>{c.type}</span><span>{c.reviewTypes.join(", ")}</span></div>
              </div>
            ))}
          </Card>
        </>
      )}

      {activeTab === "peer-reviews" && (
        <Card>
          <SectionTitle>Peer reviews (360°)</SectionTitle>
          {entries.filter((e) => e.type === "PEER" && e.reviewer.id === props.currentUser.id).length === 0 && (
            <p className="muted">No peer review assignments yet.</p>
          )}
          {entries.filter((e) => e.type === "PEER" && e.reviewer.id === props.currentUser.id).map((entry) => (
            <div key={entry.id} className="task-card">
              <div className="row"><strong>{entry.reviewee.name}</strong><span className="tag">{entry.status}</span></div>
              <div className="task-meta"><span>{entry.cycleName}</span><span>{entry.type}</span></div>
            </div>
          ))}
        </Card>
      )}

      {activeTab === "my-reviews" && (
        <>
          <div className="split-grid">
            <Card>
              <SectionTitle>My review work</SectionTitle>
              {myEntries.map((entry) => (
                <div key={entry.id} className="task-card" onClick={() => setActiveEntryId(entry.id)}
                  style={{ cursor: "pointer", outline: activeEntry?.id === entry.id ? "2px solid rgba(13,107,99,0.25)" : undefined }}>
                  <div className="row"><strong>{entry.type} review</strong><span className="tag">{entry.status}</span></div>
                  <div className="task-meta"><span>{entry.reviewee.name}</span><span>{entry.reviewer.name}</span><span>{entry.cycleName}</span></div>
                  <ProgressBar value={entry.performanceScore || entry.reviewScore || 0} />
                </div>
              ))}
            </Card>

            <Card>
              <SectionTitle>Review detail</SectionTitle>
              {!activeEntry && <p className="muted">No entry selected.</p>}
              {activeEntry && (
                <div className="stack-sm">
                  <div className="mini-card">
                    <strong>{activeEntry.reviewee.name}</strong>
                    <div className="task-meta"><span>KPI {activeEntry.kpiScoreSnapshot}</span><span>OKR {activeEntry.okrScoreSnapshot}</span></div>
                  </div>

                  <RadarChart data={radarData} height={200} />

                  <input className="input" type="number" min="1" max="5" step="0.1" value={ratingDraft} onChange={(e) => setRatingDraft(e.target.value)} placeholder="Rating 1-5" />
                  <input className="input" value={achievementsDraft} onChange={(e) => setAchievementsDraft(e.target.value)} placeholder="Key achievements" />
                  <input className="input" value={nextGoalsDraft} onChange={(e) => setNextGoalsDraft(e.target.value)} placeholder="Next goals" />

                  <button type="button" className="button" disabled={activeEntry.reviewer.id !== props.currentUser.id} onClick={() => void handleSubmitReview()}>
                    Submit review
                  </button>

                  {activeEntry.status === "SUBMITTED" && (
                    <form action={acknowledgeReviewAction}>
                      <input type="hidden" name="entryId" value={activeEntry.id} />
                      <button type="submit" className="ghost-button">Acknowledge</button>
                    </form>
                  )}

                  <div className="divider" />
                  <div className="mini-card">
                    <SectionTitle>Bonus calculator</SectionTitle>
                    <div className="row">
                      <input className="input" type="range" min="0.5" max="2.0" step="0.1" value={bonusSlider}
                        onChange={(e) => setBonusSlider(e.target.value)} style={{ flex: 1 }} />
                      <span className="tag">{bonusSlider}x</span>
                    </div>
                    <div className="task-meta">
                      <span>Score {activeEntry.performanceScore}</span>
                      <span>Bonus x{activeEntry.bonusMultiplier}</span>
                      <span>Amount {activeEntry.bonusAmount}</span>
                    </div>
                    <button type="button" className="ghost-button" onClick={() => void handleBonusSimulate()}>Simulate</button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
