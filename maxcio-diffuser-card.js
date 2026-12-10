class MaxcioDiffuserCard extends HTMLElement {
  setConfig(config) {
    if (!config.entity) {
      throw new Error("Define a entidade principal 'entity' (ex: fan.difuser_aroma_diffuser)");
    }
    this._config = {
      name: "Difusor",
      invert_problem: false,
      ...config,
    };
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this._buildDOM();
    }
  }

  getCardSize() {
    return 5;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
      rows: 5,
    };
  }

  _buildDOM() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          --accent-teal: #1de9b6;
          --led-color: rgba(255, 255, 255, 0.25);
          --led-glow: transparent;
          display: block;
        }
        ha-card {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          user-select: none;
          -webkit-user-select: none;
        }
        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px 0 20px;
        }
        .title {
          font-size: 20px;
          font-weight: 400;
          color: var(--primary-text-color, #ffffff);
          letter-spacing: 0.2px;
        }
        .alert-pill {
          display: none;
          align-items: center;
          gap: 5px;
          font-size: 11px;
          font-weight: 600;
          color: #ff6b6b;
          background: rgba(255, 82, 82, 0.16);
          border: 1px solid rgba(255, 82, 82, 0.4);
          padding: 3px 9px;
          border-radius: 12px;
        }
        .alert-pill.visible {
          display: inline-flex;
        }

        /* Zona central do Difusor */
        .visual-wrap {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 2px 0 8px 0;
        }
        .diffuser-svg {
          width: 190px;
          height: 185px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
          transition: transform 0.15s ease;
        }
        .diffuser-svg:active {
          transform: scale(0.97);
        }

        /* Animação do Vapor (Fumo) */
        .mist-group {
          opacity: 0;
          transition: opacity 0.6s ease;
          pointer-events: none;
        }
        ha-card.speed-1 .mist-group {
          opacity: 0.65;
        }
        ha-card.speed-2 .mist-group {
          opacity: 1;
        }
        .wisp {
          fill: none;
          stroke: rgba(255, 255, 255, 0.75);
          stroke-linecap: round;
          opacity: 0;
        }
        ha-card.speed-1 .wisp-1 {
          animation: riseLeft 3.4s ease-in-out infinite;
        }
        ha-card.speed-1 .wisp-2 {
          animation: riseCenter 3.8s ease-in-out 1.1s infinite;
        }
        ha-card.speed-1 .wisp-3 {
          animation: riseRight 3.6s ease-in-out 2.2s infinite;
        }
        ha-card.speed-2 .wisp-1 {
          animation: riseLeft 2.0s ease-in-out infinite;
        }
        ha-card.speed-2 .wisp-2 {
          animation: riseCenter 2.2s ease-in-out 0.55s infinite;
        }
        ha-card.speed-2 .wisp-3 {
          animation: riseRight 2.1s ease-in-out 1.1s infinite;
        }
        ha-card.speed-2 .wisp-4 {
          animation: riseCenter 2.3s ease-in-out 1.65s infinite;
        }

        @keyframes riseLeft {
          0%   { transform: translate(0px, 14px) scale(0.75); opacity: 0; }
          25%  { opacity: 0.75; }
          75%  { opacity: 0.35; }
          100% { transform: translate(-10px, -38px) scale(1.35); opacity: 0; }
        }
        @keyframes riseCenter {
          0%   { transform: translate(0px, 14px) scale(0.8); opacity: 0; }
          30%  { opacity: 0.85; }
          75%  { opacity: 0.4; }
          100% { transform: translate(3px, -44px) scale(1.45); opacity: 0; }
        }
        @keyframes riseRight {
          0%   { transform: translate(0px, 14px) scale(0.75); opacity: 0; }
          25%  { opacity: 0.75; }
          75%  { opacity: 0.35; }
          100% { transform: translate(11px, -36px) scale(1.3); opacity: 0; }
        }

        /* Anel LED e Botão Duplo Frontal */
        .led-element {
          stroke: var(--led-color);
          transition: stroke 0.4s ease, filter 0.4s ease;
          filter: drop-shadow(0 0 5px var(--led-glow)) drop-shadow(0 0 10px var(--led-glow));
        }
        ha-card.led-cycle .led-element {
          animation: rgbCycle 7s linear infinite;
        }
        @keyframes rgbCycle {
          0%   { stroke: #00f5d4; filter: drop-shadow(0 0 6px #00f5d4) drop-shadow(0 0 12px #00f5d4); }
          20%  { stroke: #00bbf9; filter: drop-shadow(0 0 6px #00bbf9) drop-shadow(0 0 12px #00bbf9); }
          40%  { stroke: #9b5de5; filter: drop-shadow(0 0 6px #9b5de5) drop-shadow(0 0 12px #9b5de5); }
          60%  { stroke: #f15bb5; filter: drop-shadow(0 0 6px #f15bb5) drop-shadow(0 0 12px #f15bb5); }
          80%  { stroke: #fee440; filter: drop-shadow(0 0 6px #fee440) drop-shadow(0 0 12px #fee440); }
          100% { stroke: #00f5d4; filter: drop-shadow(0 0 6px #00f5d4) drop-shadow(0 0 12px #00f5d4); }
        }

        /* Botão Power Central no Corpo */
        .power-hub {
          transition: opacity 0.3s ease, stroke 0.3s ease;
          opacity: 0.65;
        }
        ha-card.is-on .power-hub {
          opacity: 1;
        }
        ha-card.is-on .power-icon {
          stroke: var(--accent-teal);
        }

        /* Faixa de Informação (3 Colunas) */
        .info-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          padding: 4px 0 10px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.28);
        }
        .info-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          padding: 2px 6px;
        }
        .info-col:not(:last-child)::after {
          content: "";
          position: absolute;
          right: 0;
          top: 10%;
          height: 80%;
          width: 1px;
          background: #00bfa5;
          opacity: 0.85;
        }
        .info-col.clickable {
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .info-col.clickable:active {
          opacity: 0.7;
        }
        .info-label {
          font-size: 11px;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.85);
          margin-bottom: 3px;
        }
        .info-val {
          font-size: 13.5px;
          font-weight: 700;
          color: #ffffff;
        }
        .info-val.problem {
          color: #ff6b6b;
        }

        /* Barra Inferior de 3 Botões */
        .controls-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          background: rgba(0, 0, 0, 0.14);
          padding: 10px 0 12px 0;
        }
        .ctrl-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          cursor: pointer;
          color: rgba(255, 255, 255, 0.9);
          -webkit-tap-highlight-color: transparent;
          transition: color 0.2s ease, transform 0.1s ease;
        }
        .ctrl-btn:active {
          transform: scale(0.92);
        }
        .ctrl-btn ha-icon {
          --mdc-icon-size: 22px;
        }
        .ctrl-label {
          font-size: 12px;
          font-weight: 600;
        }
        .ctrl-btn.active {
          color: var(--accent-teal);
        }
      </style>

      <ha-card id="card">
        <div class="header">
          <div class="title" id="title">Difusor</div>
          <div class="alert-pill" id="alertPill">⚠ Sem Água</div>
        </div>

        <div class="visual-wrap">
          <svg class="diffuser-svg" id="diffuserBody" viewBox="0 0 220 205" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="mistBlur" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3.2" />
              </filter>
              <linearGradient id="bodyFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="rgba(255,255,255,0.22)" />
                <stop offset="50%" stop-color="rgba(255,255,255,0.10)" />
                <stop offset="100%" stop-color="rgba(255,255,255,0.18)" />
              </linearGradient>
            </defs>

            <!-- Vapor / Fumo Animado -->
            <g class="mist-group" filter="url(#mistBlur)">
              <path class="wisp wisp-1" stroke-width="5" d="M 106 58 Q 96 42 104 26 T 98 8" />
              <path class="wisp wisp-2" stroke-width="6.5" d="M 110 58 Q 118 40 108 22 T 113 4" />
              <path class="wisp wisp-3" stroke-width="5" d="M 114 58 Q 124 43 116 27 T 122 10" />
              <path class="wisp wisp-4" stroke-width="4.5" d="M 108 58 Q 102 38 112 20 T 106 5" />
            </g>

            <!-- Pés da base Maxcio -->
            <rect x="73" y="187" width="12" height="4.5" rx="2" fill="rgba(255,255,255,0.75)" />
            <rect x="135" y="187" width="12" height="4.5" rx="2" fill="rgba(255,255,255,0.75)" />

            <!-- Abertura traseira da tulipa -->
            <path d="M 88 63 Q 110 56 132 63" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2" />

            <!-- Corpo principal em tulipa do Maxcio -->
            <path
              d="M 88 63
                 C 94 84, 93 102, 74 123
                 C 53 145, 48 154, 52 167
                 C 56 181, 68 187, 110 187
                 C 152 187, 164 181, 168 167
                 C 172 154, 167 145, 146 123
                 C 127 102, 126 84, 132 63
                 Q 118 71, 110 77
                 Q 102 71, 88 63 Z"
              fill="url(#bodyFill)"
              stroke="#ffffff"
              stroke-width="3"
              stroke-linejoin="round"
            />

            <!-- Linhas de contorno subtis (estilo vetorial) -->
            <path d="M 95 76 C 97 98, 86 118, 68 142" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.4" stroke-linecap="round" />
            <path d="M 125 76 C 123 98, 134 118, 152 142" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.4" stroke-linecap="round" />

            <!-- Dobra característica em pétala do Maxcio -->
            <path
              d="M 103 72 C 115 90, 121 116, 116 144"
              fill="none"
              stroke="rgba(255,255,255,0.65)"
              stroke-width="2"
              stroke-linecap="round"
            />

            <!-- Botão Power Central (estilo Ventoinha) -->
            <g class="power-hub">
              <circle cx="110" cy="123" r="14" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.75)" stroke-width="1.8" />
              <path class="power-icon" d="M 110 115 L 110 123 M 105.2 117.8 A 6.5 6.5 0 1 0 114.8 117.8" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
            </g>

            <!-- Anel LED Horizontal -->
            <path
              class="led-element"
              d="M 50.5 156 Q 110 163 169.5 156"
              fill="none"
              stroke-width="3"
              stroke-linecap="round"
            />

            <!-- Botão Duplo Frontal Luminoso -->
            <rect
              class="led-element"
              x="93"
              y="167"
              width="34"
              height="8"
              rx="4"
              fill="rgba(0,0,0,0.2)"
              stroke-width="1.8"
            />
            <line class="led-element" x1="110" y1="167.5" x2="110" y2="174.5" stroke-width="1.6" />
          </svg>
        </div>

        <!-- Faixa Intermédia de Estado -->
        <div class="info-row">
          <div class="info-col" id="colWater">
            <span class="info-label">Água</span>
            <span class="info-val" id="valWater">OK</span>
          </div>
          <div class="info-col" id="colMood">
            <span class="info-label">Modo Luz</span>
            <span class="info-val" id="valMood">Desligada</span>
          </div>
          <div class="info-col clickable" id="colTimer" title="Toca para alterar o temporizador">
            <span class="info-label">Temporizador</span>
            <span class="info-val" id="valTimer">Desligado</span>
          </div>
        </div>

        <!-- Barra Inferior com 3 Botões -->
        <div class="controls-row">
          <div class="ctrl-btn" id="btnSpeed">
            <ha-icon id="iconSpeed" icon="mdi:numeric-0-box-outline"></ha-icon>
            <span class="ctrl-label" id="lblSpeed">Névoa</span>
          </div>
          <div class="ctrl-btn" id="btnLight">
            <ha-icon id="iconLight" icon="mdi:lightbulb-outline"></ha-icon>
            <span class="ctrl-label">Luz</span>
          </div>
          <div class="ctrl-btn" id="btnMood">
            <ha-icon id="iconMood" icon="mdi:palette-outline"></ha-icon>
            <span class="ctrl-label">Efeito</span>
          </div>
        </div>
      </ha-card>
    `;

    this._els = {
      card: this.shadowRoot.getElementById("card"),
      title: this.shadowRoot.getElementById("title"),
      alertPill: this.shadowRoot.getElementById("alertPill"),
      diffuserBody: this.shadowRoot.getElementById("diffuserBody"),
      valWater: this.shadowRoot.getElementById("valWater"),
      valMood: this.shadowRoot.getElementById("valMood"),
      colTimer: this.shadowRoot.getElementById("colTimer"),
      valTimer: this.shadowRoot.getElementById("valTimer"),
      btnSpeed: this.shadowRoot.getElementById("btnSpeed"),
      iconSpeed: this.shadowRoot.getElementById("iconSpeed"),
      lblSpeed: this.shadowRoot.getElementById("lblSpeed"),
      btnLight: this.shadowRoot.getElementById("btnLight"),
      iconLight: this.shadowRoot.getElementById("iconLight"),
      btnMood: this.shadowRoot.getElementById("btnMood"),
    };

    this._bindEvents();
  }

  _bindEvents() {
    // Toque no desenho do difusor -> Liga / Desliga
    this._els.diffuserBody.addEventListener("click", () => {
      this._haptic("light");
      this._toggleFan();
    });

    // Botão 1: Velocidade da Névoa (Desligado -> Baixa -> Alta -> Desligado)
    this._els.btnSpeed.addEventListener("click", () => {
      this._haptic("light");
      this._cycleSpeed();
    });

    // Botão 2: Luz (Toque simples = Liga/Desliga | Toque longo = Abre paleta RGB)
    let holdTimer = null;
    let didHold = false;

    const clearHold = () => {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
    };

    this._els.btnLight.addEventListener("contextmenu", (e) => e.preventDefault());
    this._els.btnLight.addEventListener("pointerdown", () => {
      didHold = false;
      clearHold();
      holdTimer = setTimeout(() => {
        didHold = true;
        this._haptic("medium");
        if (this._config.light_entity) {
          this._openMoreInfo(this._config.light_entity);
        }
      }, 500);
    });
    this._els.btnLight.addEventListener("pointerup", () => {
      clearHold();
      if (!didHold) {
        this._haptic("light");
        this._toggleLight();
      }
    });
    this._els.btnLight.addEventListener("pointercancel", clearHold);
    this._els.btnLight.addEventListener("pointerleave", clearHold);

    // Botão 3: Efeito / Modo da Luz (Ciclo -> Fixa -> Noturna)
    this._els.btnMood.addEventListener("click", () => {
      this._haptic("light");
      this._cycleMood();
    });

    // Coluna Temporizador: Alterna opções do select.difuser_timer
    this._els.colTimer.addEventListener("click", () => {
      this._haptic("light");
      this._cycleTimer();
    });
  }

  _haptic(type) {
    const ev = new Event("haptic", { bubbles: true, composed: true });
    ev.detail = type;
    this.dispatchEvent(ev);
  }

  _openMoreInfo(entityId) {
    const ev = new Event("hass-more-info", { bubbles: true, composed: true });
    ev.detail = { entityId };
    this.dispatchEvent(ev);
  }

  _toggleFan() {
    if (!this._hass) return;
    this._hass.callService("fan", "toggle", { entity_id: this._config.entity });
  }

  _cycleSpeed() {
    if (!this._hass) return;
    const fan = this._hass.states[this._config.entity];
    if (!fan) return;

    const isOn = fan.state === "on";
    const pct = fan.attributes.percentage;
    const presets = fan.attributes.preset_modes;

    if (pct !== undefined || fan.attributes.percentage_step !== undefined) {
      const currentPct = isOn ? (pct || 50) : 0;
      if (currentPct === 0) {
        this._hass.callService("fan", "set_percentage", {
          entity_id: this._config.entity,
          percentage: 50,
        });
      } else if (currentPct <= 55) {
        this._hass.callService("fan", "set_percentage", {
          entity_id: this._config.entity,
          percentage: 100,
        });
      } else {
        this._hass.callService("fan", "turn_off", {
          entity_id: this._config.entity,
        });
      }
    } else if (Array.isArray(presets) && presets.length > 0) {
      if (!isOn) {
        this._hass.callService("fan", "set_preset_mode", {
          entity_id: this._config.entity,
          preset_mode: presets[0],
        });
      } else {
        const idx = presets.indexOf(fan.attributes.preset_mode);
        if (idx >= 0 && idx < presets.length - 1) {
          this._hass.callService("fan", "set_preset_mode", {
            entity_id: this._config.entity,
            preset_mode: presets[idx + 1],
          });
        } else {
          this._hass.callService("fan", "turn_off", {
            entity_id: this._config.entity,
          });
        }
      }
    } else {
      this._toggleFan();
    }
  }

  _toggleLight() {
    if (!this._hass || !this._config.light_entity) return;
    this._hass.callService("light", "toggle", {
      entity_id: this._config.light_entity,
    });
  }

  _cycleMood() {
    if (!this._hass || !this._config.mood_entity) return;
    const moodObj = this._hass.states[this._config.mood_entity];
    if (!moodObj) return;

    // Se a luz estiver apagada, liga-a ao escolher um efeito
    if (this._config.light_entity) {
      const lightObj = this._hass.states[this._config.light_entity];
      if (lightObj && lightObj.state !== "on") {
        this._hass.callService("light", "turn_on", {
          entity_id: this._config.light_entity,
        });
      }
    }

    const options = moodObj.attributes.options || [];
    if (options.length === 0) return;
    const nextIdx = (options.indexOf(moodObj.state) + 1) % options.length;
    this._hass.callService("select", "select_option", {
      entity_id: this._config.mood_entity,
      option: options[nextIdx],
    });
  }

  _cycleTimer() {
    if (!this._hass || !this._config.timer_select_entity) return;
    const timerObj = this._hass.states[this._config.timer_select_entity];
    if (!timerObj) return;

    const options = timerObj.attributes.options || [];
    if (options.length === 0) return;
    const nextIdx = (options.indexOf(timerObj.state) + 1) % options.length;
    this._hass.callService("select", "select_option", {
      entity_id: this._config.timer_select_entity,
      option: options[nextIdx],
    });
  }

  _translateMood(raw) {
    const map = {
      cycle: "Ciclo",
      fixed: "Fixa",
      nightlight: "Noturna",
    };
    return map[(raw || "").toLowerCase()] || raw || "—";
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config || !this._els) return;

    const fan = hass.states[this._config.entity];
    const light = this._config.light_entity ? hass.states[this._config.light_entity] : null;
    const mood = this._config.mood_entity ? hass.states[this._config.mood_entity] : null;
    const timerSel = this._config.timer_select_entity ? hass.states[this._config.timer_select_entity] : null;
    const timeRem = this._config.time_remaining_entity ? hass.states[this._config.time_remaining_entity] : null;
    const problem = this._config.problem_entity ? hass.states[this._config.problem_entity] : null;

    const sig = JSON.stringify([
      fan?.state,
      fan?.attributes?.percentage,
      fan?.attributes?.preset_mode,
      light?.state,
      light?.attributes?.rgb_color,
      mood?.state,
      timerSel?.state,
      timeRem?.state,
      problem?.state,
    ]);
    if (sig === this._lastSig) return;
    this._lastSig = sig;

    this._els.title.textContent = this._config.name || "Difusor";

    // 1. Estado da Névoa / Velocidade
    const isOn = fan && fan.state === "on";
    let speedLevel = 0;
    if (isOn) {
      const pct = fan.attributes.percentage;
      const preset = (fan.attributes.preset_mode || "").toLowerCase();
      if (pct !== undefined) {
        speedLevel = pct > 55 ? 2 : 1;
      } else if (preset.includes("high") || preset.includes("alta") || preset.includes("strong")) {
        speedLevel = 2;
      } else {
        speedLevel = 1;
      }
    }

    this._els.card.classList.toggle("is-on", isOn);
    this._els.card.classList.toggle("speed-1", speedLevel === 1);
    this._els.card.classList.toggle("speed-2", speedLevel === 2);

    this._els.btnSpeed.classList.toggle("active", speedLevel > 0);
    this._els.iconSpeed.setAttribute(
      "icon",
      speedLevel === 2
        ? "mdi:numeric-2-box-outline"
        : speedLevel === 1
        ? "mdi:numeric-1-box-outline"
        : "mdi:numeric-0-box-outline"
    );
    this._els.lblSpeed.textContent =
      speedLevel === 2 ? "Alta" : speedLevel === 1 ? "Baixa" : "Névoa";

    // 2. Estado da Luz e Anel LED
    const lightOn = light && light.state === "on";
    const moodRaw = (mood?.state || "").toLowerCase();

    this._els.btnLight.classList.toggle("active", lightOn);
    this._els.iconLight.setAttribute("icon", lightOn ? "mdi:lightbulb-on" : "mdi:lightbulb-outline");
    this._els.btnMood.classList.toggle("active", lightOn);

    this._els.card.classList.toggle("led-cycle", lightOn && moodRaw === "cycle");

    if (!lightOn) {
      this.style.setProperty("--led-color", "rgba(255, 255, 255, 0.25)");
      this.style.setProperty("--led-glow", "transparent");
      this._els.valMood.textContent = "Desligada";
    } else {
      this._els.valMood.textContent = this._translateMood(mood?.state);
      if (moodRaw === "nightlight") {
        this.style.setProperty("--led-color", "#ffb74d");
        this.style.setProperty("--led-glow", "#ffb74d");
      } else if (moodRaw !== "cycle") {
        const rgb = light.attributes.rgb_color;
        const colorStr = Array.isArray(rgb) ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})` : "#00e5ff";
        this.style.setProperty("--led-color", colorStr);
        this.style.setProperty("--led-glow", colorStr);
      }
    }

    // 3. Sensor de Água / Problema
    let hasProblem = false;
    if (problem && problem.state !== "unavailable" && problem.state !== "unknown") {
      hasProblem = this._config.invert_problem ? problem.state === "off" : problem.state === "on";
    }
    this._els.valWater.textContent = hasProblem ? "Sem Água" : "OK";
    this._els.valWater.classList.toggle("problem", hasProblem);
    this._els.alertPill.classList.toggle("visible", hasProblem);

    // 4. Temporizador
    const remVal = parseFloat(timeRem?.state);
    const selState = (timerSel?.state || "").toLowerCase();
    if (!isNaN(remVal) && remVal > 0) {
      const unit = timeRem?.attributes?.unit_of_measurement || "min";
      this._els.valTimer.textContent = `${Math.round(remVal)} ${unit}`;
    } else if (selState && !["cancel", "off", "unavailable", "unknown", "0"].includes(selState)) {
      this._els.valTimer.textContent = timerSel.state;
    } else {
      this._els.valTimer.textContent = "Desligado";
    }
  }
}

customElements.define("maxcio-diffuser-card", MaxcioDiffuserCard);
window.customCards = window.customCards || [];
window.customCards.push({
  type: "maxcio-diffuser-card",
  name: "Maxcio Diffuser Card",
  description: "Card minimalista com vapor e LED dinâmico para difusor de aromas",
});