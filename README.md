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
No Windows, dê dois cliques no arquivo **Abrir PokeGrid** (`.bat`) dentro da pasta. Na primeira vez ele instala o necessário numa janela preta e abre o app; nas próximas a janela só pisca e o app abre na hora. Quer um atalho? Botão direito nele, **Enviar para: Área de trabalho (criar atalho)**.

Também dá pra usar o **iniciar.bat**, mas ele mantém uma janela preta aberta e, se ela for fechada, o app fecha junto.

No macOS ou Linux, abra o terminal na pasta e rode:

```bash
bash iniciar.sh
```

Pronto. Entre ou crie uma conta em cada painel e, em "Treinadores", salve o login. Da próxima vez ele entra sozinho.

## Documentação

| | |
|---|---|
| **[Manual](MANUAL.md)** | O que cada botão e cada seção faz, em linguagem simples |
| **[FAQ](FAQ.md)** | Dúvidas frequentes: atualizar sem perder nada, pokébola sumida, scripts, planilhas |
| **[Tutorial](TUTORIAL.md)** | Passo a passo pra rodar a versão sem instalador |
| **[Mudanças](CHANGELOG.md)** | O que entrou em cada versão |

## O que ele faz

- Rode de 1 a 4 contas, você escolhe quantos painéis abrir.
- Login automático, mesmo quando a sessão expira no meio do farm.
- Modo Eco que segura o uso de CPU sem atrapalhar o progresso.
- Esconde o chat e o menu de ícones do jogo pra sobrar tela.
- Avisa quando aparece shiny, uma conta cai, para de farmar ou fica sem suprimento, no Windows e no Discord.
- Liga e desliga cada painel, zoom, tela cheia e atalhos de teclado.
- Bandeja, iniciar junto com o Windows e idioma português, inglês ou espanhol.

## Segurança

- As senhas são criptografadas pelo `safeStorage` do Electron, que usa a API do sistema (DPAPI no Windows). Nunca saem do PC.
- Os painéis ficam presos ao domínio do jogo. Link externo abre no seu navegador, e a senha só é digitada na tela de login oficial.
- Câmera, microfone, localização e notificações do jogo ficam bloqueados.
- O captcha é sempre você que resolve. O app preenche e aperta Entrar quando você marca a caixinha, mas nunca toca no "Confirme que é humano". Burlar detecção de bot não é a proposta.

## Por dentro

Cada painel é um `<webview>` do Electron com partição própria (`persist:conta1` até `conta4`), e é isso que mantém as contas isoladas e logadas entre aberturas. O que o jogo não oferece, o app injeta em cada painel: o Eco troca o `requestAnimationFrame` por uma versão mais lenta, o login preenche pelo setter nativo do input, e o menu e o chat somem via CSS com um `MutationObserver`. Está tudo em `main.js`, `preload.js` e `index.html`, sem nada escondido.

## ✨ Modificações desta versão

### Novas funcionalidades

- **Atalhos Cerulean**
  - Não duplica mais o atalho ao desligar e ligar.
  - O menu só fica invisível (não é destruído).

- **Incubadora móvel**
  - Nova opção em **Opções → Tela → Incubadora móvel**.
  - Mostra/esconde o card dos ovos no jogo.

- **Atalho Breed**
  - Novo atalho que abre o Breeding.
  - Lista atual de atalhos: Curar · Depot · Market · Mark · Pescar · Breed · Cidade

- **Agrupador de itens**
  - Caixa 32×32 arrastável no mapa.
  - Clique para abrir/fechar a lista de itens.
  - Mostra `!` vermelho quando algum item monitorado tem quantidade > 0.
  - Item minimizado mostra ícone + quantidade.
  - Clique no item para expandir nome + quantidade.
  - Só monitora o inventário (não mexe nele).

  **Como usar:**
  - Opções → Tela → Agrupador de itens → ligado
  - Config. agrupador → adicione os itens desejados
  - Entre no jogo (`/play`) → a caixa aparece no mapa

- **Opções do Agrupador**
  - **Individual**: cada conta tem sua própria lista de itens (ou lista compartilhada).
  - **Mostrar todos**: mostra todos os itens ou só os que têm quantidade > 0.
  - **Direção da lista**: Baixo / Cima / Esquerda / Direita (por conta).
  - **Add raros**: adiciona de uma vez pedras e itens de evolução raros.
  - Nome do item abre para o lado correto (evita sair da tela).

- **Tamanho dos cards**
  - Nova opção **Tamanho cards** (P / M / G / GG).
  - Também tem modo editor visual: arraste o canto do card para redimensionar.
  - Cada card (Incubadora, Agrupador e Cerulean) guarda seu próprio tamanho.
  - Opção de resetar o tamanho dos cards.

- **Alerta de Invasão Rocket**
  - Nova opção em **Opções → Avisos → Alerta Invasão Rocket**.
  - Toca sirene nas horas pares (00:00, 02:00, 04:00...).
  - Também envia notificação no Windows.
  - Desligado por padrão.

### Correções

- Clique nos itens do agrupador não fecha mais a lista inteira.
- Tamanho dos cards não volta mais automaticamente para o padrão.
- Várias melhorias de usabilidade e estabilidade dos cards flutuantes.

## Licença

MIT. Projeto independente, sem ligação com o Poke Idle World.
