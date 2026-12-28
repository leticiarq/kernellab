import { SessionScope } from '../simulators/SessionStore';
export function createDemoSessions() {
  const scope = new SessionScope();
  const config = { id: 'integrated', maxTicks: 10000, eventLimit: 100 };
  return {
    a: scope.integrated(config),
    b: scope.integrated(config),
    independent: scope.independent({ ...config, id: 'independent' }),
  };
}
export type DemoSessions = ReturnType<typeof createDemoSessions>;
