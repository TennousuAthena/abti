import { Route, Router } from '@solidjs/router';
import { ConfigProvider } from '../features/abti-config/ConfigProvider';
import { AppFooter } from '../components/layout/AppFooter';
import { AppHeader } from '../components/layout/AppHeader';
import { HomePage } from '../pages/HomePage';
import { MajorRecommendationPage } from '../pages/MajorRecommendationPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PersonalityLibraryPage } from '../pages/PersonalityLibraryPage';
import { ResultPage } from '../pages/ResultPage';
import { TestPage } from '../pages/TestPage';

function RootLayout(props: { children?: import('solid-js').JSX.Element }) {
  return (
    <ConfigProvider>
      <div class="app-shell">
        <AppHeader />
        <main>{props.children}</main>
        <AppFooter />
      </div>
    </ConfigProvider>
  );
}

export function App() {
  return (
    <Router root={RootLayout}>
      <Route path="/" component={HomePage} />
      <Route path="/test" component={TestPage} />
      <Route path="/personalities" component={PersonalityLibraryPage} />
      <Route path="/result/latest" component={ResultPage} />
      <Route path="/result/:resultId" component={ResultPage} />
      <Route path="/majors" component={MajorRecommendationPage} />
      <Route path="*404" component={NotFoundPage} />
    </Router>
  );
}
