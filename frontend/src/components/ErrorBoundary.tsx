import { Component, type ReactNode } from 'react';
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main>
        <h1>Não foi possível exibir esta tela</h1>
        <p>A sessão pode ser recuperada recarregando a página.</p>
        <button onClick={() => window.location.reload()}>Recarregar</button>
      </main>
    ) : (
      this.props.children
    );
  }
}
