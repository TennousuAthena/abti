import { For, createMemo, createSignal, onMount } from 'solid-js';
import { Download, Link, QrCode, Share2, Sparkles } from 'lucide-solid';
import type { Dimension, Personality, ScoreResult } from '../../types/abti';
import { getCharacterAsset } from '../../utils/assets';
import { pulseElement } from '../../utils/motion';

const radarCenter = 60;
const radarRadius = 42;

function pointFor(index: number, total: number, value: number) {
  const angle = -Math.PI / 2 + (Math.PI * 2 * index) / total;
  const distance = radarRadius * value;
  return {
    x: radarCenter + Math.cos(angle) * distance,
    y: radarCenter + Math.sin(angle) * distance,
  };
}

function polygonPoints(values: number[]) {
  return values
    .map((value, index) => {
      const point = pointFor(index, values.length, value);
      return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
    })
    .join(' ');
}

export function SharePoster(props: { personality: Personality; result: ScoreResult; dimensions: Dimension[] }) {
  let cardNode!: HTMLDivElement;
  let copyButton!: HTMLButtonElement;
  const [qrCodeUrl, setQrCodeUrl] = createSignal('');
  const shareUrl = () =>
    typeof window === 'undefined' ? `/p/${props.personality.id}` : `${window.location.origin}/p/${props.personality.id}`;
  const reportText = () =>
    `我的抽象人格鉴定为 ${props.personality.code} ${props.personality.displayName}：${props.personality.typeName}。${props.personality.slogan}`;
  const radarDimensions = createMemo(() =>
    props.dimensions
      .filter((dimension) => props.personality.dimensionProfile[dimension.id] !== undefined)
      .slice(0, 6),
  );
  const radarValues = createMemo(() =>
    radarDimensions().map((dimension) => {
      const raw = props.personality.dimensionProfile[dimension.id] ?? 3.6;
      return Math.max(3.6, Math.min(10, raw)) / 10;
    }),
  );
  const shortPath = () => `/p/${props.personality.id}`;

  onMount(async () => {
    const QRCode = await import('qrcode');
    setQrCodeUrl(
      await QRCode.toDataURL(shareUrl(), {
        margin: 1,
        width: 180,
        color: { dark: '#08090d', light: '#b6ff3b' },
      }),
    );
  });

  const copyReport = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${reportText()}\n${shareUrl()}`);
    }
    pulseElement(copyButton);
  };

  const downloadImage = async () => {
    const htmlToImage = await import('html-to-image');
    const dataUrl = await htmlToImage.toPng(cardNode, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: '#08090d',
    });
    const link = document.createElement('a');
    link.download = `ABTI-${props.personality.displayName}-介绍卡.png`;
    link.href = dataUrl;
    link.click();
  };

  const nativeShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: `我的 ABTI：${props.personality.displayName}`,
        text: reportText(),
        url: shareUrl(),
      });
      return;
    }
    await copyReport();
  };

  const openShare = (type: 'weibo' | 'qq') => {
    const url = encodeURIComponent(shareUrl());
    const text = encodeURIComponent(reportText());
    const target =
      type === 'weibo'
        ? `https://service.weibo.com/share/share.php?url=${url}&title=${text}`
        : `https://connect.qq.com/widget/shareqq/index.html?url=${url}&title=${text}`;
    window.open(target, '_blank', 'noopener,noreferrer');
  };

  return (
    <section class="share-card rich-share-card" aria-label="分享报告">
      <div ref={cardNode} class="poster-preview">
        <div class="poster-copy">
          <span>ABTI 人格介绍卡</span>
          <p class="poster-verdict">我的抽象人格鉴定为</p>
          <h2>{props.personality.displayName}</h2>
          <h3>{props.personality.typeName}</h3>
          <p>{props.personality.slogan}</p>
          <div class="tag-row">
            {props.personality.tags.slice(0, 3).map((tag) => (
              <span>{tag}</span>
            ))}
          </div>
        </div>
        <div class="poster-radar-card" aria-label="人格雷达图">
          <svg class="poster-radar" viewBox="0 0 120 120" role="img" aria-label={`${props.personality.displayName}能力雷达`}>
            <For each={[0.34, 0.67, 1]}>
              {(level) => <polygon class="poster-radar-grid" points={polygonPoints(radarValues().map(() => level))} />}
            </For>
            <For each={radarValues()}>
              {(_, index) => {
                const point = () => pointFor(index(), radarValues().length, 1);
                return (
                  <line
                    class="poster-radar-axis"
                    x1={radarCenter}
                    y1={radarCenter}
                    x2={point().x}
                    y2={point().y}
                  />
                );
              }}
            </For>
            <polygon class="poster-radar-fill" points={polygonPoints(radarValues())} />
            <polyline class="poster-radar-line" points={`${polygonPoints(radarValues())} ${polygonPoints(radarValues()).split(' ')[0]}`} />
            <For each={radarDimensions()}>
              {(dimension, index) => {
                const point = () => pointFor(index(), radarDimensions().length, 1.18);
                return (
                  <text x={point().x} y={point().y} text-anchor="middle" dominant-baseline="middle">
                    {dimension.short}
                  </text>
                );
              }}
            </For>
          </svg>
        </div>
        <img class="poster-character" src={getCharacterAsset(props.personality)} alt={props.personality.displayName} />
        <div class="poster-footer">
          <div>
            <strong>{props.personality.code}</strong>
            <span>{shortPath()}</span>
          </div>
          {qrCodeUrl() && <img src={qrCodeUrl()} alt="分享二维码" />}
        </div>
      </div>

      <div class="share-actions">
        <div>
          <span class="eyebrow">分享入口</span>
          <h2>生成我的抽象人物介绍卡片</h2>
          <p>导出图片、复制链接，或用二维码把这张人格卡发给朋友。</p>
        </div>
        <div class="share-button-grid">
          <button ref={copyButton} class="btn btn-secondary" type="button" onClick={copyReport}>
            <Link size={18} />复制链接
          </button>
          <button class="btn btn-secondary" type="button" onClick={nativeShare}>
            <Share2 size={18} />系统分享
          </button>
          <button class="btn btn-secondary" type="button" onClick={() => openShare('weibo')}>
            <Sparkles size={18} />微博
          </button>
          <button class="btn btn-secondary" type="button" onClick={() => openShare('qq')}>
            <QrCode size={18} />QQ
          </button>
          <button class="btn btn-primary" type="button" onClick={downloadImage}>
            <Download size={18} />下载图片
          </button>
        </div>
      </div>
    </section>
  );
}
