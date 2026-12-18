# Tacet — Contexto Técnico para Codex

> Documento modular de contexto técnico do projeto **Tacet · Wuthering Waves Planner**.
>
> Objetivo: permitir que Codex/agentes entendam rapidamente apenas a área relevante de uma tarefa, sem precisar explorar o repositório inteiro e desperdiçar contexto/tokens.
>
> Snapshot usado como referência inicial:
>
> `396ef41c7d649877dff3c665387334bc43900456`
>
> O código atual do repositório sempre possui prioridade sobre este documento caso exista divergência.

---

<!-- CTX:00:ROUTER:BEGIN -->

# CTX:00 — Roteador de contexto

## Instrução obrigatória para agentes

Ao receber uma tarefa neste repositório:

1. **NÃO leia este documento inteiro.**
2. Leia primeiro somente `CTX:00`.
3. Identifique o domínio da tarefa.
4. Procure neste arquivo o marcador correspondente:
   - `<!-- CTX:XX:NOME:BEGIN -->`
   - `<!-- CTX:XX:NOME:END -->`
5. Leia somente esse bloco.
6. Abra inicialmente somente os arquivos listados como **Arquivos primários**.
7. Siga dependências diretas apenas se necessário.
8. Não explore o repositório inteiro por precaução.
9. Não carregue outros CTX sem necessidade concreta.
10. Em tarefas pequenas, prefira trabalhar com 1 CTX.
11. Em tarefas que realmente cruzem domínios, use no máximo 2–3 CTX inicialmente.
12. Se o código atual contradizer esta documentação, siga o código atual e atualize a documentação se a mudança for arquitetural.

## Regra de precedência

Quando houver conflito:

```text
código atual
>
testes atuais
>
dados atuais
>
este documento
>
documentação histórica
```

Este documento explica arquitetura, responsabilidades e contratos.

Ele não substitui a leitura do código diretamente afetado pela tarefa.

---

## Exemplo de uso

Pedido:

```text
Melhore a responsividade da aba Fortes no celular.
```

Ler:

```text
CTX:07 — Fortes
```

Abrir inicialmente:

```text
src/planner/forte-tree.js
src/planner/forte-progress.js
src/planner.css
```

Não abrir inicialmente:

```text
src/storage/state.js
scripts/
content/
events
farm
CI
importadores
```

---

## Mapa de tarefa → contexto

| Assunto | Contexto | Arquivos iniciais |
|---|---|---|
| arquitetura geral | `CTX:01` | README, package.json, estrutura |
| boot / app / rotas / render | `CTX:02` | `src/app.js` |
| localStorage / backup / conflitos | `CTX:03` | `src/storage/state.js` |
| cálculos de evolução | `CTX:04` | `src/domain/engine.js` |
| materiais / síntese / recipes | `CTX:05` | `src/domain/materials.js` |
| modal de planejamento em geral | `CTX:06` | `src/app.js`, `src/planner.css` |
| Fortes / passivas / árvore | `CTX:07` | `src/planner/forte-*` |
| armas no planner | `CTX:08` | `src/planner/weapon-grid.js` |
| eventos / calendário / resets | `CTX:09` | `src/domain/official-events.js` |
| Farm / Waveplates / estimativas | `CTX:10` | `src/pages/farm.js` |
| inventário / estoque | `CTX:11` | `src/pages/inventory.js` |
| configurações / backup UI | `CTX:12` | `src/pages/settings.js` |
| adicionar dados ao catálogo | `CTX:13` | `content/`, `content.mjs` |
| refresh / staging / importadores | `CTX:14` | `scripts/lib/*` |
| assets / imagens | `CTX:15` | `assets/`, `validate-assets.mjs` |
| build / CI / publicação | `CTX:16` | `build.mjs`, CI |
| testes | `CTX:17` | teste relacionado |
| CSS / responsividade / a11y | `CTX:18` | CSS relacionado |
| WebMCP / IA | `CTX:19` | `webmcp.js` |
| schemas rápidos | `CTX:20` | somente esta seção |
| workflows de manutenção | `CTX:21` | somente esta seção |
| invariantes do projeto | `CTX:22` | somente esta seção |
| não objetivos / decisões | `CTX:23` | somente esta seção |
| manutenção desta documentação | `CTX:24` | somente esta seção |

---

## Combinações comuns

### Adicionar personagem

```text
CTX:13
+
CTX:15
```

### Alterar cálculo de materiais

```text
CTX:04
+
CTX:05
```

### Alterar somente UI de Fortes

```text
CTX:07
```

Use `CTX:06` também apenas se a alteração afetar estrutura geral do modal.

### Persistência / conflito entre abas

```text
CTX:03
```

### catalog:refresh

```text
CTX:14
```

### Eventos

```text
CTX:09
```

### Build quebrando

```text
CTX:16
```

---

## Regra anti-desperdício de contexto

Não faça:

```text
"Preciso alterar 1 botão."

→ ler app.js inteiro
→ ler toda domain/
→ ler content/
→ ler scripts/
→ ler todos os testes
```

Faça:

```text
identificar domínio
↓
ler CTX correspondente
↓
abrir 1–4 arquivos diretamente relacionados
↓
seguir dependências somente quando necessário
```

<!-- CTX:00:ROUTER:END -->

---

<!-- CTX:01:OVERVIEW:BEGIN -->

# CTX:01 — Visão geral e arquitetura

## Tipo de aplicação

Tacet é uma SPA estática de planejamento para **Wuthering Waves**.

Stack principal:

```text
HTML
CSS
JavaScript ES Modules
Node.js para tooling
```

Não utiliza atualmente:

```text
React
Vue
Svelte
Angular
backend obrigatório
database remota obrigatória
bundler frontend tradicional
```

## Entrada da aplicação

```text
index.html
   ↓
src/app.js
```

## Runtime

Frontend consome:

```text
src/
data/
assets/
```

## Fonte de dados editável

```text
content/
```

é a fonte curada.

## Dados compilados

```text
data/
```

é o formato consumido no navegador.

Fluxo:

```text
content/
   ↓
scripts/catalog.mjs
   ↓
data/
   ↓
frontend
```

## Estrutura principal

```text
src/
├── app.js
├── domain/
│   ├── engine.js
│   ├── farm-rates.js
│   ├── materials.js
│   ├── official-events.js
│   └── time.js
│
├── integrations/
│   └── webmcp.js
│
├── pages/
│   ├── summary.js
│   ├── characters.js
│   ├── inventory.js
│   ├── farm.js
│   ├── events.js
│   └── settings.js
│
├── planner/
│   ├── forte-progress.js
│   ├── forte-tree.js
│   ├── level-picker.js
│   ├── planner-tabs.js
│   ├── progress-input.js
│   └── weapon-grid.js
│
├── storage/
│   └── state.js
│
├── ui/
│   ├── common.js
│   ├── components.js
│   └── forms.js
│
├── styles.css
└── planner.css
```

## Responsabilidades

