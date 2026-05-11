import { A } from '@solidjs/router';

export function NotFoundPage() {
  return (
    <section class="state-panel">
      <h1>页面没有找到</h1>
      <p>这条路线暂时不在 ABTI 地图里。</p>
      <A href="/" class="btn btn-primary">
        回到首页
      </A>
    </section>
  );
}
