import type { Personality, ScoreResult } from '../../types/abti';
import { pulseElement } from '../../utils/motion';

export function SharePoster(props: { personality: Personality; result: ScoreResult }) {
  let copyButton!: HTMLButtonElement;
  const reportText = () =>
    `我的 ABTI 是 ${props.personality.code} ${props.personality.displayName}：${props.personality.typeName}。${props.personality.slogan}`;

  const copyReport = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(reportText());
    }
    pulseElement(copyButton);
  };

  return (
    <section class="share-card" aria-label="分享报告">
      <div>
        <span class="eyebrow">分享入口</span>
        <h2>{props.personality.code} 结果卡</h2>
        <p>{reportText()}</p>
      </div>
      <button ref={copyButton} class="btn btn-primary" type="button" onClick={copyReport}>
        复制报告文案
      </button>
    </section>
  );
}