```text
domain/
→ lógica de negócio pura

pages/
→ renderização das páginas principais

planner/
→ controles específicos do modal de planejamento

storage/
→ estado persistido e backup

ui/
→ helpers/componentes visuais compartilhados

app.js
→ boot, eventos globais e orquestração

content/
→ dados curados

data/
→ runtime gerado

scripts/
→ manutenção, compilação, importação e validação

assets/
→ arquivos públicos

source-assets/
→ fontes/evidências brutas
```

## Snapshot de referência

No commit usado para esta documentação:

```text
57 personagens/formas
120 armas
153 materiais
```

Esses números não são contratos.

Sempre consulte o estado atual quando a contagem importar.

## Arquivos primários

```text
README.md
package.json
index.html
src/app.js
```

## Não carregar por padrão

```text
content/characters/*
assets/*
source-assets/*
```

<!-- CTX:01:OVERVIEW:END -->

---

<!-- CTX:02:APP:BEGIN -->

# CTX:02 — Boot, navegação e renderização

## Arquivos primários

```text
src/app.js
src/pages/
src/ui/common.js
src/ui/components.js
```

## Papel de `src/app.js`

`app.js` é o principal orquestrador.

Ele controla:

```text
boot
carregamento dos dados
Store
roteamento
renderização
eventos globais
modais
planner
import/export
toasts
countdowns
integração WebMCP
```

Não mover lógica de negócio pura para `app.js`.

Se uma função puder ser testada sem DOM e sem estado global, provavelmente pertence a:

```text
src/domain/
```

---

## Rotas

Rotas principais:

```text
#summary
#characters
#inventory
#farm
#events
#settings
```

Renderizadores:

```text
summary
→ src/pages/summary.js

characters
→ src/pages/characters.js

inventory
→ src/pages/inventory.js

farm
→ src/pages/farm.js

events
→ src/pages/events.js

settings
→ src/pages/settings.js
```

---

## Contexto compartilhado das páginas

`app.js` fornece um contexto para os módulos de `pages/`.

Esse contexto inclui objetos/funções como:

```text
db
plan
state()
store
filters
event state
synthesis helpers
resultFor()
now()
```

Evite importar estado global diretamente nos módulos de página se o contexto já fornece o necessário.

---

## Banco runtime

Objeto principal:

```text
db
```

Conjuntos carregados no boot incluem aproximadamente:

```text
catalog
rules
recipes
events
character-art
```

---

## Dados lazy do planner

Somente quando o planner precisa:

```text
character-fortes
weapon-stats
```

são carregados.

Função responsável:

```text
ensurePlannerData()
```

Evite tornar esses arquivos dependência obrigatória do boot.

---

## Proteção contra async obsoleto

Planner usa:

```text
plannerRequest
```

Exemplo:

```text
abre personagem A
↓
fetch começa

abre personagem B
↓
plannerRequest muda

fetch A termina
↓
resultado antigo é ignorado
```

Preserve essa proteção em mudanças assíncronas.

---

## Render

`render()` recompõe a interface principal.

Antes:

```text
plan = allocate(state().goals, state().inventory, db)
```

`plan` é estado derivado.

Não persista `plan` diretamente.

Fonte real:

```text
state.goals
state.inventory
db
```

---

## Busca

Filtros de busca possuem debounce curto.

Render com preservação tenta manter:

```text
focus
posição do cursor
seleção do input
```

Evite adicionar rerender pesado a cada keypress.

---

## Draft de configurações

Configurações podem manter formulário ainda não salvo através de:

```text
settingsDraft
restoreSettingsDraft()
```

---

## Regra arquitetural

Mudança específica de uma página deve preferencialmente ficar em:

```text
src/pages/<pagina>.js
```

Não voltar a concentrar toda UI em `app.js`.

<!-- CTX:02:APP:END -->

---

<!-- CTX:03:STATE:BEGIN -->

# CTX:03 — Estado, localStorage, backups e concorrência entre abas

## Arquivo primário

```text
src/storage/state.js
```

## Chave persistida

```text
tacet-planner:v1
```

## Schema atual do state

```js
{
  version: 1,

  inventory: {},

  goals: [],

  events: [],

  eventCompletions: {},

  settings: {
    server: "America",
    timeZone: "America/Sao_Paulo",
    unionLevel: 1,
    dailyWaveplates: 240,
    weeklyClaimsUsed: 0,
    weeklyPeriod: null,
    yields: {}
  }
}
```

---

## Store

Classe:

```text
Store
```

Responsabilidades:

```text
estado atual
persistência
undo
snapshot
falha de storage
conflito entre abas
```

Histórico:

```text
máximo 20 estados
```

---

## Concorrência entre abas

Existem duas proteções.

### Snapshot otimista

Antes de salvar:

```text
localStorage atual
==
snapshot conhecido pela aba
```

Se diferente:

```text
conflicted = true
```

e a aba deixa de poder salvar.

Mensagem principal:

```text
Dados alterados em outra aba...
```

---

### Web Locks

Quando disponível:

```text
navigator.locks
```

é usado através de:

```text
withStorageLock()
```

para serializar operações oficiais.

O snapshot continua necessário.

---

## Não usar last-write-wins

Não trocar o modelo atual por:

```text
"última aba salva por cima"
```

sem requisito explícito.

Conflito deve continuar visível.

---

## Falha de storage

Se `localStorage` falhar:

```text
aplicação continua em memória
+
saveError
```

Usuário deve poder exportar backup.

Não transformar falha de persistência em crash total.

---

## Backup inválido

Ao carregar estado inválido:

uma cópia pode ser preservada em:

```text
tacet-planner:v1:recovery
```

e a aplicação volta ao estado padrão.

---

## Importação de backup

`parseBackup()`:

```text
limite de tamanho
↓
JSON.parse
↓
migração
↓
validateState
```

Limite atual:

```text
2 MB
```

---

## Migração histórica

Schema v0 aceito somente como:

```js
{
  version: 0,
  inventory: {}
}
```

Chaves adicionais são rejeitadas.

Motivo:

```text
não descartar dados desconhecidos silenciosamente
```

---

## Merge

`mergeState()` não substitui simplesmente todo state.

Inventário:

```text
max(valor atual, valor importado)
```

Objetivo:

```text
importar mesmo backup duas vezes
≠
duplicar estoque
```

Metas e eventos são deduplicados.

---

## Ao modificar schema persistido

Revisar obrigatoriamente:

```text
defaultState()
validateState()
parseBackup()
migrateSavedState()
mergeState()
export
import
tests
```

Se incompatível:

```text
incrementar version
+
migração explícita
```

<!-- CTX:03:STATE:END -->

---

<!-- CTX:04:ENGINE:BEGIN -->

# CTX:04 — Engine de planejamento

## Arquivo primário

```text
src/domain/engine.js
```

## Dependências diretas

```text
src/domain/materials.js
data/rules.json
data/catalog.json
```

