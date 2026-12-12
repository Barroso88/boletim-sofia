# Plano alimentar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mostrar o plano alimentar da Sofia num separador "Alimentação" (editável) e a próxima refeição no Início, e libertar espaço na barra de baixo passando "Marcos" para dentro de "Registos".

**Architecture:** Mesmo molde dos banhos: tabela no servidor, funções em `api.js`, página própria carregada à parte, cálculo da próxima refeição numa função pura testada com `node --test`. "Marcos" passa a sub-separador de `Leite.jsx` reutilizando o componente `Marcos` tal como está.

**Tech Stack:** React 19, react-router, Express, PostgreSQL (`pg`), `node --test`, date-fns.

**Spec:** docs/superpowers/specs/2026-12-12-plano-alimentar-design.md

## Global Constraints
- Refeição = `{ id, hora (HH:mm), nome, oferecer, notas }`; um só plano para todos os dias. Sem dependências novas.
- Fase atual = texto livre guardado em `configuracoes` com a chave `alimentacao_fase` (`api.getConfiguracao` / `api.saveConfiguracao`).
- Hora de referência: Lisboa. Dados antigos intactos: só `CREATE TABLE IF NOT EXISTS`.
- Barra de baixo: sai "Marcos" (`/marcos`), entra "Alimentação" (`/alimentacao`) no mesmo lugar; continua com 7 itens.
- "Marcos" passa a 5.º sub-separador de Registos (`leite_active_tab = 'marcos'`), depois de Banhos.
- Plano inicial (6 refeições, texto do plano do Gemini): 08:00 Pequeno-almoço / Leite; 10:30 Meio da manhã / Fruta (½) ou leite; 12:30 Almoço / Sopa de legumes + fruta (½) (nota: dose de sopa 120 a 150 mL, fruta como sobremesa 2 a 3 dias depois de iniciar a sopa); 16:00 Lanche / Papa ou leite; 18:00 Snack / Final da tarde / Leite; 19:30 Jantar / Ceia / Leite. Fase inicial: "1.º passo – sopa de legumes".

## Review Focus
- Apagar todas as refeições e reiniciar o servidor: o plano inicial não pode voltar (semear uma só vez).
- Plano vazio: cartão do Início e separador com estado vazio, sem erro.
- Depois da última refeição do dia (ex.: 22:00) o cartão mostra a primeira de amanhã; à meia-noite e um minuto também.
- Duas refeições à mesma hora, ou hora inválida vinda da base de dados: não rebenta e não aparece "NaN".
- Antigas ligações `/marcos` (favoritos, PWA) e o cartão dos Saltos no Início continuam a abrir o sítio certo.
- Cinco sub-separadores a 320 px sem sair do ecrã; a barra de datas não aparece em "Marcos".

## Tasks

### Task 1: Próxima refeição (função pura)
**Files:** Create `src/services/alimentacao.js`; Test `tests/alimentacao.test.mjs`
**Interfaces:**
- Produces: `proximaRefeicao(plano: Refeicao[], agora: Date) -> { refeicao: Refeicao, amanha: boolean } | null` (primeira com `hora` > hora de `agora`; senão a primeira do plano com `amanha: true`; `null` se vazio ou sem horas válidas); `ordenarPlano(plano) -> Refeicao[]` (por hora, ignora horas que não casem com `/^\d{2}:\d{2}$/`); `agoraEmLisboa() -> Date` (relógio de Lisboa como `new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Lisbon' }))`).
- [ ] Testes (com `agora = new Date('2026-12-12T12:00:00')`): devolve o almoço 12:30 com `amanha: false`; às `22:00` devolve 08:00 com `amanha: true`; às `12:30` exatas devolve a refeição seguinte (não a que já começou); plano `[]` devolve `null`; refeição com hora `'abc'` é ignorada; duas refeições às 12:30 não rebentam.
- [ ] Correr `node --test tests/alimentacao.test.mjs`, ver falhar, implementar, ver passar. Commit.

### Task 2: Servidor
**Files:** Modify `server/server.js`
**Interfaces:**
- Produces: `GET /api/plano-alimentar -> Refeicao[]` (por hora); `POST /api/plano-alimentar` (upsert pelo `id`; `id` gerado com `Date.now()` se faltar; 400 se `hora` não for `HH:mm` ou `nome` vazio); `DELETE /api/plano-alimentar/:id`.
- [ ] Em `setupTables`: `CREATE TABLE IF NOT EXISTS plano_alimentar (id BIGINT PRIMARY KEY, hora TEXT NOT NULL, nome TEXT NOT NULL, oferecer TEXT, notas TEXT)`.
- [ ] Semear o plano inicial e a fase `alimentacao_fase` apenas se a chave `alimentacao_semeado` não existir em `configuracoes`, e gravar essa chave no fim (assim, apagar tudo não faz o plano voltar).
- [ ] Rotas ao estilo de `/api/banhos` (mesmo tratamento de erro 500).
- [ ] Verificar: `node --check server/server.js`; com uma base de dados acessível, arrancar o servidor e confirmar com `curl` que o GET devolve 6 refeições, que um POST inválido dá 400 e que, depois de apagar tudo e reiniciar, o GET devolve `[]`. Se não houver base de dados, dizê-lo no relatório. Commit.

