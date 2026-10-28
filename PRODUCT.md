# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **Piscicultores e Produtores Rurais (Foco Carro-Chefe)**:
   - **Cenário**: Gestão de viveiros e tanques intensivos de tilápia no Oeste do Paraná.
   - **Necessidade**: Monitoramento ininterrupto do oxigênio dissolvido (O₂), especialmente durante a madrugada (queda crítica), eliminação do risco de mortandade em massa e redução do custo com energia elétrica dos aeradores.
2. **Indústrias e Agroindústrias**:
   - **Cenário**: Fábricas, cooperativas, silos e plantas agroindustriais com linhas de produção contínuas.
   - **Necessidade**: Montagem de quadros de comando e painéis elétricos industriais sob medida (soft-starters, inversores de frequência, automação CLP) e suporte técnico emergencial 24h para paradas de linha.
3. **Clientes Gerais e Manutenção Eletromecânica**:
   - **Cenário**: Operações que demandam rebobinamento e recuperação de motores elétricos industriais/monofásicos, manutenção de bombas d'água, insumos de materiais elétricos industriais e linha predial/residencial de pressurização (duchas Zagonel).

## Product Purpose

A plataforma digital da **Eletrotech** atua como o ecossistema institucional, técnico e comercial da empresa. Seu propósito é:
- Apresentar com rigor técnico e impacto visual a autoridade de 8 anos de mercado da Eletrotech em automação e engenharia elétrica.
- Posicionar e demonstrar com clareza o valor técnico e o retorno sobre investimento (ROI) do produto carro-chefe: a **Sonda Inteligente OXILIFE FISH**.
- Disponibilizar catálogo interativo das linhas completas de painéis, serviços de manutenção, motores e materiais elétricos.
- Converter visitantes em leads qualificados diretamente para o canal comercial e de suporte técnico de emergência 24h via WhatsApp.

## Positioning

A Eletrotech é a referência de engenharia de automação elétrica no polo agroindustrial do Oeste do Paraná (Marechal Cândido Rondon e Toledo) desde 2018. Diferencia-se pela união entre:
- **Tecnologia Proprietária de Precisão**: Sistema OXILIFE FISH que automatiza o acionamento de aeradores em até 4 grupos independentes, reduzindo em até 40% a fatura de energia elétrica sem risco de anóxia.
- **Prontidão Operacional Real**: Atendimento e plantão técnico emergencial **24 horas por dia (inclusive madrugadas, finais de semana e feriados)** para socorro imediato a viveiros e linhas industriais.
- **Engenharia de Soluções Completas**: Do projeto e montagem de gabinetes industriais até o rebobinamento de motores e comércio de insumos elétricos.

## Operating Context

- **Ambiente de Campo Severo**: Viveiros expostos a variações climáticas extremas e ambientes industriais com poeira, calor e vibração contínua.
- **Uso em Dispositivos Móveis no Campo**: Produtores e operadores rurais acessam informações técnicas frequentemente via smartphones, exigindo interface ultrarrápida, de alto contraste e com alvos de toque generosos.
- **Canal de Vendas Consultivo**: Todo fechamento de projeto e orçamento é consultivo e orientado por engenharia, centralizado no WhatsApp `(45) 99924-1306`.
- **Painel Administrativo (`/admin`)**: Gestão de catálogo e dados operacionais protegida por autenticação segura JWT e arquitetura limpa.

## Capabilities and Constraints

- **Capacidades Confirmadas**:
  - Telemetria e controle da sonda OXILIFE FISH: monitoramento contínuo de O₂ e temperatura, controle de até 4 grupos de aeradores escalonados, suporte para até 3 sondas no mesmo gabinete, alarmes sonoros e notificações móveis via Wi-Fi, exportação de histórico via pendrive USB.
  - Catálogo dinâmico por categorias (Piscicultura, Painéis & Automação, Motores & Bombas, Materiais Elétricos, Residencial) com filtragem reativa e modal detalhado.
  - Suporte nativo multilíngue (Português, Inglês, Espanhol).
  - Infraestrutura com tolerância a falhas: Node.js/Express com Supabase (PostgreSQL) na nuvem e contingência offline SQLite local (sql.js).
- **Restrições de Negócio**:
  - Proibido checkout transacional direto (e-commerce automatizado sem atendimento); todo fechamento de serviços e equipamentos é consultivo via WhatsApp.
  - Nenhuma promessa de economia ou autonomia técnica que não seja comprovável no dimensionamento do tanque do cliente.

## Brand Commitments

- **Nome Comercial**: Eletrotech (assinatura: "Tecnologia Inteligente em Automação Elétrica & Piscicultura de Alta Precisão").
- **Produto Destaque**: OXILIFE FISH — Sonda de Oxigênio Dissolvido.
- **Voz da Marca**: Técnica, segura, transparente, pragmática e comprometida com a proteção do patrimônio do produtor e da indústria.
- **Cores & Identidade**: Paleta corporativa de alta tecnologia (tons de azul profundo industrial `#0B132B`, `#10326F`, dourado de precisão `#C9A84C` e destaques funcionais `#10B981`).
- **Histórico Consolidado**: Fundada em agosto de 2018 (8 anos de atuação contínua).

## Evidence on Hand

- **Dados Comprovados**: Economia de até 40% na conta de energia com aeradores escalonados; controle independente de 4 estágios.
- **Ativos Existentes**: Fotografias reais de painéis montados em oficina, fotos em alta resolução da sonda OXILIFE FISH e ambientações em `public/assets/images/`.
- **Garantia de Qualidade**: 11 testes automatizados Playwright E2E ativos cobrindo rotas, acessibilidade e interatividade.
- **Ausências Reais**: Não fabricar parcerias institucionais ou certificações fictícias; manter dados de clientes e depoimentos estritamente ancorados em casos reais do Oeste do Paraná.

## Product Principles

1. **Robustez Industrial em Primeiro Lugar**: Nenhum equipamento, interface ou especificação técnica pode parecer frágil ou meramente decorativo.
2. **Salvaguarda do Produtor Rural**: A vida dos animais e a rentabilidade do produtor dependem da precisão do oxigênio e da agilidade do suporte; comunicação clara da confiabilidade e do atendimento 24h.
3. **Transparência de Eficiência Energética**: Destacar o retorno sobre o investimento (ROI) com números claros e funcionamento dos 4 grupos de acionamento.
4. **Fricção Zero para Atendimento Técnico**: Qualquer tela ou catálogo deve fornecer caminho instantâneo e sem barreiras para contato com a engenharia via WhatsApp.

## Accessibility & Inclusion

- Conformidade com padrões WCAG 2.2 nível AA.
- Contraste estrito para legibilidade ao ar livre sob luz solar direta.
- Respeito integral a `prefers-reduced-motion: reduce`.
- Navegação fluida por teclado e áreas mínimas de clique de 44x44px.