Para bug puramente matemático, não leia UI inicialmente.

---

## Meta

Estrutura conceitual:

```js
{
  id,
  charId,
  sequence,

  current: CharacterProgress,
  target: CharacterProgress,

  weapon: WeaponGoal | null,

  done
}
```

---

## CharacterProgress

```js
{
  level,
  ascension,
  xp,

  skills: [
    number,
    number,
    number,
    number,
    number
  ],

  unlocks: [
    number,
    number,
    number,
    number,
    number,
    number
  ]
}
```

---

## Estado padrão

`emptyProgress()`:

```text
level = 1
ascension = 0
xp = 0
skills = [1,1,1,1,1]
unlocks = [0,0,0,0,0,0]
```

Nova meta geralmente começa com target:

```text
level = 20
```

---

## Validação

Contrato fundamental:

```text
target >= current
```

para:

```text
nível
ascensão
skills
unlocks
```

---

## Sequence

Cadeia de Ressonância:

```text
S0 → S6
```

---

## EXP parcial

Estado atual pode possuir EXP parcial.

Meta:

```text
xp = 0
```

No limite da ascensão:

```text
xp deve ser 0
```

---

## Skills

Cinco Fortes:

```text
Ataque básico
Habilidade de Ressonância
Circuito Forte
Liberação de Ressonância
Habilidade de Introdução
```

---

## Unlocks

Seis slots:

```text
2 passivas inerentes
4 branches externas
```

Custos:

```text
rules.unlockCosts
```

Requisitos de ascensão:

```text
rules.unlockAscensions
```

---

## `requirements()`

Calcula:

```text
ascensão
skills
passivas
EXP de personagem
arma
EXP de arma
Shell Credits
materiais
missingData
```

Se algo não estiver verificado:

não inventar custo.

Adicionar indicação em:

```text
missingData
```

---

## EXP consumível

Seleção usa bounded knapsack.

Objetivo:

```text
1. encontrar menor EXP total que cubra requisito
2. entre soluções equivalentes, minimizar quantidade de itens
```

Não substituir por greedy sem prova.

---

## Alocação

Planejamento segue a ordem das metas.

```text
meta 1
→ recebe estoque primeiro

meta 2
→ usa restante
```

Ordem é prioridade real.

Não ordenar metas internamente por:

```text
raridade
nome
personagem
ID
```

---

## Reservado não significa consumido

Criar meta:

```text
reserva recursos
```

mas NÃO reduz estoque persistido.

Consumo real ocorre em ações explícitas.

---

## Rover

Formas de Rover podem possuir:

```text
sharedProgress
```

Nível e ascensão podem ser compartilhados.

Fortes continuam separados por forma.

---

## Testes principais

```text
tests/engine.test.mjs
tests/sequence.test.mjs
tests/fortes.test.mjs
tests/weapons.test.mjs
```

<!-- CTX:04:ENGINE:END -->

---

<!-- CTX:05:SYNTHESIS:BEGIN -->

# CTX:05 — Materiais, receitas e síntese

## Arquivos primários

```text
src/domain/materials.js
content/recipes.json
scripts/lib/content.mjs
data/recipes.json
```

---

## Família de material

IDs com tier:

```text
howler-0
howler-1
howler-2
howler-3
```

`materialFamily()` remove:

```text
-\d+
```

---

## Recipe

Schema:

```js
{
  id,

  inputs: {
    "material-id": quantidade
  },

  outputs: {
    "material-id": quantidade
  },

  verified: true,

  sources: [...]
}
```

---

## `recipeFor()`

Busca recipe verificada com:

```text
1 tipo de input
1 tipo de output
output = 1 unidade do material pedido
```

---

## Purification

Recipes:

```text
purify-*
```

NÃO ficam manualmente em:

```text
content/recipes.json
```

São derivadas pelo compilador.

---

## Regra atual de Purification

Para famílias válidas:

```text
Forja
Inimigos
```

conversão:

```text
3 tiers inferiores
→
1 tier superior
```

---

## Fonte da regra

```text
synthesis-purification
```

em:

```text
content/sources.json
```

---

## Override de recipe

Se uma receita manual produz o mesmo material:

```text
receita curada
>
Purification automática
```

A `purify-*` correspondente não é criada.

---

## Separação

```text
content/recipes.json
→ somente receitas curadas

data/recipes.json
→ curadas + derivadas
```

---

## Recursão

`craftCapacity()` pode subir múltiplos tiers.

Existe proteção contra ciclos.

---

## Reserva

`reserveMaterial()` pode consumir conceitualmente material inferior e registrar passos necessários de síntese.

---

## Execução

`executeSynthesis()`:

```text
valida recipe
valida quantidade
verifica estoque
consome input
gera output
protege limite máximo
```

---

## Não implementar automaticamente

Sem requisito explícito:

```text
conversão inversa
downgrade
auto-craft silencioso
```

Síntese deve continuar ação controlada.

<!-- CTX:05:SYNTHESIS:END -->

---

<!-- CTX:06:PLANNER:BEGIN -->

# CTX:06 — Modal de planejamento

## Arquivos primários

```text
src/app.js
src/planner.css
src/planner/planner-tabs.js
src/planner/level-picker.js
src/planner/progress-input.js
```

---

## Estrutura geral

```text
dialog#modal.planner-modal
│
├── planner hero
├── sequence bar
├── planner tabs
├── planner content
│   ├── Nível
│   ├── Fortes
│   └── Arma
│
├── goal preview
└── modal footer
```

---

## Abas

```text
Nível
Fortes
Arma
```

Implementação:

```text
src/planner/planner-tabs.js
```

---

## Campos permanecem montados

Troca de aba usa:

```text
hidden
```

Não desmonta os campos.

Motivo:

```text
preservar draft
```

Não mudar para rerender da aba inteira sem considerar isso.

---

## Dados lazy

Ao abrir modal:

```text
character-fortes.json
weapon-stats.json
```

são carregados sob demanda.

---

## `editingGoal`

Planner trabalha inicialmente em cópia:

```text
editingGoal
```

O Store não é alterado a cada campo.

---

## `readGoal()`

Reconstrói a meta através de:

```text
FormData(#goal-form)
```

Portanto:

```text
name=""
inputs hidden
campos atuais
```

fazem parte do contrato do formulário.

Não renomear fields sem atualizar leitura.

---

## Preview

```text
#goal-preview
```

é atualizado com base no draft.

Não confundir preview com state persistido.

---

## Progress controls

Utiliza:

```text
levelField()
ascensionChoices()
resolveAscension()
```

Ascensão possui botão visual integrado ao controle de nível.

---

## Footer

Contém ações como:

```text
Excluir meta
Voltar
Cancelar
Feito
Salvar meta
```

Verifique ação real antes de alterar semântica.

---

## CSS

Planner deve permanecer concentrado em:

```text
src/planner.css
```

Não espalhar regras específicas pelo CSS global sem necessidade.

<!-- CTX:06:PLANNER:END -->

