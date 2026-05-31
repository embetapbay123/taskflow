"use client";

import { useMemo, useState } from "react";
import { acknowledgeReviewAction, createReviewCycleAction } from "@/app/actions";
import { Card, ProgressBar, SectionTitle } from "@/components/ui";
import type { User } from "@/lib/types";

type ReviewEntry = {
  id: string;
  cycleId: string;
  cycleName: string;
  reviewee: User;
  reviewer: User;
  type: string;
  status: string;
  rating: number;
  achievements: string;
  nextGoals: string;
  kpiScoreSnapshot: number;
  okrScoreSnapshot: number;
  reviewScore: number;
  performanceScore: number;
  bonusMultiplier: number;
  bonusAmount: number;
  answers: { question: string; answer: string }[];
};

type ReviewsWorkspaceProps = {
  currentUser: User;
  cycles: {
    id: string;
    name: string;
    type: string;
    status: string;
    startDate: string;
    endDate: string;
    reviewTypes: string[];
  }[];
  entries: ReviewEntry[];
  users: User[];
};

export function ReviewsWorkspace(props: ReviewsWorkspaceProps) {
  const [entries, setEntries] = useState(props.entries);
  const [activeEntryId, setActiveEntryId] = useState(props.entries[0]?.id ?? "");
  const [ratingDraft, setRatingDraft] = useState("4");
  const [achievementsDraft, setAchievementsDraft] = useState("");
  const [nextGoalsDraft, setNextGoalsDraft] = useState("");
  const [answersDraft, setAnswersDraft] = useState([
    { question: "Điểm mạnh nổi bật", answer: "" },
    { question: "Điểm cần cải thiện", answer: "" }
  ]);

  const activeEntry = entries.find((entry) => entry.id === activeEntryId) ?? entries[0];
  const myEntries = useMemo(
    () =>
      entries.filter(
        (entry) =>
          entry.reviewer.id === props.currentUser.id || entry.reviewee.id === props.currentUser.id
      ),
    [entries, props.currentUser.id]
  );

  async function handleSubmitReview() {
    if (!activeEntry) {
      return;
    }

    const rating = Number(ratingDraft);
    await fetch(`/api/reviews/entries/${activeEntry.id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rating,
        achievements: achievementsDraft,
        nextGoals: nextGoalsDraft,
        answers: answersDraft
      })
    });

    const reviewScore = Math.round((rating / 5) * 100);
    const performanceScore = Math.round(
      activeEntry.kpiScoreSnapshot * 0.5 +
        activeEntry.okrScoreSnapshot * 0.3 +
        reviewScore * 0.2
    );
    const bonusMultiplier =
      performanceScore >= 90 ? 1.5 : performanceScore >= 75 ? 1.2 : performanceScore >= 60 ? 1.0 : performanceScore >= 45 ? 0.7 : 0;
    const bonusAmount = Math.round(activeEntry.bonusAmount || bonusMultiplier * 1000);

    setEntries((current) =>
      current.map((entry) =>
        entry.id === activeEntry.id
          ? {
              ...entry,
              status: "SUBMITTED",
              rating,
              achievements: achievementsDraft,
              nextGoals: nextGoalsDraft,
              answers: answersDraft,
              reviewScore,
              performanceScore,
              bonusMultiplier,
              bonusAmount
            }
          : entry
      )
    );
  }

  return (
    <div className="page-grid">
      <Card>
        <SectionTitle>Tạo review cycle</SectionTitle>
        <form action={createReviewCycleAction} className="project-grid">
          <input className="input" name="name" defaultValue="Q4 2026 Performance Review" placeholder="Cycle name" />
          <select className="select" name="type" defaultValue="QUARTERLY">
            <option value="QUARTERLY">Quarterly</option>
            <option value="SEMI_ANNUAL">Semi-annual</option>
            <option value="ANNUAL">Annual</option>
          </select>
          <input className="input" type="date" name="startDate" defaultValue="2026-10-01" />
          <input className="input" type="date" name="endDate" defaultValue="2026-10-15" />
          <label className="mini-card"><input type="checkbox" name="reviewTypes" value="SELF" defaultChecked /> Self</label>
          <label className="mini-card"><input type="checkbox" name="reviewTypes" value="MANAGER" defaultChecked /> Manager</label>
          <label className="mini-card"><input type="checkbox" name="reviewTypes" value="PEER" defaultChecked /> Peer</label>
          <button className="button" type="submit">Tạo cycle</button>
        </form>
      </Card>

      <Card>
        <SectionTitle>Review cycles</SectionTitle>
        <div className="project-grid">
          {props.cycles.map((cycle) => (
            <div key={cycle.id} className="task-card">
              <strong>{cycle.name}</strong>
              <div className="task-meta">
                <span>{cycle.type}</span>
                <span>{cycle.status}</span>
                <span>{cycle.reviewTypes.join(", ")}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="split-grid">
        <Card>
          <SectionTitle>My review work</SectionTitle>
          {myEntries.map((entry) => (
            <div
              key={entry.id}
              className="task-card"
              onClick={() => setActiveEntryId(entry.id)}
              style={{
                cursor: "pointer",
                outline: activeEntry?.id === entry.id ? "2px solid rgba(13,107,99,0.25)" : undefined
              }}
            >
              <div className="row">
                <strong>{entry.type} review</strong>
                <span className="tag">{entry.status}</span>
              </div>
              <div className="task-meta">
                <span>Reviewee {entry.reviewee.name}</span>
                <span>Reviewer {entry.reviewer.name}</span>
                <span>{entry.cycleName}</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <ProgressBar value={entry.performanceScore || entry.reviewScore || 0} />
              </div>
            </div>
          ))}
        </Card>

        <Card>
          <SectionTitle>Review detail</SectionTitle>
          {!activeEntry && <p className="muted">Chưa có review entry.</p>}
          {activeEntry && (
            <div className="stack-sm">
              <div className="mini-card">
                <strong>{activeEntry.reviewee.name}</strong>
                <div className="task-meta" style={{ marginTop: 8 }}>
                  <span>KPI {activeEntry.kpiScoreSnapshot}</span>
                  <span>OKR {activeEntry.okrScoreSnapshot}</span>
                  <span>Type {activeEntry.type}</span>
                </div>
              </div>

              <input
                className="input"
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={ratingDraft}
                onChange={(event) => setRatingDraft(event.target.value)}
                placeholder="Rating 1-5"
              />
              <input
                className="input"
                value={achievementsDraft}
                onChange={(event) => setAchievementsDraft(event.target.value)}
                placeholder="Thành tích nổi bật"
              />
              <input
                className="input"
                value={nextGoalsDraft}
                onChange={(event) => setNextGoalsDraft(event.target.value)}
                placeholder="Mục tiêu kỳ tới"
              />

              {answersDraft.map((item, index) => (
                <input
                  key={item.question}
                  className="input"
                  value={item.answer}
                  onChange={(event) =>
                    setAnswersDraft((current) =>
                      current.map((answerItem, answerIndex) =>
                        answerIndex === index ? { ...answerItem, answer: event.target.value } : answerItem
                      )
                    )
                  }
                  placeholder={item.question}
                />
              ))}

              <button
                type="button"
                className="button"
                disabled={activeEntry.reviewer.id !== props.currentUser.id}
                onClick={() => void handleSubmitReview()}
              >
                Submit review
              </button>

              {activeEntry.status === "SUBMITTED" && activeEntry.reviewee.id === props.currentUser.id && (
                <form action={acknowledgeReviewAction}>
                  <input type="hidden" name="entryId" value={activeEntry.id} />
                  <button type="submit" className="ghost-button">
                    Acknowledge result
                  </button>
                </form>
              )}

              <div className="divider" />
              <strong>Performance summary</strong>
              <div className="task-meta">
                <span>Review score {activeEntry.reviewScore}</span>
                <span>Performance {activeEntry.performanceScore}</span>
                <span>Bonus x{activeEntry.bonusMultiplier}</span>
                <span>Bonus {activeEntry.bonusAmount}</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <ProgressBar value={activeEntry.performanceScore} />
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

