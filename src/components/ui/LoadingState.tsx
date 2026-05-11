import { Button } from './Button';

export function LoadingState() {
  return (
    <section class="state-panel">
      <div class="loading-ring" />
      <h1>正在加载 ABTI 配置</h1>
      <p>人格图鉴和题库正在进入现场。</p>
    </section>
  );
}

export function ErrorState(props: { onRetry: () => void }) {
  return (
    <section class="state-panel">
      <h1>配置加载失败</h1>
      <p>请检查本地服务是否能访问 `/config/abti_frontend_config_v1.json`。</p>
      <Button onClick={props.onRetry}>重试</Button>
    </section>
  );
}