---

<!-- CTX:07:FORTES:BEGIN -->

# CTX:07 — Fortes, passivas e árvore

## Arquivos primários

```text
src/planner/forte-tree.js
src/planner/forte-progress.js
src/planner.css
```

## Dados

```text
data/character-fortes.json
data/forte-descriptions-pt.json
```

São lazy-loaded pelo planner.

---

## Cinco branches

```text
0 — ATQ Normal
1 — Habilidade de Ressonância
2 — Circuito Ressonante
3 — Liberação de Ressonância
4 — Habilidade Intro
```

---

## Estrutura da branch

```text
passiva superior
↓
passiva inferior
↓
base
↓
nome da habilidade
↓
Atual / Meta
```

---

## Unlocks

Array com 6 posições.

Branch central:

```text
column === 2
```

usa duas flags.

Branches externas representam profundidade de unlock:

```text
0
1
2
```

---

## Funções principais

```text
nodeUnlocked()
toggleForteNode()
```

em:

```text
src/planner/forte-progress.js
```

Não alterar armazenamento somente para resolver layout.

---

## Modos de edição

```text
Já tenho
→ current

Quero liberar
→ target
```

`target` não pode ficar abaixo de `current`.

---

## Estados visuais

```text
owned
planned
não selecionado
```

Owned tem precedência.

---

## Tooltip / detalhe

Cada node possui:

```html
popover="manual"
role="tooltip"
```

Lifecycle:

```text
show()
hide()
positionDetail()
```

---

## Desktop

Tooltip fica próximo ao node.

Árvore mostra as cinco branches simultaneamente.

Existe stagger vertical entre branches.

---

## Mobile atual

Breakpoint principal da árvore:

```text
max-width: 700px
```

No mobile:

```text
forte-tree
→ grid horizontal

grid-auto-flow: column
grid-auto-columns: 82%
overflow-x: auto
scroll-snap-type: x mandatory
```

Cada branch vira um card.

Próxima branch aparece parcialmente.

---

## Mobile tooltip

No mobile o detalhe funciona como bottom sheet visual:

```text
left: 12px
right: 12px
bottom: 12px
top: auto
```

---

## Touch

`pointerover` / `pointerout` ignoram:

```text
pointerType === "touch"
```

Clique continua funcionando.

---

## Scroll

Scroll relevante fecha tooltip aberto.

Resize/orientation change também fecha.

Clique externo fecha detalhe.

---

## Nodes

Touch target deve permanecer aproximadamente:

```text
44px+
```

Nodes atuais ficam em torno de:

```text
46–52px
```

Não reduzir para "caber".

---

## Atual / Meta

Ficam lado a lado em cada branch.

Level picker possui regras mobile próprias.

---

## Para mudança puramente CSS

Leia primeiro:

```text
src/planner.css
```

Leia `forte-tree.js` somente se envolver:

```text
tooltip
popover
touch
click
estado
posicionamento JS
```

---

## Teste principal

```text
tests/fortes.test.mjs
```

<!-- CTX:07:FORTES:END -->

---

<!-- CTX:08:WEAPON-PLANNER:BEGIN -->

# CTX:08 — Armas dentro do planner

## Arquivos primários

```text
src/planner/weapon-grid.js
src/app.js
src/planner.css
```

Dados:

```text
data/catalog.json
data/weapon-stats.json
```

---

## Tipos canônicos

```text
Broadblade
Sword
Rectifier
Pistols
Gauntlets
```

Esses IDs internos não devem ser traduzidos.

---

## Labels UI

```text
Broadblade → Espadão
Sword → Espada
Rectifier → Retificador
Pistols → Pistolas
Gauntlets → Manoplas
```

Helper:

```text
weaponLabel()
```

---

## Goal de arma

Pode ser:

```js
weapon: null
```

ou:

```js
{
  id,

  current: {
    level,
    ascension,
    xp
  },

  target: {
    level,
    ascension,
    xp: 0
  }
}
```

---

## Compatibilidade

Arma precisa possuir tipo compatível com o personagem.

Validação ocorre no engine.

---

## Weapon stats

```text
data/weapon-stats.json
```

é cache auxiliar com:

```text
atributos
passiva
informações de nível
```

Não é a única fonte de custos.

---

## Limites

Não assumir todas as armas como:

```text
maxLevel = 90
maxAscension = 6
```

Armas de baixa raridade podem ter limites menores.

---

## Tooltip

Weapon tooltip é separado do sistema de Fortes.

Não acoplar ambos sem necessidade.

<!-- CTX:08:WEAPON-PLANNER:END -->

---

<!-- CTX:09:EVENTS:BEGIN -->

# CTX:09 — Eventos, calendário e resets

## Arquivos primários

```text
src/domain/official-events.js
src/domain/time.js
src/pages/events.js
content/events.json
```

---

## Fonte

Curada:

```text
content/events.json
```

Runtime:

```text
data/events.json
```

Eventos não recorrentes atualizados para a Versão 3.8 ("Lilies in a Dying Dream", nov–dez/2026) com ícones SVG dedicados em `assets/events/` e retratos quadrados `256x256` RGBA `.webp` dos personagens nos dois Convenes, mantendo os 5 recorrentes intactos; `data/events.json` segue com `"Ermos do Lamento"` em `whimperingwastes`.

Versão 4.0 (22/12/2026 00:00 -03:00) cadastrada em 18/12/2026: Convene Fase I (Anna, Aemeath, Mornye), Fase II (Lucielle, Qingxiao, Denia, início 14/01/2027), colab Cyberpunk (Lucy, Rebecca, até 01/02/2027 13:59) e presente de 120 mi downloads (até 31/12/2026 12:59). Convenção: horários do servidor America convertidos para -03:00 (troca de fase às 10:00 do servidor = 12:00). Fim da Fase II inferido do fim da colab; eventos da 4.0 sem data publicada (logins, combate, minigames) não foram cadastrados. Retratos de quem ainda não está no catálogo ficam em `assets/events/convene/` (`anna.webp`, `lucielle.webp` = IconRoleHead256 78/79 do static.nanoka.cc).

---

## Eventos oficiais

Catálogo runtime:

```text
db.events
```

Conclusões do usuário:

```text
state.eventCompletions
```

Não modificar catálogo oficial para salvar conclusão.

---

## Eventos pessoais

Também existe:

```text
state.events
```

para eventos persistidos pessoais/legados.

---

## Tipos oficiais

```text
event
banner
recurring
```

---

## Evento permanente

```js
{
  permanent: true
}
```

não exige `end` como evento finito normal.

---

## Servidores

Valores suportados:

```text
America
Europe
Asia
SEA
```

---

## Recorrência por servidor

```js
{
  reset: {
    serverReset: "daily"
  }
}
```

ou:

```js
{
  reset: {
    serverReset: "weekly"
  }
}
```

---

## Recorrência por intervalo

```js
{
  reset: {
    anchor: "...",
    everyHours: N
  }
}
```

