# 🌿 Maxcio Diffuser Card

Um card personalizado e minimalista para o **Home Assistant** (Lovelace), desenhado especificamente para difusores de aromas ultrassónicos (como o **Maxcio** via Tuya / Local Tuya).

Inspirado no design limpo dos cards estilo *Xiaomi Fan*, combina uma ilustração vetorial em SVG com **animação dinâmica de vapor**, **anel LED reativo à cor RGB real** e controlos táteis rápidos.

---

## ✨ Funcionalidades

* **Ilustração Vetorial Reativa:** Desenho minimalista com botão *Power* central (toque direto para ligar/desligar).
* **Animação de Vapor (Névoa):** Fluxo de vapor animado que ajusta a densidade e velocidade conforme a intensidade (*Baixa* ou *Alta*).
* **Anel LED & Botões Luminosos Dinâmicos:**
  * Reflete a cor `rgb_color` exata no modo **Fixa**.
  * Animação suave de transição de cores no modo **Ciclo**.
  * Tom âmbar quente no modo **Noturna**.
* **Controlos Rápidos & Atalhos:**
  * **Névoa:** Alterna entre *Desligado* (`0`), *Baixa* (`1`) e *Alta* (`2`).
  * **Luz:** Toque simples para ligar/desligar; **toque longo (0.5s)** para abrir a roda de cores RGB nativa do Home Assistant.
  * **Efeito:** Alterna entre os modos de iluminação disponíveis (`Cycle`, `Fixed`, `Nightlight`).
  * **Temporizador Interativo:** Toca na coluna do temporizador para alternar os tempos programados sem ocupar espaço extra.
* **Alerta de Falta de Água:** Indicador visual imediato quando o sensor de problema/água é ativado.

---

## 📦 Instalação

### Via HACS (Recomendado)
1. Abre o **HACS** no teu Home Assistant.
2. Clica nos **3 pontos** no canto superior direito e seleciona **Repositórios personalizados**.
3. Adiciona o URL deste repositório e seleciona a categoria **Dashboard**.
4. Procura por **Maxcio Diffuser Card** e clica em **Transferir**.
5. Recarrega a página do teu dashboard (`Ctrl + F5` ou *Reload* no Fully Kiosk Browser).

### Instalação Manual
1. Faz o download do ficheiro `maxcio-diffuser-card.js`.
2. Copia-o para a pasta `/config/www/` do teu Home Assistant.
3. Vai a **Definições** ➔ **Painéis** ➔ **3 pontos** ➔ **Recursos** e adiciona `/local/maxcio-diffuser-card.js` como **Módulo JavaScript**.

---

## ⚙️ Configuração

Adiciona um card manual no teu dashboard com a seguinte configuração YAML:

```yaml
type: custom:maxcio-diffuser-card
name: Difusor
entity: fan.difuser_aroma_diffuser
light_entity: light.difuser_2
mood_entity: select.difuser_mood_lighting
timer_select_entity: select.difuser_timer
time_remaining_entity: sensor.difuser_time_remaining
problem_entity: binary_sensor.difuser_problem
```

### Opções Disponíveis

| Opção | Tipo | Obrigatório | Descrição |
| :--- | :--- | :---: | :--- |
| `entity` | `string` | **Sim** | Entidade `fan` principal do difusor. |
| `name` | `string` | Não | Título exibido no topo esquerdo do card (por defeito: `Difusor`). |
| `light_entity` | `string` | Não | Entidade `light` responsável pelo LED RGB do difusor. |
| `mood_entity` | `string` | Não | Entidade `select` dos modos de iluminação (`Cycle`, `Fixed`, `Nightlight`). |
| `timer_select_entity` | `string` | Não | Entidade `select` para escolher a duração do temporizador. |
| `time_remaining_entity` | `string` | Não | Entidade `sensor` que mostra os minutos restantes. |
| `problem_entity` | `string` | Não | Entidade `binary_sensor` que indica falta de água. |
| `invert_problem` | `boolean` | Não | Define como `true` caso o sensor de água funcione com lógica invertida (`off` = sem água). |

---

## 📸 Pré-visualização

![Maxcio Diffuser Card](screenshot.png)
