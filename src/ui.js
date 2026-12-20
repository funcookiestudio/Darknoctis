// src/ui.js - Sistema de Renderização UI do jogo Darknoctis
// Módulo com JSDoc completo para documentação de desenvolvedor
// Todas as funções V.xxx originais foram migradas aqui como métodos de renderização
// Separa lógica de negócio (state/) da apresentação (UI)

// Import modules
import { CONFIG, GAME_LOCATIONS, ACTION_TYPES } from './config.js';
import { 
    GameState, 
    InventoryItem, 
    type GameEvent
} from './types.js';
import { 
    getState as getGameState, 
    getAttribute, 
    getMaxHP, 
    getMaxMana,
    getAllAttributes,
    have,
    gain,
    lose,
    countItems,
    cap,
    weight,
    canEquip,
    listInventory,
    type { GameState as GS }
} from './state.js';

// DOM Cache para performance - armazena referências a elementos frequentemente acessados
const domCache = {
    elements: {} as Record<string, HTMLElement>,
    lastRender: 0,
    renderDebounceMs: 30,
};

/**
 * @function initDOM
 * @description Inicializar cache de elementos DOM
 * @version 1.0.0
 * @param {string[]} elementIds - IDs dos elementos para cachear
 * @returns {void}
 *
 * @description Inicializar cache de elementos DOM.
 - Cacheia referências a elementos DOM pelo seu ID para acesso rápido
 - Evita chamadas repetidas a document.getElementById()
 - Melhora performance em renders frequentes
 *
 * @param {string[]} elementIds - IDs dos elementos para cachear
 *
 * @example
 * // Inicializar cache para elementos principais
 * UIModule.initDOM(['hudo', 'modal', 'bar']);
 */
export function initDOM(elementIds: string[]): void {
    for (const id of elementIds) {
        const el: HTMLElement | null = document.getElementById(id);
        if (el) {
            domCache.elements[id] = el;
        }
    }
}

/**
 * @function $
 * @description Atalho para getElementById usando cache
 * @version 1.0.0
 * @param {string} id - ID do elemento
 * @returns {HTMLElement | null} Elemento HTML ou null
 *
 * @description Atalho para getElementById usando cache.
 - Primeiro verifica o cache domCache.elements
 - Se não achar no cache, usa document.getElementById()
 - Armazena no cache para próximas chamadas
 *
 * @param {string} id - ID do elemento
 * @returns {HTMLElement | null} Elemento HTML ou null
 *
 * @example
 * // Obter elemento HUD
 * const hud: HTMLElement | null = $('#hudo');
 */
export function $(id: string): HTMLElement | null {
    return domCache.elements[id] || document.getElementById(id);
}
    addToChest,
    removeFromChest,
    transferFromChestToInventory,
    listInventory as li,
    findStack
} from './inventory.js';
import { ENEMY_TYPES, ENEMY_STATS, startCombat, playerAction, combatPlayerAction, type CombatState, type EnemyData } from './combat.js';

// Cache de elementos DOM para performance
const domCache = {
    elements: {} as Record<string, HTMLElement>,
    lastRender: 0,
    renderDebounceMs: 30,
};

/**
 * @function initDOM
 * @description Inicializar cache de elementos DOM
 * @version 1.0.0
 * @param {string[]} elementIds - IDs dos elementos para cachear
 * @returns {void}
 *
 * @description Inicializar cache de elementos DOM.
 - Cacheia referências a elementos DOM pelo seu ID para acesso rápido
 - Evita chamadas repetidas a document.getElementById()
 - Melhora performance em renders frequentes
 *
 * @param {string[]} elementIds - IDs dos elementos para cachear
 *
 * @example
 * // Inicializar cache para elementos principais
 * UIModule.initDOM(['hudo', 'modal', 'bar']);
 */
export function initDOM(elementIds: string[]): void {
    for (const id of elementIds) {
        const el: HTMLElement | null = document.getElementById(id);
        if (el) {
            domCache.elements[id] = el;
        }
    }
}

/**
 * @function $
 * @description Atalho para getElementById usando cache
 * @version 1.0.0
 * @param {string} id - ID do elemento
 * @returns {HTMLElement | null} Elemento HTML ou null
 *
 * @description Atalho para getElementById usando cache.
 - Primeiro verifica o cache domCache.elements
 - Se não achar no cache, usa document.getElementById()
 - Armazena no cache para próximas chamadas
 *
 * @param {string} id - ID do elemento
 * @returns {HTMLElement | null} Elemento HTML ou null
 *
 * @example
 * // Obter elemento HUD
 * const hud: HTMLElement | null = $('#hudo');
 */
export function $(id: string): HTMLElement | null {
    return domCache.elements[id] || document.getElementById(id);
}

/**
 * @function renderHUD
 * @description Renderizar o header/HUD do jogo
 * @version 1.0.0
 * @param {GameState} state - Estado atual do jogo
 * @returns {string} HTML do HUD
 *
 * @description Renderizar o header/HUD do jogo.
 - Gera HTML para a barra de status superior
 - Inclui: HP, Mana, Nível, Nome, Atributos, Mensagens
 - Usa state.hp, state.mhp, state.mana, state.maxMana, state.level, state.name
 - Renderiza atributos via getAllAttributes() do módulo attributes
 *
 * @param {GameState} state - Estado atual do jogo
 * @returns {string} HTML do HUD
 *
 * @example
 * // Renderizar HUD atual
 * const hudHTML: string = renderHUD(gameState);
 * // Inserir no DOM: document.getElementById('hudo').innerHTML = hudHTML
 */
export function renderHUD(state: GameState): string {
    const hp: number = state.hp ?? 0;
    const mhp: number = state.mhp ?? getMaxHP();
    const mana: number = state.mana ?? 0;
    const maxMana: number = state.maxMana ?? getMaxMana();
    const level: number = state.level ?? 1;
    const name: string = state.name ?? 'Desconhecido';

    const hpPercent: number = (mhp > 0) ? (hp / mhp) * 100 : 0;
    const manaPercent: number = (maxMana > 0) ? (mana / maxMana) * 100 : 0;

    // Build attributes display
    const attrs: Array<{key: string, name: string, emoji: string, description: string, currentLevel: number, maxLevel?: number, canIncrease: boolean}> = getAllAttributes();
    let attrDisplay: string = '';
    for (const attr of attrs) {
        const current: number = attr.currentLevel;
        const canIncrease: boolean = attr.canIncrease;
        const color: string = canIncrease ? 'color:#a0f0a0' : 'color:#606060';
        attrDisplay += `<span style="${color}">${attr.emoji} ${attr.name}: ${current}</span>`;
    }

    return `
        <div id="hudo" class="hud">
            <div class="hp-bar">
                <span class="hp-text">${hp}/${mhp}</span>
                <i style="width:${hpPercent}%;background:#cf4a3c"></i>
            </div>
            <div class="mana-bar">
                <span class="mana-text">${mana}/${maxMana}</span>
                <i style="width:${manaPercent}%;background:#3a90d5"></i>
            </div>
            <div class="level-info">
                <span>Nível ${level}</span>
                <span>| ${name}</span>
            </div>
            <div class="attributes">
                ${attrDisplay}
            </div>
            <div class="messages">
                ${state.note ? `<p class="note">${state.note}</p>` : ''}
            </div>
        </div>
    `;
}

