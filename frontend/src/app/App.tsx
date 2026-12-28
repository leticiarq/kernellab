import { useEffect, useState } from 'react';
import { Foundation } from '../features/Foundation';
import { modules } from '../content/modules';
export function App() {
  const [route, setRoute] = useState(
    () => window.location.hash.slice(1) || '/',
  );
  useEffect(() => {
    const update = () => setRoute(window.location.hash.slice(1) || '/');
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  useEffect(() => {
    document.title = `${route === '/' ? 'Início' : route === '/foundation' ? 'Fundação' : 'Página não encontrada'} · KernelLab`;
    document.querySelector<HTMLElement>('main')?.focus();
  }, [route]);
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Pular para conteúdo
      </a>
      <header>
        <a href="#/" className="brand">
          KernelLab
        </a>
        <p>Explore. Understand. Experiment. Secure.</p>
        <nav aria-label="Principal">
          <a href="#/" aria-current={route === '/' ? 'page' : undefined}>
            Início
          </a>
          <a
            href="#/foundation"
            aria-current={route === '/foundation' ? 'page' : undefined}
          >
            Fundação interativa
          </a>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        {route === '/' ? (
          <>
            <p className="eyebrow">Sistemas operacionais por dentro</p>
            <h1>Explore um kernel educacional, passo a passo.</h1>
            <p>
              Uma fundação para experiências sobre sistemas operacionais e
              segurança. Comece pelo relógio lógico e compare sessões isoladas.
            </p>
            <a className="cta" href="#/foundation">
              Criar sessões de exemplo
            </a>
            <h2>Módulos planejados</h2>
            <p>
              As experiências destes módulos serão entregues em etapas futuras.
            </p>
            <ul className="modules">
              {modules.map((name) => (
                <li key={name}>
                  <strong>{name}</strong>
                  <span>Planejado</span>
                </li>
              ))}
            </ul>
          </>
        ) : route === '/foundation' ? (
          <Foundation />
        ) : (
          <>
            <h1>Página não encontrada</h1>
            <p>Esta rota não existe nesta versão.</p>
            <a href="#/">Voltar ao início</a>
          </>
        )}
      </main>
      <footer>
        KernelLab · Simulação local, sem acesso ao sistema hospedeiro.
      </footer>
    </>
  );
}
