import { SchedulingStore } from '../simulators/SchedulingStore';
import { SchedulingPlayground } from '../features/scheduling/SchedulingPlayground';
import { ComputerScope } from '../simulators/ComputerStore';
import { ProcessManager } from '../features/processes/ProcessManager';
import { ComputerInspector } from '../features/processes/ComputerInspector';
import catalog from '../content/learning/catalog';
import { LearningStore } from '../services/LearningStore';
import { LearningIndex } from '../features/learning/LearningIndex';
import { lazy, Suspense } from 'react';
import { Glossary } from '../features/learning/Glossary';
import { OSExplorer } from '../features/explorer/OSExplorer';
import { ArchitectureLesson } from '../features/explorer/ArchitectureLesson';
import { nodes } from '../content/architectureNodes';
import { useEffect, useState, useRef } from 'react';
import { Foundation } from '../features/Foundation';
import { Home } from '../features/Home';

import { createDemoSessions } from '../services/demoSessions';
import { useTheme } from '../services/theme';
import { Icon, type IconName } from '../components/Icon';
import { Button } from '../components/ui';
const LessonPage = lazy(() =>
  import('../features/learning/LessonPage').then((module) => ({
    default: module.LessonPage,
  })),
);
const Gallery = lazy(() =>
  import('../features/Gallery').then((module) => ({ default: module.Gallery })),
);
const links: { route: string; label: string; icon: IconName }[] = [
  { route: '/', label: 'Início', icon: 'home' },
  { route: '/learning', label: 'Aprender', icon: 'book' },
  { route: '/scheduling', label: 'Escalonamento de CPU', icon: 'play' },
  { route: '/processes', label: 'Process Manager', icon: 'layers' },
  { route: '/explorer', label: 'OS Explorer', icon: 'layers' },
  { route: '/foundation', label: 'Experimentar', icon: 'play' },
  { route: '/design-system', label: 'Galeria de componentes', icon: 'palette' },
];
export function App() {
  const [route, setRoute] = useState(
    () => window.location.hash.slice(1) || '/',
  );
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  const [sessions] = useState(createDemoSessions);
  const [scheduler] = useState(() => new SchedulingStore());
  const [computers] = useState(() => {
    const scope = new ComputerScope();
    return {
      free: scope.independent({
        id: 'process-free',
        maxTicks: 10000,
        eventLimit: 200,
      }),
      integrated: scope.integrated({
        id: 'process-integrated',
        maxTicks: 10000,
        eventLimit: 200,
      }),
    };
  });
  const [learning] = useState(
    () => new LearningStore(catalog, () => window.localStorage),
  );
  const { theme, toggle, notice } = useTheme();
  const [path, query] = route.split('?');
  const concept = nodes.find(
    (node) => path === `/learning/architecture/${node.id}`,
  );
  const initialNode = nodes.find(
    (node) => node.id === new URLSearchParams(query).get('node'),
  )?.id;
  const lesson =
    catalog.lessons.find((l) => path === `/learning/${l.slug}`) ||
    (path === '/learning/clock' ? catalog.lessons[0] : undefined);
  const title =
    (path === '/computer' ? 'Computador virtual' : undefined) ??
    lesson?.title ??
    (path === '/glossary' ? 'Glossário' : undefined) ??
    concept?.label ??
    links.find((link) => link.route === path)?.label ??
    'Página não encontrada';
  useEffect(() => {
    const update = () => {
      setRoute(window.location.hash.slice(1) || '/');
      setOpen(false);
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  useEffect(() => {
    document.title = `${title} · KernelLab`;
    window.scrollTo(0, 0);
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [title, route]);
  return (
    <div className="app-shell">
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Pular para conteúdo
      </a>
      <aside
        aria-label="Navegação da plataforma"
        className={`sidebar ${open ? 'is-open' : ''}`}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            setOpen(false);
            menuRef.current?.focus();
          }
        }}
      >
        <a href="#/" className="brand" aria-label="KernelLab — início">
          <span>
            Kernel<span className="brand-accent">Lab</span>
          </span>
        </a>
        <p className="sidebar-caption">
          Um laboratório para
          <br />
          entender o sistema.
        </p>
        <Button
          ref={menuRef}
          className="mobile-menu"
          aria-expanded={open}
          aria-controls="main-navigation"
          onClick={() => setOpen(!open)}
        >
          <Icon name="menu" />
          {open ? 'Fechar navegação' : 'Abrir navegação'}
        </Button>
        <nav id="main-navigation" aria-label="Principal">
          {links.map((link) => (
            <a
              key={link.route}
              href={`#${link.route}`}
              aria-current={
                path === link.route
                  ? 'page'
                  : link.route === '/learning' &&
                      (path.startsWith('/learning/') || path === '/glossary')
                    ? 'location'
                    : undefined
              }
            >
              <Icon name={link.icon} />
              {link.label}
            </a>
          ))}
        </nav>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <nav aria-label="Breadcrumb">
            <a href="#/">KernelLab</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{title}</span>
          </nav>
          <Button
            className="theme-toggle"
            onClick={toggle}
            aria-label={
              theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'
            }
          >
            <Icon name={theme === 'light' ? 'moon' : 'sun'} />
            <span>{theme === 'light' ? 'Tema escuro' : 'Tema claro'}</span>
          </Button>
        </header>
        {notice && <p role="status">{notice}</p>}
        <main id="main" tabIndex={-1}>
          {route === '/' ? (
            <Home sessions={sessions} learning={learning} />
          ) : path === '/foundation' ? (
            <Foundation sessions={sessions} />
          ) : path === '/scheduling' ? (
            <SchedulingPlayground store={scheduler} />
          ) : path === '/processes' ? (
            <ProcessManager
              free={computers.free}
              integrated={computers.integrated}
            />
          ) : path === '/computer' ? (
            <ComputerInspector store={computers.integrated} full />
          ) : path === '/explorer' ? (
            <OSExplorer key={route} initialNode={initialNode} />
          ) : path === '/learning' ? (
            <LearningIndex store={learning} />
          ) : path === '/glossary' ? (
            <Glossary />
          ) : lesson ? (
            <Suspense fallback={<p role="status">Carregando aula…</p>}>
              <LessonPage
                key={lesson.id}
                lesson={lesson}
                store={learning}
                resume={new URLSearchParams(query).get('resume') === '1'}
              />
            </Suspense>
          ) : concept ? (
            <ArchitectureLesson id={concept.id} />
          ) : route === '/design-system' ? (
            <Suspense fallback={<p role="status">Carregando galeria…</p>}>
              <Gallery />
            </Suspense>
          ) : (
            <>
              <h1>Página não encontrada</h1>
              <p>Esta rota não existe nesta versão.</p>
              <a href="#/">Voltar ao início</a>
            </>
          )}
        </main>
        <footer>
          KernelLab · Experiências simuladas, conhecimento aplicado.
        </footer>
      </div>
    </div>
  );
}
