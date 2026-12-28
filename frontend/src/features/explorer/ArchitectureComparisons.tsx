import { Tabs } from '../../components/ui';
export function ArchitectureComparisons() {
  return (
    <section className="panel architecture-comparisons">
      <h2>Outras formas de organizar o sistema</h2>
      <Tabs
        label="Perspectivas da arquitetura"
        items={[
          {
            label: 'Arquiteturas',
            content: (
              <>
                <p>
                  Comparações conceituais de distribuição de responsabilidades,
                  não um ranking de segurança ou desempenho.
                </p>
                <div className="kernel-models">
                  <figure>
                    <h3>Monolítico modular</h3>
                    <div className="model-user">Aplicações em user space</div>
                    <p>↓ syscalls</p>
                    <div className="model-kernel">
                      Kernel: processos · memória · arquivos · drivers
                    </div>
                    <figcaption>
                      Linux agrupa muitos serviços privilegiados no kernel e
                      permite módulos. Modularidade não o transforma em
                      microkernel.
                    </figcaption>
                  </figure>
                  <figure>
                    <h3>Microkernel</h3>
                    <div className="model-user">
                      Aplicações ↔ servidores em user space
                    </div>
                    <p>↕ mensagens / IPC</p>
                    <div className="model-kernel">
                      Núcleo mínimo: IPC · escalonamento · mecanismos básicos
                    </div>
                    <figcaption>
                      Parte dos serviços pode estar em processos separados. A
                      divisão exata varia; isolamento tem custos e não elimina
                      bugs.
                    </figcaption>
                  </figure>
                  <figure>
                    <h3>Híbrido</h3>
                    <div className="model-user">
                      Aplicações e alguns serviços externos
                    </div>
                    <p>↕ interfaces variadas</p>
                    <div className="model-kernel">
                      Kernel com mecanismos e serviços integrados
                    </div>
                    <figcaption>
                      Categoria ampla para combinações de decisões. Não
                      significa que todo híbrido seja metade de cada modelo.
                    </figcaption>
                  </figure>
                </div>
                <p>
                  O desenho principal do explorador usa uma visão didática
                  monolítica modular, não uma topologia universal.
                </p>
              </>
            ),
          },
          {
            label: 'Boot',
            content: (
              <>
                <h3>Do firmware à sessão</h3>
                <ol className="boot-flow">
                  <li>
                    <strong>Firmware</strong>
                    <span>
                      Inicializa o ambiente e escolhe uma rota de inicialização.
                    </span>
                  </li>
                  <li>
                    <strong>Bootloader</strong>
                    <span>
                      Carrega kernel e, frequentemente, um ambiente inicial.
                    </span>
                  </li>
                  <li>
                    <strong>Kernel</strong>
                    <span>
                      Inicializa subsistemas e alcança o primeiro processo de
                      user space.
                    </span>
                  </li>
                  <li>
                    <strong>Init e serviços</strong>
                    <span>
                      Preparam recursos, serviços e possibilidades de login.
                    </span>
                  </li>
                  <li>
                    <strong>Sessão do usuário</strong>
                    <span>
                      Pode ser terminal, ambiente gráfico ou outra forma de
                      interação.
                    </span>
                  </li>
                </ol>
                <p>
                  Fluxo ilustrativo. Boot direto por firmware/EFI stub,
                  initramfs, diferentes init systems e sistemas sem sessão
                  interativa mudam esse caminho. Serviços também podem continuar
                  iniciando em paralelo.
                </p>
                <a href="https://docs.kernel.org/admin-guide/efi-stub.html">
                  Referência: EFI boot stub na documentação do kernel
                </a>
              </>
            ),
          },
        ]}
      />
    </section>
  );
}
