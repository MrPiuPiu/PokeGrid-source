<div align="center">

<img src="tray.png" width="72" alt="PokeGrid">

# PokeGrid

**Quatro contas de Poke Idle World em uma janela só.**

![Plataforma](https://img.shields.io/badge/Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-0078D6)
![Electron](https://img.shields.io/badge/Electron-43-47848F)
[![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)

[English](README.en.md)

<img src="docs/modo-simples.png" width="880" alt="Modo Simples: painel com os números das quatro contas">

<sub>Modo Simples: esconde o jogo e mostra só os números. Cada seção pode ser movida e redimensionada.</sub>

</div>

> Esta é a versão que roda a partir do código. Não tem executável pronto pra baixar: você pega o código, olha o que ele faz e roda você mesmo. Assim a confiança fica com você, não comigo.

> 🔰 **Nunca mexeu com isso?** Tem um passo a passo pra leigo aqui: **[TUTORIAL.md](TUTORIAL.md)** (ou o arquivo `COMO USAR.txt` dentro da pasta).

> ### 🔒 Seus dados de login ficam só no seu computador
> Login e senha são criptografados no seu próprio PC e nunca saem dele. Nada de servidor, nada de repositório. O código está todo aqui pra você conferir.

## O que é

Quatro contas rodando ao mesmo tempo, cada uma no seu quadrante e com sessão separada. Você salva o login uma vez e o app entra sozinho nas próximas. Se a sessão cair no meio do farm, ele loga de novo sem você precisar estar por perto. Ele não automatiza o jogo nem toca no captcha, só organiza as contas que você já tem.

## Como rodar

Você precisa do Node.js instalado uma vez. Depois é rápido.

**1. Instale o Node.js**  
Baixe a versão LTS em [nodejs.org](https://nodejs.org) e instale (é next, next, finish).

**2. Baixe este código**  
Clique no botão verde **Code** aqui em cima e depois em **Download ZIP**. Extraia a pasta onde quiser. Quem usa Git pode clonar:

```bash
git clone https://github.com/soufoka/PokeGrid-source.git
```

**3. Abra o app**  
No Windows, dê dois cliques no arquivo **Abrir PokeGrid** (`.bat`) dentro da pasta. Na primeira vez ele instala o necessário numa janela preta e abre o app; nas próximas a janela só pisca e o app abre na hora. Quer um atalho? Botão direito nele, **Enviar para → Área de trabalho (criar atalho)**.

Também dá pra usar o **iniciar.bat**, mas ele mantém uma janela preta aberta e, se ela for fechada, o app fecha junto.

No macOS ou Linux, abra o terminal na pasta e rode:

```bash
bash iniciar.sh
```

Pronto. Entre ou crie uma conta em cada painel e, em **Treinadores**, salve o login. Da próxima vez ele entra sozinho.

## Documentação

| | |
|---|---|
| **[Manual](MANUAL.md)** | O que cada botão e cada seção faz, em linguagem simples |
| **[FAQ](FAQ.md)** | Dúvidas frequentes: atualizar sem perder nada, pokébola sumida, scripts, planilhas |
| **[Tutorial](TUTORIAL.md)** | Passo a passo pra rodar a versão sem instalador |
| **[Mudanças](CHANGELOG.md)** | O que entrou em cada versão |

## O que ele faz

- Rode de 1 a 4 contas; você escolhe quantos painéis abrir.
- Login automático, mesmo quando a sessão expira no meio do farm.
- **Modo Eco** que limita o desenho do jogo (~15 FPS) sem atrapalhar o farm no servidor.
- Esconde o chat e o menu de ícones do jogo pra sobrar tela.
- Avisa quando aparece shiny, uma conta cai, para de farmar ou fica sem suprimento (Windows e Discord).
- **Favoritos de hunt** por conta: salva hunts e vai direto sem procurar no mapa.
- Cards flutuantes no jogo: incubadora, atalhos de Cerulean (editáveis), agrupador de itens, ouro e diamantes.
- Calculadora de **IV** com abas (Leitor, Análise, Golpes, Comparar, Histórico, **Breed**).
- Liga e desliga cada painel, zoom, tela cheia e atalhos de teclado.
- Bandeja, iniciar junto com o Windows e idioma português, inglês ou espanhol.

## Segurança

- As senhas são criptografadas pelo `safeStorage` do Electron (DPAPI no Windows). Nunca saem do PC.
- Os painéis ficam presos ao domínio do jogo. Link externo abre no seu navegador; a senha só é digitada na tela de login oficial.
- Câmera, microfone, localização e notificações do jogo ficam bloqueados.
- O captcha é sempre você que resolve. O app preenche e aperta Entrar quando você marca a caixinha, mas nunca toca no “Confirme que é humano”.

## Por dentro

Cada painel é um `<webview>` do Electron com partição própria (`persist:conta1` … `conta4`), e é isso que mantém as contas isoladas e logadas entre aberturas. O que o jogo não oferece, o app injeta em cada painel: o Eco limita o `requestAnimationFrame`, o login preenche pelo setter nativo do input, e o menu e o chat somem via CSS com `MutationObserver`.

Arquivos principais:

| Arquivo | Função |
|---------|--------|
| `main.js` | Janela Electron, bandeja, backups, alertas |
| `preload.js` | Ponte segura entre interface e processo principal |
| `index.html` | Interface, cards flutuantes, favoritos, IV |
| `src/domain/iv-math.js` | Matemática de IV / atributos / qualidade |
| `src/domain/breed-math.js` | Calculadora de breeding (custos, pedras, phero) |
| `src/domain/shiny-tiers.js` | Tier shiny oficial (E–S) por espécie |
| `src/domain/pokemon-icons.js` | Ícones locais dos Pokémon |

Não há nada escondido: o código está todo na pasta.

## ✨ Modificações desta versão

### Favoritos de hunt

- Lista **por conta** (identidade da conta, não posição do painel).
- Menu na estrela do painel + configuração global **☆ Favoritos**.
- Busca com sugestões ao digitar (menos erro de nome).
- Ícones de Pokémon (incluindo variantes Outland que compartilham o mesmo sprite).
- Ao clicar no favorito: abre o mapa (compatível com a **dock em grupos** do jogo), troca a região (Kanto, Outland, Orre, Nightmare, **Johto**…) e clica no marcador da hunt; se falhar, tenta via WebSocket.

### Atalhos de Cerulean (card flutuante)

Menu **+ / −** arrastável no mapa (`/play`):

**Curar · Depot · Market · Mark · Pescar · Breed · Cidade** (padrão)

- Liga/desliga em **Opções → Tela → Atalhos de Cerulean** (só fica invisível; não duplica ao religar).
- Arraste limitado à área da tela.
- No **Mercado**, atalhos que não existem ficam em vermelho.
- **Cidade** e **Breed** usam a dock nova do jogo (grupos Mundo / Pokémon).
- Entra no **modo editor de tamanho** junto com os outros cards.

**✨ Novo na v1.1.0 — Editar atalhos de Cerulean**

Agora é possível personalizar quais atalhos aparecem no card e em qual ordem:

- **Opções → Tela → Editar atalhos Cerulean** (ao lado de Atalhos Cerulean).
- Lista **Disponíveis** (NPCs + itens da dock em grupos) e **No card** (ordem atual).
- `+` adiciona · `×` remove · `↑/↓` ordena.
- **Salvar** grava e atualiza o card em todos os painéis.
- **Restaurar padrão** volta para: Curar, Depot, Market, Mark, Pescar, Breed, Cidade.

Exemplos que dá para colocar no card: Mapa, Inventário, Missões, Pokédex, Pokémon, Bosses, Ginásios, Dungeons, PvP, Daily, Guild, Trade, Mail, Config, Analyzer, etc.

Por baixo: preferência salva em `localStorage` (`cityShortcuts`). Ações de NPC (Curar, Depot…) continuam clicando no jogo; ações da dock abrem o grupo certo e depois o item (compatível com a dock nova).

### Incubadora móvel

- **Opções → Tela → Incubadora móvel**: mostra/esconde o card dos ovos no jogo.
- Arrastável e redimensionável no editor de tamanho.

### Agrupador de itens

Caixa arrastável no mapa para acompanhar quantidades **sem abrir o inventário**.

- Ícone com `!` quando algum item monitorado tem qty > 0; cinza quando zerado.
- Clique no baú: abre/fecha a lista; clique no item: expande nome e quantidade.
- Expansão inteligente (não some fora da tela) e direção configurável (cima / baixo / esquerda / direita).

**Config. agrupador:**

| Opção | Efeito |
|-------|--------|
| **Individual** | Lista por conta ou uma lista compartilhada |
| **Mostrar todos** | Todos os itens ou só os com quantidade > 0 |
| **Direção** | Para onde a lista abre |
| **Raros** | Liga/desliga o pacote de pedras e itens de evolução raros |

### Ouro e diamantes

- Card flutuante por conta: **💲 ouro** e **💎 diamantes** lado a lado.
- **Opções → Tela → Ouro e diamantes**.
- Arrastável e redimensionável no editor de tamanho.
- Valores atualizados com o estado da conta.

### Tamanho dos cards

- **Opções → Tela → Editar tamanho dos cards**: arraste o canto azul (estilo janela redimensionável).
- Cada card (Incubadora, Agrupador, Cerulean, Ouro) guarda o próprio tamanho.
- Opção de resetar tamanhos.

### Alerta de Invasão Rocket

- **Opções → Avisos → Alerta Invasão Rocket** (desligado por padrão).
- Sirene nas **horas pares cheias** (00:00, 02:00, 04:00…).
- Notificação no Windows + áudio `sirene-rocket.mp3`.
- Prévia da sirene ao ligar a opção.

### Calculadora de IV — aba Breed

Além de Leitor, Análise, Golpes, Comparar e Histórico:

- **Breed**: estima breeds, derrotas, ouro, pedras, feromônios e custo em R$ (RMT / ouro / diamante).
- Preenche ao passar o mouse no Pokémon (IV, qualidade, tipos, shiny).
- **Dobrar pedras** e **VIP** com interruptor (padrão: ligados).
- Preços editáveis de stones, phero e câmbio.
- Matemática em `src/domain/breed-math.js`; tiers shiny em `src/domain/shiny-tiers.js`.
- Em qualidade < 1,95: fase grátis até 1,95 e só depois árvore com feromônio.

### Compatibilidade com a dock nova do jogo

O jogo passou a agrupar o menu superior (Pokémon, Mundo, Desafios…). Os atalhos **Cidade**, **Breed** e a abertura do **mapa nos favoritos** abrem o grupo certo e depois a ação — sem depender dos antigos `dock-home` / `dock-map` isolados.

### ✨ Novo na v1.2.0 — Controles, Diário e melhorias no Breed

#### Ligar/desligar conta pela bolinha

Na barra do painel, clique na bolinha colorida ao lado do nome da conta:

- **Clique:** desliga a conta (a bolinha fica apagada e o WebView fica em branco).
- **Clique novamente:** liga a conta (a cor volta e o jogo é recarregado).

#### Diário em Ferramentas

Acesse **Opções → Ferramentas → Diário** para abrir o Diary em todos os painéis ligados.

Compatível com:

- Dock antiga (`dock-diary`).
- Dock em grupos (`data-dock-action="diary"`).
- Fallback para **Daily**.

Contas desligadas (bolinha apagada) são ignoradas.

#### Breed — resultado redesenhado

O resultado da simulação agora é organizado em seções:

- **BREEDING:** espécie, VIP, tier e teto.
- **CONFIGURAÇÃO:** IV, qualidade, alvo e pedras dobradas.
- **RESULTADOS:** breeds, derrotas, IV médio e chance de 192.
- **CUSTOS:** ouro (breed + pedras), pedras, feromônios e RMT separado.
- **DISTRIBUIÇÃO DE IV:** ganho, chance e cenário (**MODA ★**).

#### Copiar texto / JSON na aba Breed

Na aba **Breed**, agora há duas opções de cópia:

- **Copiar texto:** gera um relatório no formato usado pelo seu script.
- **Copiar JSON:** gera um objeto com breeds, custos, RMT e distribuição.

Nas outras abas, a cópia continua funcionando como antes, com os dados do Pokémon.

#### Agrupador — catálogo fora do HTML

O catálogo de itens foi separado do `index.html` e movido para um arquivo próprio. Assim, é possível atualizar a lista sem precisar alterar o HTML ou a lógica do agrupador.

| Arquivo | Função |
|---------|--------|
| `src/domain/agrupador-items.js` | Catálogo com 874 itens (aproximadamente 100 KiB) |

Quando o jogo adicionar itens, atualize apenas o `agrupador-items.js` ou regenere o arquivo a partir de um novo `itens.json`.

#### Correções da v1.2.0

- **Limpar jogo × Hunt Analyzer:** o CSS de Limpar jogo escondia o Hunt Analyzer (`opacity: 0`, visível apenas ao passar o mouse). Agora o Analyzer permanece visível mesmo com Limpar jogo ligado. A dock, o HUD da conta e o auto-helper continuam escondidos até o hover.
- **Botão Hunt (dock nova):** agora tenta localizar `data-dock-action="analyzer"`, abre o grupo **Mundo** quando necessário e usa como fallback os textos **Hunt Analyzer / Analyzer / Analisador**. Também continua fechando o Analyzer se a janela já estiver aberta.
- **Compatibilidade geral com a dock nova:** favoritos, mapa, Cidade, Breed, Hunt Analyzer e Diário abrem o grupo correto e depois a ação, sem depender dos antigos `dock-home` / `dock-map` isolados.


**Importante:** sem o `src/domain/agrupador-items.js` na pasta correta, o agrupador deixa de funcionar.


### Correções desta linha

- Favoritos não misturam mais listas entre contas.
- Agrupador: clique no item não fecha a bandeja inteira; itens zerados em cinza (não transparentes).
- Tamanho dos cards não “volta sozinho” após alguns segundos.
- Atalhos Cerulean não duplicam ao desligar/ligar.
- Aba Breed com rótulo correto e barra de abas com rolagem horizontal.

## Licença

MIT. Projeto independente, sem ligação com o Poke Idle World.