ou:

```js
{
  reset: {
    anchor: "...",
    everyDays: N
  }
}
```

Nunca ambos.

---

## Reset

`time.js` usa:

```text
server offset
dailyResetHour
weeklyResetDay
```

---

## Conclusão recorrente

Para eventos recorrentes, uma conclusão pode armazenar timestamp.

Isso permite verificar se foi concluído no ciclo atual.

---

## UI

Página possui:

```text
Lista
Calendário
```

Timezone usado vem das configurações.

---

## Validação

`validateEventCatalog()` valida:

```text
ID
título
datas
servidores
tipo
imagens
banners
recurrence
```

Não afrouxar validação só para fazer conteúdo inválido passar.

<!-- CTX:09:EVENTS:END -->

---

<!-- CTX:10:FARM:BEGIN -->

# CTX:10 — Farm e estimativas

## Arquivos primários

```text
src/pages/farm.js
src/domain/farm-rates.js
src/domain/engine.js
```

---

## Fonte dos dados

Farm usa:

```text
plan.totals
```

gerado por:

```text
allocate()
```

Não recalcular toda necessidade separadamente na página.

---

## Estimativa

Depende de:

```text
missing
drop médio
Waveplates por tentativa
Waveplates por dia
```

Pode gerar:

```text
tentativas
Waveplates
dias
```

---

## Rates

Padrões:

```text
src/domain/farm-rates.js
```

Overrides do usuário:

```text
state.settings.yields
```

---

## Union Level

A página mostra Union Level/SOL3.

As estimativas atuais não representam simulador completo de todos os drops por dificuldade.

UI deve continuar deixando claro que são médias.

---

## Weekly

Usa:

```text
weeklyClaimsUsed
```

para informar limite semanal restante.

---

## Coleta livre

Atividades sem Waveplates:

```text
cost = 0
```

podem não possuir estimativa de dias.

---

## Síntese

Farm pode sugerir synthesis.

Não aplicar automaticamente sem ação explícita.

<!-- CTX:10:FARM:END -->

---

<!-- CTX:11:INVENTORY:BEGIN -->

# CTX:11 — Inventário

## Arquivo primário

```text
src/pages/inventory.js
```

Dependências:

```text
state.inventory
plan
domain/materials.js
```

---

## Formato

```js
inventory: {
  "material-id": quantidade
}
```

Somente IDs conhecidos passam por `validateState()`.

---

## Conceitos diferentes

```text
Estoque
Reservado
Disponível
Faltando
```

Não usar os termos como sinônimos.

---

## Reserva

Reserva é derivada do plano.

Inventário não diminui apenas por existir uma meta.

---

## Filtros

```text
pesquisa
categoria
usados nas metas
```

---

## XP virtual

Engine pode usar:

```text
xp-potion
xp-energy
```

Esses IDs representam categorias agregadas de EXP.

O inventário real continua contendo materiais específicos.

---

## Edição

Inputs de estoque precisam continuar passando pelo Store e proteção de persistência.

---

## Síntese

Botão pode aparecer para famílias que possuem recipe válida.

<!-- CTX:11:INVENTORY:END -->

---

<!-- CTX:12:SETTINGS:BEGIN -->

# CTX:12 — Configurações, importação e exportação

## Arquivos primários

```text
src/pages/settings.js
src/storage/state.js
src/app.js
src/ui/forms.js
```

---

## Settings

Schema contém:

```text
server
timeZone
unionLevel
dailyWaveplates
weeklyClaimsUsed
weeklyPeriod
yields
```

Nem todos precisam aparecer diretamente no formulário atual.

---

## Servidor

Opções devem vir de:

```text
db.rules.servers
```

quando possível.

---

## Timezone

Validado via:

```text
Intl.DateTimeFormat
```

---

## Backup inclui

```text
inventário
metas
eventos
conclusões
configurações
```

---

## Segurança

Backup importado é reconstruído explicitamente.

Não copiar objeto arbitrário para Store.

---

## Draft

Configurações não submetidas podem sobreviver a rerender através de:

```text
settingsDraft
restoreSettingsDraft()
```

<!-- CTX:12:SETTINGS:END -->

---

<!-- CTX:13:CONTENT:BEGIN -->

# CTX:13 — Content e catálogo

## Arquivos primários

```text
content/
scripts/lib/content.mjs
scripts/catalog.mjs
scripts/data-check.mjs
```

---

## Regra principal

```text
content/
=
fonte humana/curada

data/
=
runtime compilado
```

Nunca editar `data/*.json` manualmente para alterar conteúdo principal.

---

## Estrutura

```text
content/
├── characters/
├── weapons/
├── materials/
├── config/
├── events.json
├── forte-descriptions-pt.json
├── manifest.json
├── recipes.json
├── sources.json
└── README.md
```

---

## Characters

Formato:

```text
content/characters/<id>.json
```

Filename deve corresponder ao:

```text
row.id
```

Cada personagem precisa de:

```text
art.icon
art.card
art.banner
```

---

## Weapons

Agrupadas em:

```text
broadblade.json
gauntlets.json
pistols.json
rectifier.json
sword.json
```

---

## Materials

Grupos:

```text
bosses
collectibles
currency
enemies
experience
forgery
special
weekly
```

---

## Config

```text
activities.json
progression.json
servers.json
```

---

## Manifest

Controla ordenação de:

```text
characters
weapons
materials
art
rules
```

Não depender de ordem de `readdir()`.

---

## Sources schema

```js
{
  id: string,
  url: string,
  scope: string,
  consultedAt: "YYYY-MM-DD",
  gameVersion: string | null,
  note: string
}
```

Inválidos historicamente:

```text
title
notes
```

---

## Recipes

`content/recipes.json`:

```text
somente recipes curadas
```

Purification é derivada.

---

## Catalog

```bash
npm run catalog
```

Fluxo:

```text
load content
↓
validate
↓
derive runtime
↓
write data
```

---

## Data check

```bash
npm run data:check
```

Verifica sincronia.

Não repara automaticamente.

---

## Caches especiais

```text
data/character-fortes.json
data/weapon-stats.json
```

não são dados principais gerados pelo catalog normal.

Devem ser preservados.

---

## Ao adicionar personagem/material/arma

Considerar:

```text
content
sources
manifest
assets
validação
catalog
tests
```

---

## Personagem novo via Akademiya

`catalog:refresh` reconstrói os personagens a partir das pastas de `source-assets/wuwa/characters/`; personagem sem pasta some no próximo refresh.

```text
node scripts/akademiya-character-source.mjs <characterId> <Pasta>
  → <Pasta>/<slug>.akademiya.json (+ retrato); Rover: arquivo extra na pasta Rover
content/characters/<id>.json com art (icon/card: IconRoleHead256/IconRolePile do static.nanoka.cc; banner = card,
  pois a CDN da wiki bloqueia download automatizado) + characterOrder/artOrder no manifest
arma assinatura: node scripts/refresh-weapons.mjs + imagem assets/weapons/<weaponId>.webp
npm run catalog:refresh   (baixa imagens de materiais novos)
tradução PT dos 2 nós de Forte em forte-descriptions-pt.json (formato compacto, 1 linha por id) → npm run catalog
node scripts/refresh-character-fortes.mjs ; node scripts/refresh-weapon-stats.mjs
atualizar contagens fixas em tests/catalog, content e weapons
```

