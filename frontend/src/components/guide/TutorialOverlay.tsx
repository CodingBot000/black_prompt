import { tutorialSteps } from "../../data/tutorialSteps";
import type { SideTab } from "../../engine/types";

interface TutorialOverlayProps {
  stepIndex: number;
  expanded: boolean;
  stepCompleted: boolean;
  onToggleExpand: () => void;
  onPrev: () => void;
  onNext: () => void;
  onJumpTab: (tab: SideTab) => void;
  onFinish: () => void;
  onSkip: () => void;
}

export function TutorialOverlay({
  stepIndex,
  expanded,
  stepCompleted,
  onToggleExpand,
  onPrev,
  onNext,
  onJumpTab,
  onFinish,
  onSkip,
}: TutorialOverlayProps) {
  const step = tutorialSteps[stepIndex];
  if (!step) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === tutorialSteps.length - 1;

  if (!expanded) {
    return (
      <div className={`tut-mini-bar ${stepCompleted ? "is-done" : ""}`}>
        <div className="tut-mini-main">
          <span className="tut-badge mono">
            {step.number}/{tutorialSteps.length}
          </span>
          <span className="tut-mini-text">
            {stepCompleted ? "✅ 완료! " : ""}
            {step.goal}
          </span>
        </div>
        <div className="tut-mini-actions">
          {step.recommendedTab ? (
            <button type="button" onClick={() => onJumpTab(step.recommendedTab!)}>
              이동
            </button>
          ) : null}
          <button type="button" className="is-cyan" onClick={onToggleExpand}>
            상세설명
          </button>
          <button type="button" className="is-primary" onClick={isLast ? onFinish : onNext}>
            {isLast ? "시작!" : "다음"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <aside className={`tut-card ${stepCompleted ? "is-done" : ""}`} aria-label="단계별 튜토리얼">
      <div className="tut-header">
        <span className="tut-badge mono">
          튜토리얼 {step.number}/{tutorialSteps.length}
        </span>
        <strong className="tut-title">{step.title}</strong>
        <div className="tut-head-btns">
          <button type="button" onClick={onToggleExpand} title="지도 보기(접기)">
            접기
          </button>
          <button type="button" onClick={onSkip} title="튜토리얼 끄기">
            ✕
          </button>
        </div>
      </div>

      <div className={`tut-goal-box ${stepCompleted ? "is-done" : ""}`}>
        <strong>{stepCompleted ? "✅ 방금 단계를 완료했습니다!" : `지금 할 일: ${step.goal}`}</strong>
      </div>

      <div className="tut-section">
        <span className="tut-label">왜 해야 하나요?</span>
        <p>{step.why}</p>
      </div>

      <div className="tut-section">
        <span className="tut-label">하나씩 따라하기</span>
        <ul>
          {step.how.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      <div className="tut-watch">
        <span>👀 {step.watch}</span>
      </div>

      <div className="tut-footer">
        <div className="tut-footer-left">
          <button type="button" disabled={isFirst} onClick={onPrev}>
            이전
          </button>
          {step.recommendedTab ? (
            <button type="button" className="is-cyan" onClick={() => onJumpTab(step.recommendedTab!)}>
              탭 열기
            </button>
          ) : (
            <button type="button" onClick={onToggleExpand}>
              지도 보기
            </button>
          )}
        </div>
        <button type="button" className="is-primary" onClick={isLast ? onFinish : onNext}>
          {isLast ? "실전 시작!" : "다음 단계 →"}
        </button>
      </div>
    </aside>
  );
}