### Task 3: Cliente e separador "Alimentação"
**Files:** Modify `src/services/api.js`, `src/services/paginas.js`, `src/App.jsx`, `src/components/Layout.jsx`; Create `src/pages/Alimentacao.jsx`, `src/pages/Alimentacao.css`
**Interfaces:**
- Consumes: `ordenarPlano`, `proximaRefeicao`, `agoraEmLisboa` (Task 1); endpoints da Task 2.
- Produces: `api.getPlanoAlimentar(localKey = 'sofia_plano_alimentar') -> Refeicao[]`, `api.savePlanoAlimentar(refeicao)`, `api.deletePlanoAlimentar(id)` (mesmo padrão de `getBanhos/saveBanho/deleteBanho`, com cópia em localStorage); página `Alimentacao` (export default) na rota `/alimentacao`.
- [ ] Página: título; linha "Fase atual: <texto>" com editar (guarda com `api.saveConfiguracao('alimentacao_fase', texto)`); tabela das refeições por hora, a próxima destacada com a etiqueta "próxima"; botões Acrescentar, Editar e Apagar refeição (formulário e confirmação de apagar como em `BanhosTab`); estado vazio "Sem plano. Acrescenta a primeira refeição."
- [ ] Registar `/alimentacao` em `CARREGADORES` e `ORDEM_PREPARACAO` (`paginas.js`) e no `<Routes>`.
- [ ] `Layout.jsx`: remover o item `/marcos` e pôr `{ path: '/alimentacao', label: 'Alimentação', icon: <Utensils size={20} /> }` no mesmo lugar (ícone `Utensils` do lucide-react; retirar o import de `Image` se ficar sem uso).
- [ ] Estilo Natal (`[data-theme="baby-natal"]`) como nas outras páginas. Verificar no browser (desktop e 375 px). Commit.

### Task 4: "Marcos" dentro de Registos
**Files:** Modify `src/pages/Leite.jsx`, `src/pages/Leite.css`, `src/App.jsx`, `src/services/paginas.js`, `src/pages/Dashboard.jsx`
- [ ] `Leite.jsx`: 5.º botão `sub-tab-btn btn-marcos` ("Marcos", ícone `Star` do lucide-react) que faz `setActiveSubTab('marcos')`; quando ativo, mostrar `<Marcos />` (import de `./Marcos`) e **não** mostrar a barra de datas (`date-selector-bar`). Atualizar o título/descrição do cabeçalho para incluir "Marcos".
- [ ] `Leite.css`: estilo ativo de `btn-marcos` (amarelo/âmbar, com variante Natal como `btn-banho`); no telemóvel os 5 separadores em grelha de 6 colunas (3 em cima, 2 em baixo, cada um a ocupar 2 e 3 colunas respetivamente), sem sair do ecrã a 320 px.
- [ ] `/marcos` passa a redirecionar: componente `MarcosParaRegistos` que faz `sessionStorage.setItem('leite_active_tab', 'marcos')` e devolve `<Navigate to="/leite" replace />`; retirar `/marcos` de `CARREGADORES` e `ORDEM_PREPARACAO`.
- [ ] `Dashboard.jsx` (cartão dos Saltos, ~linha 320): gravar `leite_active_tab = 'marcos'` além de `marcos_active_tab = 'saltos'` e navegar para `/leite`.
- [ ] Verificar no browser: favorito `/marcos` abre Registos > Marcos; o cartão dos Saltos abre Registos > Marcos > Saltos; Leite, Fraldas, Sono e Banhos continuam iguais; 320 px e modo Natal. Commit.

### Task 5: Cartão "Próxima refeição" no Início
**Files:** Modify `src/pages/Dashboard.jsx`, `src/pages/Dashboard.css` (e a regra Natal)
**Interfaces:** Consumes `api.getPlanoAlimentar`, `proximaRefeicao`, `agoraEmLisboa`.
- [ ] Carregar o plano no `useEffect` do Dashboard como os banhos. Cartão `quick-snapshot-card` com o título "Próxima refeição", hora e nome (com "amanhã" se `amanha`), `oferecer` e `notas`; sem plano: "Sem plano alimentar". Ao tocar: `navigate('/alimentacao')`. O cartão entra por baixo dos 4 existentes (ocupa a largura toda) com o rosa da maquete; variante Natal como `bath-card`.
- [ ] Verificar no browser com plano normal, plano vazio e depois das 19:30 (alterar o relógio nas ferramentas do browser ou apagar refeições). Commit.