/**
 * @function renderInventory
 * @description Renderizar tela de inventário
 * @version 1.0.0
 * @param {GameState} state - Estado do jogo
 * @returns {string} HTML do inventário
 *
 * @description Renderizar tela de inventário.
 - Gera o HTML completo da interface de inventário
 - Inclui equipamento, grid de itens, peso/capacidade
 - Usa listInventory(), weight(), cap() do módulo inventory
 - Renderiza slots de equipamento e itens do inventário
 *
 * @param {GameState} state - Estado do jogo
 * @returns {string} HTML do inventário
 *
 * @example
 * // Renderizar inventário
 * const invHTML: string = renderInventory(state);
 * // Inserir no modal: document.getElementById('modal').innerHTML = invHTML
 */
export function renderInventory(state: GameState): string {
    const items: InventoryItem[] = listInventory(state);
    const w: number = weight(state);
    const c: number = cap(state);
    const isCombat: boolean = state.view === GAME_LOCATIONS.COMBAT;

    // Equipamento slots
    const eqSlots: Record<string, string> = {
        wep: state.wep ? `(${state.wep})` : 'Arma',
        arm: state.arm ? `(${state.arm})` : 'Peitoral',
        helm: state.helm ? `(${state.helm})` : 'Elmo',
        cape: state.cape ? `(${state.cape})` : 'Capa',
        shield: state.shield ? `(${state.shield})` : 'Escudo',
        pants: state.pants ? `(${state.pants})` : 'Calça',
        boots: state.boots ? `(${state.boots})` : 'Botas',
    };

    let itemsHTML: string = '';
    for (const item of items) {
        const itemId: string = item.id;
        const count: number = item.count || 1;
        const icon: string = getItemIcon(itemId);

        itemsHTML += `
            <button class="mslot" data-a="psel" data-v="i:${itemId}" title="${item.n || itemId}">
                <span class="mi">${icon}</span>
                ${count > 1 ? `<b class="mn">${count}</b>` : ''}
            </button>
        `;
    }

    // Fill empty slots
    const totalSlots: number = Math.max(27, Math.ceil(items.length / 9) * 9);
    const currentSlots: number = itemsHTML.split('<button').length - 1;
    while (currentSlots < totalSlots) {
        itemsHTML += '<div class="mslot empty"></div>';
        currentSlots++;
    }

    return `
        <section class="card mc">
            <h3>Inventário <small>peso ${w}/${c}</small></h3>
            ${state.warning ? `<p style="color:#f0a090;margin:0 0 6px;font-weight:700">⚠️ ${state.warning}</p>` : ''}
            <div class="mtop">
                <div class="mcol">
                    ${Object.entries(eqSlots).map(([slot, label]: [string, string]) => `
                        <div class="mslot ${slot === 'wep' || slot === 'shield' ? 'eqp' : ''}" title="${label}">
                            <span class="mi">${slot === 'wep' ? '🗡️' : slot === 'arm' ? '🛡️' : slot === 'helm' ? '👑' : slot === 'cape' ? '🧥' : slot === 'shield' ? '🛡️' : slot === 'pants' ? '👖' : '👟'}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="mhero">
                    <img class="mfig" alt="" src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><text y='50' x='32' fill='#f0e6d0' font-size='16' text-anchor='middle'>P</text></svg>">
                    <small>Nv ${level}</small>
                </div>
                <div class="mcol">
                    ${Object.entries(eqSlots).map(([slot]) => `
                        <div class="mslot empty" title="${slot}"></div>
                    `).join('')}
                </div>
            </div>
            <div class="mgrid mscroll big" data-sc="i">
                ${itemsHTML}
            </div>
            <div class="mdet">
                ${isCombat ? '<p class="dim">Toque num item para ver as opções.</p>' : ''}
            </div>
            <div class="btns">
                <button data-a="close">Voltar</button>
            </div>
        </section>
    `;
}

/**
 * @function getItemIcon
 * @description Obter ícone do item baseado no ID
 * @version 1.0.0
 * @param {string} itemId - ID do item
 * @returns {string} HTML/SVG do ícone do item
 *
 * @description Obter ícone do item baseado no ID.
 - Mapeia IDs de itens para ícones (simplificado do config IT)
 - Retorna emoji ou SVG dependendo do item
 *
 * @param {string} itemId - ID do item
 * @returns {string} HTML/SVG do ícone do item
 *
 * @example
 * // Obter ícone de espada
 * const icon: string = getItemIcon('sword');
 * // Retorna: '🗡️' ou SVG hexadecimal
 */
function getItemIcon(itemId: string): string {
    // Map item IDs to icons (simplified from original IT config)
    const iconMap: Record<string, string> = {
        sword: '🗡️',
        axe: '🪓',
        cajado: '🔮',
        book: '📖',
        bow: '🏹',
        xbow: '弓',
        arrows: '💫',
        water: '💧',
        meat: '🍖',
        wheat: '🌾',
        apple: '🍎',
        helm: '👑',
        chest: '🛡️',
    };

    const baseId: string = itemId.split('~')[0] || itemId;
    return iconMap[baseId] || '📦';
}

/**
 * @function renderAnvil
 * @description Renderizar tela da bigorna (anvil)
 * @version 1.0.0
 * @param {GameState} state - Estado do jogo
 * @returns {string} HTML da bigorna
 *
 * @description Renderizar tela da bigorna (anvil).
 - Gera o HTML da interface da bigorna com abas de reparo, encantamento, aprimoramento, desmontagem
 - Usa state.ATAB, state.AIT, state.AMAT, state.ASCR, state.AARW
 - Renderiza equipamentos, materiais, pedras de encantamento
 - Inclui descrição da ação necessária
 *
 * @param {GameState} state - Estado do jogo
 * @returns {string} HTML da bigorna
 *
 * @example
 * // Renderizar bigorna
 * const anvilHTML: string = renderAnvil(state);
 * // Inserir no modal: document.getElementById('modal').innerHTML = anvilHTML
 */
export function renderAnvil(state: GameState): string {
    const o: any = state.aItem ? state.aItem({ id: state.AIT }) : null;
    const mk: string = o ? (o.k === 'w' ? 'iron' : 'leather') : 'iron';
    const fe: number = have(mk) ? 1 : 0; // simplify

    const tab: string = state.ATAB || 'repair';

    // Tab buttons
    const tabs: Array<{key: string, label: string, disabled: boolean}> = [
        { key: 'repair', label: '🔨 Consertar', disabled: state.SL('anvil') < 1 },
        { key: 'ench', label: '✨ Encantar', disabled: state.SL('anvil') < 2 },
        { key: 'up', label: '⬆️ Aprimorar', disabled: state.SL('anvil') < 2 },
        { key: 'dis', label: '♻️ Desmontar', disabled: state.SL('anvil') < 3 },
    ];

    let tabButtons: string = '';
    for (const t of tabs) {
        tabButtons += `
            <button class="${tab === t.key ? 'on' : ''}" data-a="antab" data-v="${t.key}" ${t.disabled ? 'disabled' : ''}>
                ${t.label}
            </button>
        `;
    }

    // Slot rendering - simplified
    let cells: string = '';
    // Equipment slots for current tab
    const equipmentSlots: Array<string> = ['wep', 'helm', 'arm', 'pants', 'boots', 'shield'];

    for (const s of equipmentSlots) {
        const g: any = state[s];
        if (g) {
            try {
                cells += `
                    <button class="mslot" data-a="asel" data-v="e:${s}" title="${g.n}">
                        <span class="mi">${getItemIcon(s)}</span>
                    </button>
                `;
            } catch (e) {
                // Silently skip errors
            }
        }
    }

    // Bag items (filtered)
    const bagItems: any[] = (state.bag || []).filter(
        (x: any) => !((state.ATAB || 'repair') === 'up' ? true : x.k !== 'sc')
    );

    for (const g of bagItems) {
        try {
            cells += `
                <button class="mslot" data-a="asel" data-v="g:${g.id}" title="${g.n}">
                    <span class="mi">${getItemIcon(g.id)}</span>
                    ${g.dur ? `<i class="mdur" style="width:100%"></i>` : ''}
                </button>
            `;
        } catch (e) {
            // Silently skip
        }
    }

    // Repair material rows
    if (tab === 'repair') {
        const materials: Array<string> = ['iron', 'leather', 'cloth', 'wood'];
        for (const k of materials) {
            const left: number = (CONFIG?.INVENTORY?.MAX_CHEST_CAPACITY || 999) - (state.AMAT === k ? 2 : 0);
            if (left > 0) {
                cells += `
                    <div class="mslot">
                        <span class="mi">${k === 'iron' ? '🔧' : k === 'leather' ? '💧' : k === 'cloth' ? '🧵' : '🌳'}</span>
                        <b class="mn">${left}</b>
                    </div>
                `;
            }
        }
    }

    // Enchant arrow slot
    if (tab === 'ench' && state.inv?.arrow > 0 && !state.AARW) {
        cells += `
            <div class="mslot big" data-a="asel" data-v="i:arrow" title="Flechas">
                <span class="mi">💫</span>
                <b class="mn">${state.inv.arrow}</b>
            </div>
        `;
    }

    // Ensure minimum 18 cells
    while (cells.split('<button').length - 1 < 18) {
        cells += '<div class="mslot empty"></div>';
    }

    // Description message
    let msg: string = '';
    switch (tab) {
        case 'repair':
            msg = o && o.dur < o.max
                ? `${o?.n}: dur ${Math.round((o.dur / o.max) * 100)}% → 100% · 2 ${mk} · 1h`
                : `${o?.n} não precisa de conserto.`;
            break;
        case 'ench':
            if (!o && !state.AARW) {
                msg = 'Escolha uma pedra de encantamento e a arma (ou as flechas) que será encantada.';
            } else if (state.AARW && state.inv?.arrow > 0) {
                msg = `Encantar ${Math.min(10, state.inv.arrow)} flecha(s) com efeito ${state.AARW ? 'pedra' : ''} · 1h`;
            } else if (state.ASCR && o) {
                msg = `${o.n}: encantar com efeito ${state.ASCR} (substitui atual) · 1h`;
            }
            break;
        case 'up':
            if (o) {
                const can: boolean = canUp(o);
                msg = can
                    ? `${o.n} (nível ${state.lvOf(o)}): coloque uma Pedra de Nível ${state.lvOf(o)+1} para aprimorar.`
                    : `${o.n} já está no nível máximo.`;
            } else {
                msg = 'Escolha o equipamento e a Pedra de Nível para aprimorar. Duas pedras iguais se fundem em uma de nível maior.';
            }
            break;
        case 'dis':
            if (!o) {
                msg = 'Escolha o equipamento que será desmontado. Você recupera parte dos materiais.';
            } else {
                msg = `${o.n}: desmontar e recuperar materiais · 1h`;
            }
            break;
        default:
            msg = 'Conserta, encanta e desmonta equipamentos.';
    }

    return `
        <section class="card mc">
            <h2>Bigorna</h2>
            <p class="dim">Conserta, encanta e desmonta equipamentos.</p>
            <div class="tabs sub">
                ${tabButtons}
            </div>
            <div class="manv">
                ${state.AARW ? `
                    <button class="mslot big sel" data-a="asel" data-v="i:arrow" title="Tirar">
                        <span class="mi">💫</span>
                        <b class="mn">${Math.min(10, state.inv?.arrow || 0)}</b>
                    </button>
                ` : o ? `
                    <button class="mslot big sel" data-a="asel" data-v="${state.AIT}" title="Tirar">
                        <span class="mi">${getItemIcon(o.id)}</span>
                        ${o.dur ? `<i class="mdur" style="width:100%"></i>` : ''}
                    </button>
                ` : ''}
                ${tab !== 'dis' ? '<b>＋</b>' : ''}
                ${state.ASCR ? `<button class="mslot big sel" data-a="asel" data-v="g:${state.ASCR}" title="Tirar"><span class="mi">${getItemIcon(state.ASCR)}</span></button>` : ''}
                AMAT ? `<button class="mslot big sel" data-a="asel" data-v="i:${state.AMAT}" title="Tirar"><span class="mi">${state.IT?.[state.AMAT]?.i || 'Material'}</span><b class="mn">2</b></button>` : ''
                ➜ ${getResButton(tab, o, state)}
            </div>
            <div class="mdet">${msg}</div>
            <div class="tabs-content">
                ${cells}
            </div>
            <div class="btns">
                ${tab === 'dis' ? '<button class="pri" data-a="dismantle" ${state.dref ? '' : "disabled"}>♻️ Desmontar</button>' : 
                 tab === 'up' ? '<button class="pri" data-a="enchant" ${canUp(o) ? "" : "disabled"}>⬆️ Aprimorar</button>' :
                 tab === 'ench' ? '<button class="pri" data-a="enchant" ${enOk ? "" : "disabled"}>✨ Encantar</button>' :
                 '<button class="pri" data-a="repair" ${ready ? "" : "disabled"}>🔨 Consertar</button>'}
                <button data-a="close">Voltar</button>
            </div>
        </section>
    `;
}

/**
 * @function getResButton
 * @description Função auxiliar para botão de resultado
 * @version 1.0.0
 * @param {string} tab - Aba atual ('repair', 'ench', 'up', 'dis')
 * @param {any} o - Item objeto atual
 * @param {GameState} state - Estado do jogo
 * @returns {string} HTML do botão/result
 *
 * @description Função auxiliar para determinar o botão de ação da bigorna.
 - Determina qual botão exibir baseado na tab atual e estado
 - Retorna HTML do botão ou div vazia
 *
 * @param {string} tab - Aba atual
 * @param {any} o - Item objeto
 * @param {GameState} state - Estado do jogo
 * @returns {string} HTML do botão/result
 */
function getResButton(tab: string, o: any, state: GameState): string {
    // Simplified Res button logic
    if (tab === 'dis' && o && o.k !== 'sc') {
        return `<button class="mslot big" data-a="dismantle" title="Desmontar"><span class="mi">♻️</span><b class="mn">Materiais</b></button>`;
    }
    if (tab === 'up' && o && canUp(o)) {
        return '<button class="mslot big" data-a="enchant" title="Aprimorar">⬆️</button>';
    }
    if (tab === 'ench' && !state.AARW && state.inv?.arrow > 0) {
        return `<button class="mslot big" data-a="enchant" title="Encantar flechas"><span class="mi">💫</span><i class="mdur" style="width:100%;background:#a070d0"></i></button>`;
    }
    if (tab === 'ench' && state.ASCR && o && o.k !== 'w') {
        return o.book && !BOOKFX.includes(state.ASCR.fx) ? '' : 
            `<button class="mslot big" data-a="enchant" title="Encantar">✨</button>`;
    }
    if (!o) {
        return '<div class="mslot big empty"></div>';
    }
    if (!need(o)) {
        return `<div class="mslot big">${o.n} não precisa de conserto.</div>`;
    }
    return '<div class="mslot big empty"></div>'; // placeholder
}

/**
 * @function need
 * @description Verificar se item precisa de conserto
 * @version 1.0.0
 * @param {any} o - Item object
 * @returns {boolean} True se precisa de conserto
 *
 * @description Verificar se item precisa de conserto.
 - Verifica se o item 'o' tem durabilidade menor que o máximo
 - Retorna true se dur < max, false caso contrário
 *
 * @param {any} o - Item object
 * @returns {boolean} True se precisa de conserto
 *
 * @example
 * // Verificar se precisa consertar
 * const needsRepair: boolean = need(o);
 */
function need(o: any): boolean {
    return o && o.dur && o.max && o.dur < o.max;
}

/**
 * @function canUp
 * @description Verificar se pode aprimorar
 * @version 1.0.0
 * @param {any} o - Item object
 * @returns {boolean} True se pode aprimorar
 *
 * @description Verificar se pode aprimorar.
 - Verifica se o item 'o' pode ser aprimorado com pedra de nível
 - Considera se item tem 'book' property e level
 *
 * @param {any} o - Item object
 * @returns {boolean} True se pode aprimorar
 *
 * @example
 * // Verificar se pode aprimorar
 * const can = canUp(o);
 */
function canUp(o: any): boolean {
    // Simplified - would check stone level compatibility
    return o && o.book && o.lvl !== undefined;
}

/**
 * @function renderCrafting
 * @description Renderizar tela de crafting (fabricação)
 * @version 1.0.0
 * @param {GameState} state - Estado do jogo
 * @param {string} tab - Category tab ('weapon'/'armor'/'misc')
 * @returns {string} HTML do crafting
 *
 * @description Renderizar tela de crafting (fabricação).
 - Gera interface de fabricação com tabs por categoria (Armas, Armaduras, Outros)
 - Usa getRecipesForTab(), ownsRecipe(), canCraft() para listar receitas
 - Renderiza custo, requisitos e botão "Fazer" para cada receita
 *
 * @param {GameState} state - Estado do jogo
 * @param {string} tab - Category tab ('weapon'/'armor'/'misc')
 * @returns {string} HTML do crafting
 *
 * @example
 * // Renderizar crafting de armas
 * const craftHTML: string = renderCrafting(state, 'weapon');
 * // Inserir no modal
 */
export function renderCrafting(state: GameState, tab: string = 'weapon'): string {
    const at: string = state.ATAB || 'mage';
    const wt: string = state.WTAB || 'melee';

    // Subcategories
    const WSUB: Record<string, Array<string>> = {
        weapon: ['sword', 'axe', 'cajado', 'book', 'bow', 'xbow', 'arrows'],
        armor: ['gamb', 'mail', 'plate', 'pan0', 'pan1', 'pan2', 'bot0', 'bot1', 'bot2', 'hel0', 'hel1', 'shd0', 'shd1', 'mhat', 'mtunic', 'mpants', 'mshoes'],
        misc: ['sbag', 'sdl', 'skin', 'hpot', 'mpot', 'hpot2', 'mpot2', 'hpot3', 'mpot3', 'holy'],
    };

    const ASUB: Record<string, Array<string>> = {
        mage: ['mhat', 'mtunic', 'mpants', 'mshoes', 'pan0'],
        war: ['mail', 'plate', 'pan2', 'bot1', 'bot2', 'hel1', 'shd1'],
        hunt: ['gamb', 'pan1', 'bot0', 'hel0', 'shd0'],
    };

    // Tab buttons
    const tabButtons: string = `
        <div class="tabs">
            <button class="${tab === 'weapon' ? 'on' : ''}" data-a="ctab" data-v="weapon">⚔️ Armas</button>
            <button class="${tab === 'armor' ? 'on' : ''}" data-a="ctab" data-v="armor">🛡️ Armaduras</button>
            <button class="${tab === 'misc' ? 'on' : ''}" data-a="ctab" data-v="misc">🧰 Outros</button>
        </div>
    `;

    // Sub tabs
    let subTabs: string = '';
    if (tab === 'weapon') {
        subTabs = `
            <div class="tabs sub">
                <button class="${wt === 'melee' ? 'on' : ''}" data-a="wtab" data-v="melee">⚔️ Corpo a corpo</button>
                <button class="${wt === 'ranged' ? 'on' : ''}" data-a="wtab" data-v="ranged">🏹 Distância</button>
                <button class="${wt === 'magic' ? 'on' : ''}" data-a="wtab" data-v="magic">🔮 Magia</button>
            </div>
        `;
    } else if (tab === 'armor') {
        subTabs = `
            <div class="tabs sub">
                <button class="${at === 'mage' ? 'on' : ''}" data-a="atab" data-v="mage">🔮 Mago</button>
                <button class="${at === 'war' ? 'on' : ''}" data-a="atab" data-v="war">⚔️ Guerreiro</button>
                <button class="${at === 'hunt' ? 'on' : ''}" data-a="atab" data-v="hunt">🏹 Caçador</button>
            </div>
        `;
    }

    // Render recipes - simplified, only show a few
    let recipesHTML: string = '';
    const recipes: Array<any> = getRecipesForTab(tab, at, wt);

    for (const r of recipes) {
        const canMake: boolean = canCraft(r, state);
        const owned: boolean = ownsRecipe(r, state);
        const done: boolean = owned || (r.build && (state.b[r.build] || state.atOp));

        recipesHTML += `
            <div class="opt">
                <h4>${r.n}${owned ? ' <small class="own">possui</small>' : ''}</h4>
                <p class="dim" style="margin:0 0 6px">${r.cost}${r.forge ? ' · Ferraria' : ''}${r.stove ? ' · Forno' : ''}</p>
                <button class="${canMake && !done ? 'pri' : 'disabled'}" data-a="make" data-v="${r.id}">
                    ${done ? 'Construído' : 'Fazer'}
                </button>
            </div>
        `;
    }

    return `
        <section class="card">
            <h2>Fabricação</h2>
            ${state.lvBox ? renderLvBox(state, 'craft') : '<p>Level box</p>'}
            ${tabButtons}
            ${subTabs}
            <p class="dim">Usa itens do inventário e do depósito.</p>
            <div class="iscroll mscroll" data-sc="f">
                <div class="grid2">
                    ${recipesHTML}
                </div>
            </div>
            <div class="btns">
                <button data-a="close">Voltar</button>
            </div>
        </section>
    `;
}

/**
 * @function getRecipesForTab
 * @description Função auxiliar para obter receitas por tab
 * @version 1.0.0
 * @param {string} tab - Category tab
 * @param {string} at - Attribute tab
 * @param {string} wt - Weapon subcategory tab
 * @returns {Array<any>} Array de receitas
 *
 * @description Função auxiliar para filtrar receitas baseado na tab/category atual.
 - Filtra RECIPES baseado em tab, at (attribute subcategory) e wt (weapon subcategory)
 - Retorna array de receitas compatíveis
 *
 * @param {string} tab - Category tab
 * @param {string} at - Attribute tab
 * @param {string} wt - Weapon subcategory tab
 * @returns {Array<any>} Array de receitas compatíveis
 */
function getRecipesForTab(tab: string, at: string, wt: string): any[] {
    // Return recipes based on tab/attributes
    // In real implementation, would import from constants/recipes
    return [];
}

/**
 * @function ownsRecipe
 * @description Verificar se jogador receita
 * @version 1.0.0
 * @param {any} r - Recipe object
 * @param {GameState} state - Game state
 * @returns {boolean} True se owns the recipe
 *
 * @description Função auxiliar para verificar se jogador tem a receita.
 - Verifica se a receita 'r' está desbloqueada via skin, build ou já crafted
 - Returns true se owned, false otherwise
 *
 * @param {any} r - Recipe object
 * @param {GameState} state - Game state
 * @returns {boolean} True se owns the recipe
 */
function ownsRecipe(r: any, state: GameState): boolean {
    // Check if player owns recipe
    return false; // Placeholder
}

/**
 * @function canCraft
 * @description Verificar se pode craftar
 * @version 1.0.0
 * @param {any} r - Recipe object
 * @param {GameState} state - Game state
 * @returns {boolean} True se pode craftar
 *
 * @description Função auxiliar para verificar se pode craftar a receita 'r'.
 - Verifica requisitos de materials, level, habilidades desbloqueadas
 - Returns true if can craft, false otherwise
 *
 * @param {any} r - Recipe object
 * @param {GameState} state - Game state
 * @returns {boolean} True se pode craftar
 */
function canCraft(r: any, state: GameState): boolean {
    // Check if can craft
    return true; // Placeholder - simplified
}

/**
 * @function renderLvBox
 * @description Renderizar nível/up box
 * @version 1.0.0
 * @param {GameState} state - Estado do jogo
 * @param {string} type - Tipo (craft, chest, anvil, etc.)
 * @returns {string} HTML do nível box
 *
 * @description Renderizar nível/up box.
 - Mostra nível atual e botão para melhorar
 - Usa state.sl[type] para nível atual
 - Usa CONFIG.SNAME para nome da habilidade
 - Renderiza botão de melhoria com custo baseado nos requisitos
 *
 * @param {GameState} state - Estado do jogo
 * @param {string} type - Tipo (craft, chest, anvil, etc.)
 * @returns {string} HTML do nível box
 *
 * @example
 * // Renderizar box de nível de crafting
 * const lvHTML: string = renderLvBox(state, 'craft');
 */
export function renderLvBox(state: GameState, type: string): string {
    const sl: Record<string, number> = state.sl || { craft: 1, up: 1, chest: 1, anvil: 1 };
    const sb: Record<string, string> = CONFIG?.SNAME || { craft: 'Fabricação', up: 'Melhorias', chest: 'Depósito', anvil: 'Bigorna' };

    const n: number = sl[type];
    const c: any = CONFIG?.SLC?.[type]?.[n+1];
    const ok: boolean = c && Object.entries(c).every(([i, q]: [string, number]) => (state.have?.(i) || 0) >= q);

    if (!c) {
        return `<div class="lvbox"><b>Nível ${n}/3</b> · <small>${sb[type]}</small> <small>(nível máximo)</small></div>`;
    }

    const costStr: string = formatCost(c);
    return `
        <div class="lvbox">
            <b>Nível ${n}/3</b> · <small>${sb[type]}</small>
            <div style="margin-top:4px">
                <button class="${ok ? 'pri' : ''}" data-a="lvup" data-v="${type}" ${ok ? '' : 'disabled'}
                    >Melhorar para Nv ${n+1} · ${costStr}</button>
                <small class="dim">${SBEN[type][n]}</small>
            </div>
        </div>
    `;
}

/**
 * @function formatCost
 * @description Formatar custo de requisitos
 * @version 1.0.0
 * @param {any} cost - Custo object/string
 * @returns {string} Custo formatado em string
 *
 * @description Formatar custo de requisitos em string legível.
 - Converte object de custos em string descritiva
 - Ex: {iron: 5, wood: 3} → "5x Ferro, 3x Madeira"
 - Se for string, retorna como está
 - Se for objeto, formata cada entry
 *
 * @param {any} cost - Custo object/string
 * @returns {string} Custo formatado em string
 *
 * @example
 * // Formatar custo
 * const costStr: string = formatCost({iron: 5, wood: 3});
 * // Retorna: "5x Ferro, 3x Madeira"
 */
function formatCost(cost: any): string {
    if (!cost) return '';
    if (typeof cost === 'string') return cost;
    return Object.entries(cost)
        .filter(([k]: [string, any]) => CONFIG.ATTRIBUTES?.[k] || CONFIG.MATERIAL_TYPES?.[k])
        .map(([k, n]: [string, number]) => `${n}x ${CONFIG.ATTRIBUTES?.[k]?.name || CONFIG.MATERIAL_TYPES?.[k]?.name || k}`)
        .join(', ') || JSON.stringify(cost);
}

/**
 * @function renderCharacterScreen
 * @description Renderizar tela de personagem/character screen
 * @version 1.0.0
 * @param {GameState} state - Estado do jogo
 * @param {string} BW - CSS classes for button wrapper (default: 'flex-direction:column;align-items:stretch;max-width:260px;margin:14px auto 0;gap:10px')
 * @returns {string} HTML da tela de personagem
 *
 * @description Renderizar tela de personagem/character screen.
 - Tela de criação/edição de personagem
 - Inclui: nome, sexo, cor da pele, cabelo, cor do cabelo, barba (masculino)
 - Botões de cor são gerados dinamicamente baseados em CONFIG.CHSK e CONFIG.CHHC
 - Includes save/back buttons
 *
 * @param {GameState} state - Estado do jogo
 * @param {string} BW - CSS classes for button wrapper (opcional)
 * @returns {string} HTML da tela de personagem
 *
 * @example
 * // Renderizar tela de personagem
 * const charHTML: string = renderCharacterScreen(state);
 */
export function renderCharacterScreen(state: GameState, BW: string = 'flex-direction:column;align-items:stretch;max-width:260px;margin:14px auto 0;gap:10px'): string {
    const E: any = state.CHE || (state.CHE = {
        sex: 'm',
        skin: CONFIG?.CHSK?.[1] || '#f6dcc0',
        hs: 'curto',
        hc: CONFIG?.CHHC?.[2] || '#5e3a24',
        bs: 'none',
        bc: CONFIG?.CHHC?.[2] || '#5e3a24',
        name: state.name || '',
    });

    // Color schemes
    const CHSK: Array<string> = CONFIG?.CHSK || ['#f6dcc0', '#e8c49a', '#d4a074', '#b8825a', '#8a5a3a', '#5e3a24', '#3e2518'];
    const CHHC: Array<Array<string>> = CONFIG?.CHHC || ['#1c1410', '#3a2416', '#6a4a2c', '#9a6a34', '#c8a050', '#e0d090', '#b84a2a', '#8a8a92', '#e8e8ee', '#3a5a9a', '#7a3a8a', '#2e7a4a', '#7a2a1a', '#f0c878', '#d86a8a', '#4ac8c8', '#2a2a48', '#5a5a62'];
    const CHHS: Array<Array<string | string>> = CONFIG?.CHHS || [
        ['curto','Curto'],['raspado','Raspado'],['lateral','Lateral'],['franja','Franja'],
        ['espetado','Espetado'],['ondulado','Ondulado'],['longo','Longo'],['rabo','Rabo de cavalo'],
        ['tranca','Trança'],['coque','Coque'],['moicano','Moicano'],['volumoso','Volumoso'],
        ['tonsura','Tonsura'],['careca','Careca']
    ];
    const CHBS: Array<Array<string>> = CONFIG?.CHBS || [['none','Nenhuma'],['bigode','Bigode'],['guidao','Guidão'],['fino','Fino'],['costeletas','Costeletas'],['cavanhaque','Cavanhaque'],['vandyke','Van Dyke'],['pontuda','Pontuda'],['curta','Curta'],['cheia','Cheia'],['longa','Longa'],['trancada','Trançada']];

    // Skin color buttons
    const skinButtons: string = CHSK.map((cl: string, i: number) => `
        <button class="sw${E.skin === cl ? ' on' : ''}" data-a="chset" data-v="skin:${cl}" style="background:${cl}" aria-label="${cl}"></button>
    `).join('');

    // Hair style buttons
    const hairButtons: string = CHHS.map(([id: string, n: string]) => `
        <button class="${E.hs === id ? 'pri' : ''}" data-a="chset" data-v="hs:${id}">${n}</button>
    `).join('');

    // Hair color buttons
    const hairColorButtons: string = CHHC.map(([id: string, n: string]) => `
        <button class="${E.hc === id ? 'pri' : ''}" data-a="chset" data-v="hc:${id}">${n}</button>
    `).join('');

    // Beard (only for male)
    const beardSection: string = E.sex === 'f' ? '' : `
        <div class="chs">
            <h3>Barba</h3>
            ${CHBS.map(([id: string, n: string]) => `
                <button class="${E.bs === id ? 'pri' : ''}" data-a="chset" data-v="bs:${id}">${n}</button>
            `).join('')}
            <h3>Cor da barba</h3>
            ${CHHC.map(([id: string, n: string]) => `
                <button class="${E.bc === id ? 'pri' : ''}" data-a="chset" data-v="bc:${id}">${n}</button>
            `).join('')}
        </div>
    `;

    return `
        <div class="ct chc">
            <div style="text-align:center">
                <img alt="" src="${renderCharacterPortrait(E)}" style="height:min(252px,27vh);width:auto;aspect-ratio:5/6;image-rendering:pixelated">
            </div>
            <div class="iscroll" style="max-height:min(36vh,300px);padding:8px">
                <div class="chs">
                    <h3>Nome</h3>
                    <div class="chrow">
                        <input id="chn" maxlength="16" value="${String(E.name || '').replace(/[&<>"]/g, '')}" placeholder="Nome do personagem" style="width:80%;max-width:260px;padding:9px;text-align:center;font:inherit;font-size:16px;background:#1a140c;color:#f0e6d0;border:2px solid #6a5a3a;border-radius:6px">
                    </div>
                </div>
                <div class="chs">
                    <h3>Sexo</h3>
                    ${['m','f'].map(([id, n]) => `
                        <button class="${E.sex === id ? 'pri' : ''}" data-a="chset" data-v="sex:${id}">${n}</button>
                    `).join('')}
                </div>
                <div class="chs">
                    <h3>Cor da pele</h3>
                    ${skinButtons}
                </div>
                <div class="chs">
                    <h3>Cabelo</h3>
                    ${hairButtons}
                </div>
                <div class="chs">
                    <h3>Cor do cabelo</h3>
                    ${hairColorButtons}
                </div>
                ${E.sex === 'f' ? '' : '<div class="chs"><h3>Barba</h3>' + beardSection + '</div>'}
            </div>
            <div class="btns" style="${BW}">
                <button class="pri" data-a="chsave">Salvar</button>
                <button data-a="${state.G ? 'chback' : 'tmenu'}" data-v="main">Voltar</button>
            </div>
        </div>
    `;
}

/**
 * @function renderCharacterPortrait
 * @description Renderizar retrato do personagem
 * @version 1.0.0
 * @param {Object} E - Estado do personagem
 * @returns {string} HTML do retrato (data URI SVG)
 *
 * @description Renderizar retrato do personagem.
 - Gera um SVG data URI com base nas características do personagem
 - Skin color, primeira letra do nome, gênero
 - Usado na tela de character screen
 *
 * @param {Object} E - Estado do personagem
 * @returns {string} HTML do retrato (data URI SVG)
 *
 * @example
 * // Retrato do personagem
 * const portrait: string = renderCharacterPortrait(E);
 * // Usa como: <img src="${portrait}">
 */
function renderCharacterPortrait(E: any): string {
    try {
        // Use the original person() function logic simplified
        return `<img src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='70' height='78' viewBox='0 0 70 78'><rect width='70' height='78' fill='${E.skin}'/><text y='15' x='35' fill='#1c1410' font-size='8' text-anchor='middle'>${E.name?.substring(0,1) || '?'}</text><text y='40' x='35' fill='#1c1410' font-size='8' text-anchor='middle'>${E.sex}</text></svg>`;
    } catch (e) {
        return 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="70" height="78"><rect width="70" height="78" fill=""/><text y="40" x="5" fill="#fff" font-size="10">Err</text></svg>';
    }
}

/**
 * @function renderWarning
 * @description Renderizar mensagem de aviso
 * @version 1.0.0
 * @param {string} message - Mensagem de aviso
 * @param {'info' | 'warning' | 'error'} [type='warning'] - Tipo da mensagem
 * @returns {string} HTML da mensagem de aviso
 *
 * @description Renderizar mensagem de aviso.
 - Retorna HTML <p> com cor e ícone de aviso (⚠️)
 - Cores diferentes por tipo: info (#a0c0ff), warning (#f0a090), error (#a04040)
 *
 * @param {string} message - Mensagem de aviso
 * @param {'info' | 'warning' | 'error'} [type='warning'] - Tipo da mensagem (padrão: 'warning')
 * @returns {string} HTML da mensagem de aviso
 *
 * @example
 * // Renderizar aviso
 * const warnHTML: string = renderWarning('Material insuficiente!');
 * // Retorna: <p style="color:#f0a090">⚠️ Material insuficiente!</p>
 */
export function renderWarning(message: string, type: 'info' | 'warning' | 'error' = 'warning'): string {
    const colors: Record<'info' | 'warning' | 'error', string> = {
        info: '#a0c0ff',
        warning: '#f0a090',
        error: '#a04040',
    };
    return `<p style="color:${colors[type] || colors.warning};margin:0 0 6px;font-weight:700">⚠️ ${message}</p>`;
}

/**
 * @function renderSuccess
 * @description Renderizar mensagem de sucesso
 * @version 1.0.0
 * @param {string} message - Mensagem de sucesso
 * @returns {string} HTML da mensagem de sucesso
 *
 * @description Renderizar mensagem de sucesso.
 - Retorna HTML <p> com cor verde e checkmark ✓
 - Used para confirmar ações salvas, itens adquiridos, etc.
 *
 * @param {string} message - Mensagem de sucesso
 * @returns {string} HTML da mensagem de sucesso
 *
 * @example
 * // Renderizar sucesso
 * const successHTML: string = renderSuccess('Jogo salvo!');
 * // Retorna: <p style="color:#8fe08f">✓ Jogo salvo!</p>
 */
export function renderSuccess(message: string): string {
    return `<p style="color:#8fe08f;margin:0 0 6px">✓ ${message}</p>`;
}

/**
 * @function renderError
 * @description Renderizar erro
 * @version 1.0.0
 * @param {string} error - Erro ou mensagem
 * @returns {string} HTML do erro
 *
 * @description Renderizar erro.
 - Retorna HTML <p> com cor vermelha e ✗
 - Used para erros de validação, falhas de sistema, etc.
 *
 * @param {string} error - Erro ou mensagem
 * @returns {string} HTML do erro
 *
 * @example
 * // Renderizar erro
 * const errorHTML: string = renderError('Não foi possível salvar');
 * // Retorna: <p style="color:#a04040">✗ Não foi possível salvar</p>
 */
export function renderError(error: string): string {
    return `<p style="color:#a04040;margin:0 0 6px">✗ ${error}</p>`;
}

/**
 * @function renderProgressBar
 * @description Renderizar barra de progresso
 * @version 1.0.0
 * @param {number} value - Value (0-100)
 * @param {string} [color='#4a4'] - Color da barra
 * @param {string} [label] - Rótulo opcional
 * @returns {string} HTML da barra de progresso
 *
 * @description Renderizar barra de progresso.
 - Retorna <i> element with width baseada no value (0-100)
 - Usado para: fome/sede do cavalo, tanque de água, well progress, etc.
 *
 * @param {number} value - Value (0-100)
 * @param {string} [color='#4a4'] - Color da barra (padrão: '#4a4')
 * @param {string} [label] - Rótulo opcional a ser exibido ao lado
 * @returns {string} HTML da barra de progresso
 *
 * @example
 * // Renderizar barra de progresso de água
 * const barHTML: string = renderProgressBar(75, '#3a90d5', '75% água');
 */
export function renderProgressBar(value: number, color: string = '#4a4', label: string = ''): string {
    const clampedValue: number = Math.max(0, Math.min(100, value));
    return `
        <div style="max-width:none">
            <i style="width:${clampedValue}%;background:${color}"></i>
        </div>
        ${label ? `<span>${label}</span>` : ''}
    `;
}

/**
 * @function renderCard
 * @description Renderizar card genérico
 * @version 1.0.0
 * @param {string} title - Título do card
 * @param {string} content - Conteúdo do card
 * @param {string} [buttons='<button data-a="close">Voltar</button>'] - Botões do card
 * @returns {string} HTML do card
 *
 * @description Renderizar card genérico.
 - Cria um <section class="card"> com título, conteúdo e botões
 - Útil para mensagens de aviso, confirmação, etc.
 *
 * @param {string} title - Título do card
 * @param {string} content - Conteúdo do card
 * @param {string} [buttons='<button data-a="close">Voltar</button>'] - Botões do card (padrão: fechar)
 * @returns {string} HTML do card
 *
 * @example
 * // Renderizar card de confirmação
 * const cardHTML: string = renderCard('Confirmar', 'Tem certeza que deseja sair?', '<button class="pri">Sim</button><button data-a="close">Não</button>');
 */
export function renderCard(title: string, content: string, buttons: string = '<button data-a="close">Voltar</button>'): string {
    return `
        <section class="card">
            <h2>${title}</h2>
            ${content}
            <div class="btns">
                ${buttons}
            </div>
        </section>
    `;
}

/**
 * @function initUI
 * @description Inicializar módulo UI - configurar event listeners
 * @version 1.0.0
 * @param {GameState} state - Estado do jogo
 * @param {function} [onEvent] - Callback para eventos
 *
 * @description Inicializar módulo UI - configurar event listeners.
 - Adiciona event listeners para cliques nos botões
 - Handle actions: 'close', 'psel', 'csel', 'lvup', 'make', 'antab', 'dismantle', 'enchant', 'repair'
 - Configura observadores de estado via state.registerObserver()
 *
 * @param {GameState} state - Estado do jogo
 * @param {function} [onEvent] - Callback para eventos (opcional)
 *
 * @example
 * // Inicializar UI com handler de eventos
 * UIModule.initUI(gameState, (event) => {
 *   console.log('Evento:', event.type, event.data);
 * });
 */
export function initUI(state: GameState, onEvent?: (event: GameEvent) => void): void {
    // Configurar observador de eventos
    state.registerObserver?.((event: any) => {
        if (onEvent) onEvent(event);
    });

    // Event listeners para botões de close
    document.addEventListener('click', (e: MouseEvent) => {
        const target: HTMLElement = e.target as HTMLElement;
        const action: string | null = target.dataset?.a;

        if (!action) return;

        // Fechar modal
        if (action === 'close') {
            const modal: HTMLElement | null = $('#modal');
            if (modal) modal.style.display = 'none';
            return;
        }

        // Lógica específica por ação
        handleAction(action, target, state);
    });
}

/**
 * @function handleAction
 * @description Lidar com ação de evento
 * @version 1.0.0
 * @param {string} action - Código da ação (data-a attribute)
 * @param {HTMLElement} target - Elemento clicado
 * @param {GameState} state - Estado do jogo
 *
 * @description Lidar com ação de evento do UI.
 - Processa todos os codes 'data-a' dos botões da interface
 - Switch statement com cases para cada tipo de ação
 - Chama funções dos outros módulos (state, inventory, attributes, combat)
 *
 * @param {string} action - Código da ação
 * @param {HTMLElement} target - Elemento clicado
 * @param {GameState} state - Estado do jogo
 *
 * @see {@link handleAction} - A função que processa cada tipo de ação
 *
 * @returns {void}
 *
 * @example
 * // O sistema processa automaticamente quando um botão é clicado
 * // O evento 'data-a="attack"' triggeria o case 'attack' abaixo
 */
function handleAction(action: string, target: HTMLElement, state: GameState): void {
    switch (action) {
        case 'psel': // Inventory slot select
            const slotId: string | null = target.dataset?.v;
            if (slotId) {
                state.PSEL = slotId;
                // Render update would happen here
            }
            break;

        case 'csel': // Chest slot select
            const chestSlotId: string | null = target.dataset?.v;
            if (chestSlotId) {
                state.CSEL = chestSlotId;
            }
            break;

        case 'lvup': // Level up skill
            const lvType: string | null = target?.dataset?.v;
            if (lvType && state.SL) {
                state.SL[lvType] = (state.SL[lvType] || 0) + 1;
                state.saveState?.();
            }
            break;

        case 'make': // Crafting
            const recipeId: string | null = target?.dataset?.v;
            if (recipeId && state.AMAKE) {
                state.AMAKE(recipeId);
            }
            break;

        case 'antab': // Anvil tab switch
            const newTab: string | null = target?.dataset?.v;
            if (newTab && state.ATAB !== newTab) {
                state.ATAB = newTab;
                // Re-render anvil
            }
            break;

        case 'dismantle': // Anvil disassemble
            if (state.AIT) {
                state.ADISMANTLE?.();
            }
            break;

        case 'enchant': // Anvil enchant
            if (state.AIT && state.ASCR) {
                state.AENCHANT?.();
            }
            break;

        case 'repair': // Anvil repair
            if (state.AIT && state.AMAT) {
                state.REPAIR?.();
            }
            break;

        case 'trade': // Open trade window with NPC
            if (state.tradeTarget) {
                state.tradeOpen = true;
            }
            break;

        default:
            // Generic handling
            break;
    }
}

/**
 * @exports
 * @exports GameState
 * @exports GameEvent
 */

// Export all UI functions
export type {
    GameState,
    GameEvent,
};

/**
 * @function renderShopInterface
 * @description Renderizar interface de comércio com NPC
 * @version 1.0.0
 * @param {GameState} state - Estado do jogo
 * @returns {string} HTML da interface de comércio
 *
 * @description Renderizar interface de comércio com NPC.
 - Gera a tela completa de comércio com:
   - Nome do mercador e quadro de diálogo
   - Lista de itens disponíveis para compra (com preços)
   - Lista de itens disponíveis para venda (com preços)
   - Display de ouro do jogador
   - Botões de ação (Comprar, Vender, Fechar)
 - Usa CONFIG.MERCHANTS para definições de mercadoria
 - Usa InventoryModule.getReputation()/setReputation() para sistema de reputação
 - Atualiza HUD quando a transação é completada
 *
 * @param {GameState} state - Estado do jogo
 * @returns {string} HTML da interface de comércio
 *
 * @example
 * // Renderizar interface de comércio
 * const shopHTML: string = UIModule.renderShopInterface(state);
 * // Inserir no modal: document.getElementById('modal').innerHTML = shopHTML
 */
function renderShopInterface(state: GameState): string {
    const merchantId: string = state.tradeTarget || 'villager';
    const merchant: any = CONFIG?.getMerchant?.(merchantId);
    const reputationLevel: number = InventoryModule?.getReputation?.(merchantId) || 0;
    const repMult: number = CONFIG?.getReputationMultiplier?.(merchantId) || 1.0;
    const merchantName: string = merchant ? merchant.name : 'Mercador';

    // Calculate display prices with reputation
    const displayPrices: Record<string, number> = {};
    if (merchant && merchant.pricing) {
        const attrKeys: Array<keyof typeof merchant.pricing> = Object.keys(merchant.pricing);
        for (const key of attrKeys) {
            displayPrices[key] = Math.round(merchant.pricing[key] * repMult);
        }
    }

    // Get player gold
    const playerGold: number = state.coins || 0;

    // Get inventory items for sale
    const inventoryItems: InventoryItem[] = InventoryModule?.listInventory?.() || [];

    // Filter items that can be sold
    const sellableItems: Array<{item: InventoryItem, basePrice: number}> = [];
    for (const item of inventoryItems) {
        if (merchant.pricing && merchant.pricing[item.id] !== undefined) {
            sellableItems.push({
                item,
                basePrice: merchant.pricing[item.id],
            });
        }
    }

    // Build buy list HTML
    let buyListHTML: string = '';
    if (merchant && merchant.stock) {
        const stockItems: Array<{id: string, name: string, price: number, stock: number}> = [];
        for (const [itemId, stockQuantity] of Object.entries(merchant.stock)) {
            const itemPrice: number = displayPrices[itemId] || 0;
            buyListHTML += `
                <div class="mslot" style="width:100%;margin:4px 0;padding:6px;border:1px solid #3a312c;background:#2a211c">
                    <span class="mi">${getItemIcon(itemId)}</span>
                    <span class="dim">${itemId.replace(/_/g, ' ')}</span>
                    <span class="mn">x${stockQuantity} disponível</span>
                    <span class="price">×${itemPrice} ouro</span>
                </div>
            `;
        }
    } else {
        buyListHTML = '<p class="dim">Nenhum item disponível.</p>';
    }

    // Build sell list HTML
    let sellListHTML: string = '';
    if (sellableItems.length > 0) {
        sellListHTML = '<h4>Vender itens</h4>';
        for (const {item, basePrice} of sellableItems) {
            const finalPrice: number = Math.round(basePrice * repMult);
            sellListHTML += `
                <div class="mslot" style="width:100%;margin:4px 0;padding:6px;border:1px solid #3a312c;background:#2a211c">
                    <span class="mi">${getItemIcon(item.id)}</span>
                    <span class="dim">${item.n || item.id}</span>
                    <span class="quantity">x${item.count || 1}</span>
                    <span class="price">vende por ${finalPrice} ouro</span>
                </div>
            `;
        }
    } else {
        sellListHTML = '<p class="dim">Não tem itens vendáveis.</p>';
    }

    // Build reputation display
    const repNames: Record<number, string> = {
        3: 'Excelente (30% desconto)',
        2: 'Boa (20% desconto)',
        1: 'Regular (10% desconto)',
        0: 'Neutral (preço normal)',
        -1: 'Ruim (10% mais caro)',
        -2: 'Ruim (20% mais caro)',
        -3: 'Péssimo (30% mais caro)',
    };
    const repDisplay: string = repNames[reputationLevel] || 'Neutral';

    return `
        <section class="card mcw">
            <h2>Comércio: ${merchantName}</h2>
            <div class="sub">
                <span>Reputação: ${repDisplay}</span>
                <span>Ouro: ${playerGold}</span>
            </div>
            <div class="tabs sub">
                <button class="${merchantId === 'villager' ? 'on' : ''}" data-a="trade" data-v="villager">Vila</button>
                <button class="${merchantId === 'city_trader' ? 'on' : ''}" data-a="trade" data-v="city_trader">Cidade</button>
                <button class="${merchantId === 'dungeon_merchant' ? 'on' : ''}" data-a="trade" data-v="dungeon_merchant">Masmorra</button>
            </div>

            <div class="card-body">
                <div class="row">
                    <div class="col-3">
                        <h5>Comprar</h5>
                        ${buyListHTML}
                    </div>
                    <div class="col-3">
                        <h5>Vender</h5>
                        ${sellListHTML}
                    </div>
                </div>
            </div>

            <div class="btns" style="justify-content:center;">
                <button class="pri" data-a="trade" data-v="close">Fechar</button>
            </div>
        </section>
    `;
}

/**
 * @function handleAction
 * @description Lidar com ação de evento
 * @version 1.0.0
 * @param {string} action - Código da ação (data-a attribute)
 * @param {HTMLElement} target - Elemento clicado
 * @param {GameState} state - Estado do jogo
 *
 * @description Lidar com ação de evento do UI.
 - Processa todos os codes 'data-a' dos botões da interface
 - Novo case 'trade': Alterna a abertura/fechamento da tela de comércio
 - Chama funções dos outros módulos (state, inventory, attributes, combat)
 *
 * @param {string} action - Código da ação
 * @param {HTMLElement} target - Elemento clicado
 * @param {GameState} state - Estado do jogo
 *
 * @see {@link handleAction} - A função que processa cada tipo de ação
 *
 * @returns {void}
 *
 * @returns {void}
 *
 * @example
 * // O sistema processa automaticamente quando um botão é clicado
 * // O evento 'data-a="trade"' triggeria o case 'trade' abaixo
 */
function handleAction(action: string, target: HTMLElement, state: GameState): void {
    switch (action) {
        case 'psel': // Inventory slot select
            const slotId: string | null = target.dataset?.v;
            if (slotId) {
                state.PSEL = slotId;
                // Render update would happen here
            }
            break;

        case 'csel': // Chest slot select
            const chestSlotId: string | null = target.dataset?.v;
            if (chestSlotId) {
                state.CSEL = chestSlotId;
            }
            break;

        case 'lvup': // Level up skill
            const lvType: string | null = target?.dataset?.v;
            if (lvType && state.SL) {
                state.SL[lvType] = (state.SL[lvType] || 0) + 1;
                state.saveState?.();
            }
            break;

        case 'make': // Crafting
            const recipeId: string | null = target?.dataset?.v;
            if (recipeId && state.AMAKE) {
                state.AMAKE(recipeId);
            }
            break;

        case 'antab': // Anvil tab switch
            const newTab: string | null = target?.dataset?.v;
            if (newTab && state.ATAB !== newTab) {
                state.ATAB = newTab;
                // Re-render anvil
            }
            break;

        case 'dismantle': // Anvil disassemble
            if (state.AIT) {
                state.ADISMANTLE?.();
            }
            break;

        case 'enchant': // Anvil enchant
            if (state.AIT && state.ASCR) {
                state.AENCHANT?.();
            }
            break;

        case 'repair': // Anvil repair
            if (state.AIT && state.AMAT) {
                state.REPAIR?.();
            }
            break;

        case 'trade': // Open/close trade window
            state.tradeOpen = !state.tradeOpen;
            break;

        default:
            // Generic handling
            break;
    }
}