import { useState } from "react";
import { FiThumbsDown, FiThumbsUp } from "react-icons/fi";
import { submitSurvey } from "../api.js";

export function SearchRating({ route, secondary }) {
  const [choice, setChoice] = useState(null);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function rate(next) {
    if (pending || choice === next) return;
    setPending(true);
    setFailed(false);
    try {
      await submitSurvey({ type: "search", route, secondary, value: next });
      setChoice(next);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="rate-buttons" role="group" aria-label="評價這次搜尋">
      <button
        type="button"
        className="rate-button good"
        aria-pressed={choice === "good"}
        aria-label="有用"
        title="有用"
        disabled={pending}
        onClick={() => rate("good")}
      >
        <FiThumbsUp aria-hidden="true" />
      </button>
      <button
        type="button"
        className="rate-button bad"
        aria-pressed={choice === "bad"}
        aria-label="沒有用"
        title="沒有用"
        disabled={pending}
        onClick={() => rate("bad")}
      >
        <FiThumbsDown aria-hidden="true" />
      </button>
      {failed && <span className="rate-error">未能記錄</span>}
    </div>
  );
}