O gerador foi conferido contra os totais Game8 da Lynae (idênticos). Em 18/12/2026: 61 personagens (Hsin, Suoming, Lily, Rover Electro), 123 armas (Lullaby, Blooming Jadehaven, Unspoken Rue), 157 materiais (Bloom of Hearkening, Miasmic Branch, Reverie Lily, Remnant of the Wheel). Família Mask of Constraint…Insanity existe no Akademiya, mas nenhuma arma/personagem do catálogo usa. Anna/Lucielle (4.0) ainda não estão no Akademiya.

<!-- CTX:13:CONTENT:END -->

---

<!-- CTX:14:REFRESH:BEGIN -->

# CTX:14 — Refresh, staging e concorrência de filesystem

## Arquivos primários

```text
scripts/lib/staging.mjs
scripts/lib/refresh-content.mjs
scripts/lib/content.mjs
scripts/refresh-content.mjs
scripts/import-wuwa.mjs
scripts/import-weapons.mjs
```

Testes:

```text
tests/refresh-content.test.mjs
tests/staging-hardening.test.mjs
tests/content.test.mjs
```

---

## Fluxo suportado

```bash
npm run catalog:refresh
```

Importadores diretos contra root real não são o fluxo padrão.

---

## Objetivo

Uma atualização externa envolve:

```text
rede
source-assets
snapshots
assets
content
data
```

Uma falha não pode deixar projeto metade antigo/metade novo.

---

## Workspace

Fluxo:

```text
projeto real
↓
fingerprint baseline
↓
workspace temporária
↓
cópia validada
↓
importadores
↓
content validado
↓
data gerado
↓
expected fingerprints
↓
commit transacional
```

---

## Protected paths

```text
content/
data/
scripts/wuwa-reference.json
scripts/weapons-reference.json
assets/materials/
assets/weapons/
```

---

## Fingerprint

Usa:

```text
SHA-256
```

Considera:

```text
conteúdo
path relativo
tamanho
arquivo
diretório
diretório vazio
ausência
symlink
tipo
```

---

## Stable fingerprint

`stableFingerprintPath()` executa leituras consecutivas.

Se o estado muda:

```text
ConcurrentWriteError
```

---

## Workspace precisa representar baseline

Depois da cópia:

```text
fingerprint(workspace)
==
baseline
```

e:

```text
fingerprint(project real)
==
baseline
```

Caso contrário:

```text
abort
```

---

## Expected state

Depois dos importadores:

```text
expected
```

representa estado final correto da transação.

---

## Assets novos

Assets novos não sobrescrevem silenciosamente arquivos concorrentes.

Se target aparece no meio:

```text
conflito
```

---

## Swap

Para targets existentes:

```text
target
↓ rename
backup
```

Fingerprint do backup deve corresponder ao baseline.

Isso reduz race entre:

```text
check
e
rename
```

---

## Pós-install

Depois de instalar um target:

```text
fingerprint(target)
==
expected
```

é validado.

Targets anteriores também são revalidados enquanto swaps seguintes ocorrem.

---

## Final

Antes de retornar sucesso:

```text
assertExpected(...)
↓
checkRuntimeData(project)
↓
assertExpected(...)
```

---

## Rollback

Se erro ocorre:

```text
assets novos
swaps
snapshots
```

são revertidos.

---

## Recovery de alteração externa

Se o target instalado pelo refresh foi alterado externamente:

não destruir a alteração.

Preservar em:

```text
.refresh-conflict-recovery-*
```

Depois restaurar baseline.

---

## Falha no rollback

Se rollback não consegue terminar:

```text
backups permanecem
```

e staging não deve ser apagado de forma destrutiva.

---

## `withStagedDirectory()`

É um helper compare-and-swap usado por:

```text
writeRuntimeData()
writeCuratedContent()
```

Também protege operações standalone.

---

## `writeStagedFile()`

Atualização transacional para um arquivo individual.

Exemplo:

```text
reference snapshots
```

---

## Outros writers protegidos

```text
refresh-character-fortes.mjs
refresh-weapon-stats.mjs
refresh-weapons.mjs
```

---

## Limite físico

Não tente "corrigir" cenários impossíveis de observar, como:

```text
A
→ B
→ A
```

inteiramente entre duas observações.

Também é possível alguém escrever depois da última verificação da transação.

Isso é uma edição posterior, não bug do refresh.

<!-- CTX:14:REFRESH:END -->

---

<!-- CTX:15:ASSETS:BEGIN -->

# CTX:15 — Assets e fontes brutas

## Assets públicos

```text
assets/
├── brand/
├── characters/
│   ├── cards/
│   ├── icons/
│   └── splash/
├── events/
├── materials/
├── ui/
│   ├── forte/
│   └── planner/
└── weapons/
```

---

## Source assets

```text
source-assets/
```

contém arquivos brutos/evidências.

Não é runtime.

---

## Build

Não publica:

```text
source-assets/
content/
```

---

## Validação

Arquivo:

```text
scripts/validate-assets.mjs
```

Paths válidos:

```text
HTTPS
```

ou path local dentro de:

```text
assets/
```

---

## Path traversal

Referência local que resolve fora de `assets/` deve falhar.

---

## Arquivo ausente

Asset local referenciado precisa existir.

---

## Character art

Runtime:

```text
data/character-art.json
```

Campos principais:

```text
icon
card
banner
```

---

## Regra

Frontend nunca deve depender diretamente de:

```text
source-assets/
```

<!-- CTX:15:ASSETS:END -->

---

<!-- CTX:16:BUILD:BEGIN -->

# CTX:16 — Build, CI e deploy

## Package scripts

```bash
npm run dev
npm run build
npm run preview
npm test
npm run catalog
npm run catalog:refresh
npm run data:check
```

---

## Node

Projeto:

```text
>= 22
```

CI atual:

```text
Node 24
```

---

## Build

Arquivo:

```text
scripts/build.mjs
```

Antes de montar produção:

```text
checkRuntimeData()
```

---

## Saída

```text
dist/
```

Build copia:

```text
src/
data/
assets/
index.html
```

---

## Não entra em dist

```text
content/
source-assets/
scripts/
tests/
docs/
```

---

## Build valida

```text
runtime data
assets
JS syntax
JSON parse
```

---

## CI

Arquivo:

```text
.github/workflows/ci.yml
```

Fluxo atual:

```bash
npm ci

npm run data:check

npm run catalog
git diff --exit-code -- data/

npm test

npm run build
```

---

## Determinismo

Após:

```bash
npm run catalog
```

um repo sincronizado não deve produzir diff em:

```text
data/
```

---

## Regra

Build não deve regenerar silenciosamente dados stale.

O erro precisa aparecer.

<!-- CTX:16:BUILD:END -->

---

<!-- CTX:17:TESTS:BEGIN -->

# CTX:17 — Testes

## Runner

```bash
node --test tests/*.test.mjs
```

---

## Snapshot de referência

```text
162 testes
162 passando
```

Contagem futura pode mudar.

---

## Suites

```text
tests/boot.test.mjs
tests/build.test.mjs
tests/catalog.test.mjs
tests/content.test.mjs
tests/element-labels.test.mjs
tests/engine.test.mjs
tests/farm-rates.test.mjs
tests/fortes.test.mjs
tests/official-events.test.mjs
tests/persistence-forms.test.mjs
tests/progress-input.test.mjs
tests/refresh-content.test.mjs
tests/sequence.test.mjs
tests/staging-hardening.test.mjs
tests/synthesis.test.mjs
tests/weapons.test.mjs
```

---

## Estratégia

Antes da suite inteira, rodar teste relacionado quando possível.

Exemplos:

```text
Fortes
→ fortes.test.mjs

eventos
→ official-events.test.mjs

síntese
→ synthesis.test.mjs

refresh
→ refresh-content.test.mjs
→ staging-hardening.test.mjs
```

---

## Filesystem tests

Utilizar:

```text
mkdtemp
tmpdir
fixtures
```

Nunca alterar `content/` ou `data/` real do working tree durante testes.

---

## Regressão

Ao corrigir bug real:

```text
adicionar reprodução
↓
provar falha
↓
corrigir
↓
provar sucesso
```

quando viável.

---

## CSS

Não criar teste unitário inútil apenas para conferir:

```text
"grid-auto-columns existe"
```

Teste comportamento JS quando houver comportamento JS.

<!-- CTX:17:TESTS:END -->

---

<!-- CTX:18:UI:BEGIN -->

# CTX:18 — UI, CSS, responsividade e acessibilidade

## Arquivos primários

```text
src/styles.css
src/planner.css
src/ui/common.js
src/ui/components.js
```

---

## CSS

```text
styles.css
→ aplicação geral

planner.css
→ modal/planner
```

---

## Escape

Valores dinâmicos inseridos em HTML devem usar:

```text
escape()
```

quando aplicável.

Implementação:

```text
src/ui/common.js
```

---

## Labels dos elementos

IDs internos:

```text
Fusion
Glacio
Aero
Electro
Spectro
Havoc
```

Labels visíveis:

```text
Fusion  → Térmico
Glacio  → Criogênico
Aero    → Pneumático
Electro → Voltaico
Spectro → Fotônico
Havoc   → Aniquilante
```

Não mudar IDs internos por tradução.

---

## Weapon labels

```text
Broadblade → Espadão
Rectifier  → Retificador
Sword      → Espada
Pistols    → Pistolas
Gauntlets  → Manoplas
```

---

## Acessibilidade

Preservar:

```text
aria-label
aria-pressed
aria-current
aria-expanded
aria-controls
aria-activedescendant
role=tab
role=tabpanel
role=listbox
role=option
aria-live
focus-visible
skip-link
```

---

## Level picker

Input continua sendo elemento real.

Popup:

```text
role=listbox
```

Botões:

```text
role=option
```

---

## Mobile

Breakpoints importantes existentes:

```text
700px
600px
420px
```

Não adicionar breakpoints específicos para cada aparelho sem necessidade.

---

## Motion

Projeto respeita:

```text
prefers-reduced-motion
```

em interações existentes.

---

## Check mínimo de responsividade

Quando mudança for mobile:

```text
320px
360px
390px
430px
desktop
```

Se componente tiver altura relevante:

```text
landscape mobile
```

também.

<!-- CTX:18:UI:END -->

---

<!-- CTX:19:WEBMCP:BEGIN -->

# CTX:19 — WebMCP / integração com modelos

## Arquivo primário

```text
src/integrations/webmcp.js
```

---

## Feature detection

Somente registra tools quando existe:

```js
document.modelContext?.registerTool
```

Aplicação normal deve continuar funcionando sem essa API.

---

## `read_tacet_plan`

Tool somente leitura.

Permite consultar:

```text
metas
materiais
alocados
faltantes
```

Não altera estoque.

---

## `start_tacet_goal`

Abre configuração de meta.

Não:

```text
salva automaticamente
consome recursos
```

Usuário continua no controle do formulário.

---

## Input schemas

São restritos.

Não aceitar campos arbitrários sem motivo.

---

## Lifecycle

Tools usam:

```text
AbortController
```

e são abortadas em:

```text
pagehide
```

<!-- CTX:19:WEBMCP:END -->

---

<!-- CTX:20:SCHEMAS:BEGIN -->

# CTX:20 — Schemas rápidos

## State

```js
{
  version: 1,
  inventory: Record<MaterialId, integer>,
  goals: Goal[],
  events: PersonalEvent[],
  eventCompletions: Record<EventId, boolean | ISODate>,
  settings: Settings
}
```

---

## Goal

```js
{
  id: string,
  charId: string,
  sequence: 0..6,

  current: CharacterProgress,
  target: CharacterProgress,

  weapon: WeaponGoal | null,

  done: boolean
}
```

---

## CharacterProgress

```js
{
  level: integer,
  ascension: integer,
  xp: integer,

  skills: [
    integer,
    integer,
    integer,
    integer,
    integer
  ],

  unlocks: [
    integer,
    integer,
    integer,
    integer,
    integer,
    integer
  ]
}
```

---

## WeaponGoal

```js
{
  id: WeaponId,

  current: {
    level,
    ascension,
    xp
  },

  target: {
    level,
    ascension,
    xp
  }
}
```

---

## Source

```js
{
  id: string,
  url: string,
  scope: string,
  consultedAt: "YYYY-MM-DD",
  gameVersion: string | null,
  note: string
}
```

---

## Recipe

```js
{
  id: string,

  inputs: {
    [MaterialId]: positiveInteger
  },

  outputs: {
    [MaterialId]: positiveInteger
  },

  verified: boolean,

  sources: SourceId[]
}
```

---

## Published event

```js
{
  id,
  title,
  start,

  end?,
  permanent?,

  servers?,
  type?,

  icon?,
  banners?
}
```

---

## Recurring event

```js
{
  type: "recurring",

  reset:
    | {
        serverReset: "daily" | "weekly"
      }

    | {
        anchor,
        everyHours
      }

    | {
        anchor,
        everyDays
      }
}
```

<!-- CTX:20:SCHEMAS:END -->

---

<!-- CTX:21:WORKFLOWS:BEGIN -->

# CTX:21 — Workflows recomendados

## Bug pequeno de UI

```text
identificar componente
↓
ler CTX correspondente
↓
abrir JS/CSS relacionado
↓
corrigir
↓
teste relacionado
↓
npm test
↓
npm run build
```

Não analisar `scripts/` ou `content/` sem motivo.

---

## Bug de cálculo

```text
domain/
↓
teste específico
↓
UI consumidora somente se necessário
```

Não corrigir matemática diretamente na página.

---

## Adicionar personagem

```text
content/characters/<id>.json
↓
art
↓
sources
↓
manifest
↓
npm run catalog
↓
npm run data:check
↓
npm test
↓
npm run build
```

---

## Atualização externa

```bash
npm run catalog:refresh
```

Evitar executar importadores diretamente no root real.

---

## Evento oficial

```text
content/events.json
↓
npm run catalog
```

Não editar:

```text
data/events.json
```

---

## Recipe manual

Editar:

```text
content/recipes.json
```

Não adicionar manualmente:

```text
purify-*
```

---

## State schema

Antes de alterar:

```text
defaultState
validateState
migration
merge
backup import
backup export
tests
```

---

## Planner

Identifique primeiro:

```text
modal geral
Fortes
Arma
Nível
```

e leia somente contexto correspondente.

<!-- CTX:21:WORKFLOWS:END -->

---

<!-- CTX:22:INVARIANTS:BEGIN -->

# CTX:22 — Invariantes críticos

Salvo pedido explícito, trate isto como contrato.

## Stack

```text
SPA estática
ES Modules
sem framework frontend
sem backend obrigatório
```

---

## Dados

```text
content
=
fonte curada

data
=
runtime compilado
```

---

## Build

```text
build verifica dados

build não corrige dados stale silenciosamente
```

---

## Store

```text
conflito entre abas
→ bloqueia gravação
```

---

## Planner

```text
troca de aba
→ não perde draft
```

---

## Goal

```text
target >= current
```

---

## Prioridade

```text
ordem das metas
=
ordem de reserva de recursos
```

---

## Inventário

```text
reservado
!=
consumido
```

---

## Síntese

```text
não aplicar automaticamente sem ação explícita
```

---

## Eventos

```text
catálogo oficial
!=
conclusão do usuário
```

---

## Refresh

```text
não sobrescrever edição concorrente silenciosamente
```

---

## Rollback

```text
edição externa pós-install
→ preservar antes de restaurar baseline
```

---

## Runtime

Não publicar:

```text
content/
source-assets/
```

---

## IDs

Evitar renomear IDs existentes.

Podem existir em:

```text
localStorage
backups
goals
inventory
events
references
```

Renome exige migração.

<!-- CTX:22:INVARIANTS:END -->

---

<!-- CTX:23:NON-GOALS:BEGIN -->

# CTX:23 — Não objetivos e decisões atuais

## Backend

Não existe backend obrigatório.

Não presumir automaticamente:

```text
Firebase
SQL
REST API
servidor de conta
```

---

## Framework frontend

Não introduzir React/Vue/Svelte só para resolver componente local.

---

## Farm

Não é simulador perfeito de RNG/drops do jogo.

Estimativas são aproximações.

---

## Eventos

Não existe sincronização automática obrigatória com API oficial.

Catálogo é curado/versionado.

---

## Build

Não busca internet.

Deve funcionar usando conteúdo versionado.

---

## Catalog

```bash
npm run catalog
```

também não deve depender de rede.

---

## Refresh

Rede fica em:

```bash
npm run catalog:refresh
```

ou scripts explícitos de atualização.

---

## Caches

```text
character-fortes
weapon-stats
```

não devem virar dependência obrigatória do boot normal.

<!-- CTX:23:NON-GOALS:END -->

---

<!-- CTX:24:DOC-MAINTENANCE:BEGIN -->

# CTX:24 — Manutenção desta documentação

Este arquivo deve documentar:

```text
arquitetura
responsabilidades
contratos
schemas
fluxos
invariantes
```

Não deve tentar duplicar cada linha do código.

---

## Atualizar quando mudar

Atualize esta documentação quando houver:

```text
nova área estrutural
mudança de arquitetura
nova rota
mudança de schema do state
novo runtime JSON importante
nova responsabilidade de módulo
novo pipeline
mudança content/data
novo comando npm importante
```

---

## Atualizações pequenas

Por decisão do projeto, **toda implementação** deve atualizar o bloco CTX
diretamente relacionado, mesmo quando for um ajuste pequeno de CSS, texto,
personagem, material, evento ou asset. Para essas mudanças, registre apenas
uma nota curta sobre o comportamento ou arquivo afetado; não duplique detalhes
do código nem leia outros blocos sem necessidade.

---

## Criando novo contexto

Formato:

```html
<!-- CTX:XX:NOME:BEGIN -->
```

seguido por:

```markdown
# CTX:XX — Nome
```

e terminando com:

```html
<!-- CTX:XX:NOME:END -->
```

Depois adicionar ao:

```text
CTX:00
```

---

## Regra para agentes

Se este documento estiver desatualizado:

```text
não alterar código para fazê-lo combinar com a documentação
```

Faça:

```text
verifique código atual
↓
siga código atual
↓
atualize documentação se necessário
```

---

## Leitura completa

Só é apropriado ler todo este documento quando a tarefa explicitamente for:

```text
revisão completa da arquitetura
documentação global
auditoria geral do projeto
refatoração estrutural ampla
```

Para tarefas normais:

```text
CTX:00
+
1 CTX específico
```

deve ser o padrão.

<!-- CTX:24:DOC-MAINTENANCE:END -->

---

# Instrução curta para AGENTS.md

Além deste arquivo, recomenda-se colocar no `AGENTS.md` da raiz:

```text
CONTEXTO DO PROJETO

Antes de explorar o repositório, abra `docs/CODEX_CONTEXT.md` e leia SOMENTE a seção `CTX:00 — Roteador de contexto`.

Escolha o CTX correspondente à tarefa e leia somente esse bloco.

Não leia `CODEX_CONTEXT.md` inteiro por padrão.

Abra inicialmente apenas os arquivos indicados em "Arquivos primários" do CTX selecionado.

Siga dependências diretas somente quando necessário.

Não explore o repositório inteiro para tarefas locais.

Se código atual e documentação divergirem, o código atual possui prioridade.

Atualize `CODEX_CONTEXT.md` somente quando a mudança alterar arquitetura, contratos, schemas ou responsabilidades relevantes.
```

---

# Fluxo esperado do Codex

```text
pedido do usuário
        ↓
docs/CODEX_CONTEXT.md
        ↓
ler CTX:00
        ↓
identificar área
        ↓
ler somente CTX específico
        ↓
abrir arquivos primários
        ↓
diagnosticar
        ↓
seguir apenas dependências necessárias
        ↓
implementar
        ↓
testar escopo
        ↓
testes/build apropriados
```

Evitar:

```text
pedido simples
↓
ler 80 arquivos
↓
analisar projeto inteiro
↓
gastar contexto
↓
descobrir que precisava mudar 6 linhas de CSS
```
