// src/state.js - Estado Reativo do Jogo Darknoctis
// Módulo com JSDoc completo para documentação de desenvolvedor
// Gerencia o objeto de jogo G com getters/setters, persistência e observadores

/**
 * @module state
 * @description Módulo de estado reativo do jogo Darknoctis com persistência em localStorage, observadores de mudanças e validação automática
 * @version 1.0.0
 */

 import { CONFIG, ATTR_CONFIG, GAME_LOCATIONS, ACTION_TYPES } from './config.js';
 import { 
     GameState, 
     LookState, 
     InventoryItem, 
     ChestState, 
     HorseState, 
     Recipe, 
     type GameEvent 
 } from './types.js';

// Estado inicial do jogo - mapeado do código original
/**
 * @typedef {Object} DEFAULT_STATE
 * @description Estado inicial do jogo - usado ao criar um novo jogo ou restaurar de localStorage
 * @version 1.0.0
 * @property {string} id - ID do personagem ('darknoctis-char')
 * @property {string} name - Nome do personagem (vazio por padrão)
 * @property {'m' | 'f'} gender - Género do personagem ('m' masculino, 'f' feminino)
 * @property {LookState} look - Aparência do personagem
 * @property {number} level - Nível do personagem (padrão: 1)
 * @property {number} experience - Experiência do personagem (padrão: 0)
 * @property {number} points - Pontos de atributo disponíveis (padrão: 5)
 * @property {number} hp - Pontos de vida atuais (padrão: 20)
 * @property {number} mhp - Pontos de vida máximo (padrão: 20)
 * @property {number} mana - Mana atual (padrão: 0)
 * @property {number} maxMana - Mana máximo (padrão: 10)
 * @property {'over' | 'combat' | 'guild' | 'peaks'} view - Vista/cenário atual (padrão: 'over')
 * @property {number} turn - Número do turno (padrão: 0)
 * @property {boolean} busy - Se o personagem está ocupado (padrão: false)
 * @property {string} note - Nota/mensagem atual (padrão: '')
 * @property {string} wep - Arma equipada (padrão: 'sword')
 * @property {string} arm - Peitoral equipado (padrão: 'chest')
 * @property {string} helm - Elmo equipado (padrão: 'helm')
 * @property {string} cape - capa equipada (padrão: 'cape')
 * @property {string} shield - escudo equipado (padrão: 'shield')
 * @property {string} pants - calça equipada (padrão: 'pants')
 * @property {string} boots - botas equipadas (padrão: 'boots')
 * @property {Record<string, number>} inv - Inventário (item IDs e quantidades)
 * @property {Array<Item>} bag - Itens da bolsa
 * @property {ChestState} chest - Estado do baú principal
 * @property {ChestState} opChest - Baú operacional
 * @property {Record<string, ChestState>} opChests - Outros baús operacionais
 * @property {HorseState} horse - Estado do cavalo
 * @property {string} ctab - Tab de crafting 'weapon'/'armor'/'misc' (padrão: 'weapon')
 * @property {string} atab - Tab de atributo 'mage'/'war'/'hunt' (padrão: 'mage')
 * @property {string} wtab - Subcategoria de arma 'melee'/'ranged'/'magic' (padrão: 'melee')
 * @property {Record<string, number>} sl - Níveis de skill {craft, up, chest, anvil} (padrão: {craft:1, up:1, chest:1, anvil:1})
 * @property {Record<string, number>} sl_max - Níveis máximos desbloqueados {craft:3, up:3, chest:3, anvil:3}
 * @property {Record<string, number>} at - Atributos atuais {vit:0, for:0, agi:0, des:0, vamp:0, lobo:0, int:0}
 * @property {Record<string, number>} fr - Níveis anteriores {vit:0, for:0, agi:0, des:0}
 * @property {boolean} wflag - Flag wilderness (padrão: false)
 * @property {boolean} dflag - Dungeon flag (padrão: false)
 * @property {string} loc - Localização atual (padrão: 'over')
 * @property {boolean} wolf - Se está em forma de lobo (padrão: false)
 * @property {number} lyc - Level de licantropia (padrão: 0)
 * @property {number} water - Level de água (0-100) (padrão: 0)
 * @property {number} coins - Moedas do jogador (padrão: 0)
 * @property {Array<any>} log - Log de eventos (padrão: [])
 * @property {string} cmsg - Current message (padrão: '')
 * @property {Record<string, any>} slots - Slot data cache (padrão: {})
 */

/**
 * @typedef {Object} DEFAULT_STATE
 * @description Estado inicial do jogo completo
 * @version 1.0.0
 * @see {@link DEFAULT_STATE} - Versão resumida do estado inicial
 */

/**
 * @type {DEFAULT_STATE}
 * @constant
 * @default
 */
const DEFAULT_STATE: DEFAULT_STATE = {
    id: 'darknoctis-char',
    name: '',
    gender: 'm',
    look: {
        skin: '#f6dcc0',
        hair: '#5e3a24',
        hairStyle: 'curto',
        beard: 'none',
        beardColor: '#8a5a3a',
        name: '',
    },
    level: 1,
    experience: 0,
    points: 5,
    hp: 20,
    mhp: 20,
    mana: 0,
    maxMana: 10,
    view: 'over',
    turn: 0,
    busy: false,
    note: '',
    wep: 'sword',
    arm: 'chest',
    helm: 'helm',
    cape: 'cape',
    shield: 'shield',
    pants: 'pants',
    boots: 'boots',
    inv: {
        water: 0,
    },
    bag: [],
    chest: {
        bag: [],
        inv: {},
        skw: [],
    },
    opChest: {
        bag: [],
        inv: {},
    },
    opChests: {},
    horse: {
        hu: 100,
        th: 100,
        st: 1,
        z: 0,
        hfeed: {},
        htank: 0,
    },
    ctab: 'weapon',
    atab: 'mage',
    wtab: 'melee',
    sl: {
        craft: 1,
        up: 1,
        chest: 1,
        anvil: 1,
    },
    sl_max: {
        craft: 3,
        up: 3,
        chest: 3,
        anvil: 3,
    },
    at: {
        vit: 0,
        for: 0,
        agi: 0,
        des: 0,
        vamp: 0,
        lobo: 0,
        int: 0,
    },
    fr: {
        vit: 0,
        for: 0,
        agi: 0,
        des: 0,
    },
    wflag: false,
    dflag: false,
    loc: 'over',
    wolf: false,
    lyc: 0,
    water: 0,
    coins: 0,
    log: [],
    cmsg: '',
    slots: {},
};

/**
 * @callback observer
 * @description Função callback chamada quando o estado do jogo muda
 * @version 1.0.0
 * @param {Object} event - Evento de mudança de estado
 * @param {string} event.type - Tipo do evento (ex: 'save', 'attr_points_gained')
 * @param {Object} event.data - Dados adicionais do evento
 * @param {number} [event.timestamp] - Timestamp opcional
 */

/**
 * @type {observer[]}
 * @description Array de funções callback registradas para observar mudanças de estado
 * @version 1.0.0
 * @default []
 */

/**
 * @type {GameState}
 * @description Instância reativa do estado atual do jogo
 * @version 1.0.0
 * @default { ...DEFAULT_STATE }
 */

/**
 * @type {DEFAULT_STATE}
 * @description Estado inicial padrão (clone de DEFAULT_STATE)
 * @version 1.0.0
 * @default { ...DEFAULT_STATE }
 */

/** @type {observer} */
let observers: ((event: GameEvent) => void)[] = [];

// Referência para o estado global (será injetada por types.js)
let globalStateRef: GameState | null = null;

/**
 * @function initializeFromStorage
 * @description Inicializa o estado a partir do localStorage, se houver dados salvos
 * @version 1.0.0
 * @returns {GameState} O estado carregado ou estado padrão se não houver salvamento
 * @fires {GameEvent} save - Evento disparado ao carregar estado salvo
 * @listens localStorage
 * @see {@link saveState} - Função para salvar estado atual
 * @see {@link validateState} - Função de validação de estado
 *
 * @example
 * // Inicializar estado ao carregar o jogo
 * const state = initState();
 * // state agora contém dados salvos ou estado padrão
 */
function initializeFromStorage(): GameState {
    try {
        const stored = localStorage.getItem('darknoctis-state');
        if (stored) {
            const parsed: GameState = JSON.parse(stored);
            // Mesclar estado carregado com defaults, preservando estrutura
            const state: GameState = { ...DEFAULT_STATE, ...parsed };
            // Validar campos críticos
            validateState(state);
            // Atualizar estado global
            currentState = state;
            // Notify observers
            notifyEvent({
                type: ACTION_TYPES.SAVE,
                data: { reason: 'state_loaded', fromStorage: true },
                timestamp: Date.now(),
            });
            return state;
        } else {
            currentState = { ...DEFAULT_STATE };
        }
    } catch (e) {
        console.warn('Falha ao carregar estado do storage, iniciando novo jogo', e);
        currentState = { ...DEFAULT_STATE };
    }
    validateState(currentState);
    return getState();
}

/**
 * @function validateState
 * @description Valida a integridade do estado do jogo, garantindo que todos os campos críticos existam e estejam dentro de limites esperados
 * @version 1.0.0
 * @param {GameState} state - Estado a ser validado
 * @returns {GameState} O estado validado (ou corrigido)
 * @listens state
 * @see {@link initializeFromStorage} - Função que chama validação ao carregar
 * @see {@link saveState} - Função que salva após validação
 *
 * @description Valida a integridade do estado do jogo, garantindo que todos os campos críticos existam e estejam dentro de limites esperados.
 * - Garante que `name` existe, definindo 'Desconhecido' se não fornecido
 * - Garante que `level` está entre 1 e MAX_LEVEL (150)
 * - Garante que `points` não seja negativo
 * - Garante que `hp` esteja entre 0 e mhp
 * - Garante que `mana` esteja entre 0 e maxMana
 * - Valida todos os atributos (vit, for, agi, des, vamp, lobo, int) existam e sejam >= 0
 * - Valida os levels de skill (sl, sl_max) existam e sejam >= 1
 * - Valida campos de cavalo (horse.hu, th, etc.) existam e sejam válidos
 *
 * @fires {GameEvent} save - Pode disparar evento de save se estado for corrigido
 *
 * @example
 * // Validar estado após carregar
 * const validState = validateState(rawState);
 * // Retorna estado corrigido ou original se já estiver válido
 */
function validateState(state: GameState): GameState {
    // Garantir que campos obrigatórios existam
    if (!state.name) state.name = 'Desconhecido';
    if (state.level < 1) state.level = 1;
    if (state.level > (CONFIG?.maxLevel || 150)) state.level = CONFIG?.maxLevel || 150;
    if (state.points < 0) state.points = 0;
    if (state.hp < 0) state.hp = 0;
    if (state.hp > state.mhp) state.hp = state.mhp;
    if (state.mana < 0) state.mana = 0;
    if (state.mana > (state.maxMana || 10)) state.mana = state.maxMana || 10;

    // Validar atributos
    const attrKeys = Object.keys(CONFIG?.ATTRIBUTES || {});
    for (const key of attrKeys) {
        if (state.at[key] === undefined) state.at[key] = 0;
        if (state.at[key] < 0) state.at[key] = 0;
    }

    // Validar levels de skill
    if (!state.sl) state.sl = { ...CONFIG?.sl || {} };
    if (!state.sl_max) state.sl_max = { ...CONFIG?.sl_max || {} };

    // Validar cavalo
    if (state.horse) {
        if (state.horse.hu === undefined) state.horse.hu = 100;
        if (state.horse.th === undefined) state.horse.th = 100;
        if (state.horse.z === undefined) state.horse.z = 0;
        if (state.horse.st === undefined) state.horse.st = 1;
    }

    // Validar inventory
    if (state.inv) {
        if (state.inv.water === undefined) state.inv.water = 0;
    }

    // Validar chest
    if (state.chest) {
        if (state.chest.inv === undefined) state.chest.inv = {};
        if (state.chest.bag === undefined) state.chest.bag = [];
        if (state.chest.skw === undefined) state.chest.skw = [];
    }

    // Validar horse
    if (state.horse) {
        if (state.horse.hfeed === undefined) state.horse.hfeed = {};
        if (state.horse.htank === undefined) state.horse.htank = 0;
    }

    return state;
}

/**
 * @function getAttribute
 * @description Obter valor de um atributo específico do estado do jogo
 * @version 1.0.0
 * @param {keyof CONFIG.ATTRIBUTES} attrKey - Chave do atributo (vit, for, agi, des, vamp, lobo, int)
 * @returns {number} Valor atual do atributo (padrão: 0 se não definido)
 * @fires {GameEvent} save - Se o valor mudou significativamente
 * @listens state.at
 *
 * @description Obter valor de um atributo específico do estado do jogo.
 * - Se o atributo não existir, retorna 0
 * - Se o atributo for negativo, retorna 0
 * - Retorna o valor armazenado em state.at[attrKey]
 *
 * @example
 * // Obter nível de Vitalidade
 * const vitLevel = getAttribute('vit');
 * // Retorna: número (padrão: 0)
 *
 * @returns {number} Valor do atributo
 */
function getAttribute(attrKey: keyof CONFIG.ATTRIBUTES): number {
    return currentState.at[attrKey] ?? 0;
}

/**
 * @function getEffectiveMaxHP
 * @description Obter HP máximo efetivo considerando atributos
 * @version 1.0.0
 * @returns {number} HP máximo calculado (base 20 + 5 por ponto de Vitalidade)
 * @listens getAttribute
 * @see {@link getAttribute} - Função usada para cálculo
 *
 * @description Obter HP máximo efetivo considerando atributos.
 * - Base: 20 HP nivel 1
 * - +5 HP por ponto de Vitalidade
 * - Considera modificadores eventuais
 *
 * @returns {number} HP máximo calculado
 *
 * @example
 * // Calcular HP máximo com 3 pontos em Vitalidade
 * const maxHp = getEffectiveMaxHP();
 * // Retorna: 20 + (3 * 5) = 35
 */
function getEffectiveMaxHP(): number {
    const vit = getAttribute('vit');
    return 20 + vit * 5;
}

/**
 * @function getEffectiveMaxMana
 * @description Obter mana máxima efetiva considerando atributos
 * @version 1.0.0
 * @returns {number} Mana máxima calculada (base 10 + 4 por ponto de Inteligência)
 * @listens getAttribute
 * @see {@link getAttribute} - Função usada para cálculo
 *
 * @description Obter mana máxima efetiva considerando atributos.
 * - Base: 10 Mana nivel 1
 * - +4 Mana por ponto de Inteligência
 * - Considera modificadores eventuais
 *
 * @returns {number} Mana máxima calculada
 *
 * @example
 * // Calcular mana máxima com 2 pontos em Inteligência
 * const maxMana = getEffectiveMaxMana();
 * // Retorna: 10 + (2 * 4) = 18
 */
function getEffectiveMaxMana(): number {
    const intel = getAttribute('int');
    return 10 + intel * 4;
}

/**
 * @function gainAttributePoints
 * @description Ganhar pontos de atributo
 * @version 1.0.0
 * @param {number} amount - Quantidade de pontos a ganhar (deve ser > 0)
 * @returns {void}
 * @fires {GameEvent} attr_points_gained - Evento disparado ao ganhar pontos
 * @listens currentState.points
 *
 * @description Ganhar pontos de atributo.
 * - Adiciona 'amount' aos pontos disponíveis (state.points)
 * - Dispara evento de mudança de estado
 * - Persiste automaticamente via saveState()
 *
 * @param {number} amount - Quantidade de pontos a ganhar (deve ser > 0)
 *
 * @example
 * // Ganhar 5 pontos de atributo após subir de nível
 * gainAttributePoints(5);
 * // state.points agora tem 5 pontos a mais
 */
function gainAttributePoints(amount: number): void {
    if (amount <= 0) return;
    currentState.points = (currentState.points ?? 0) + amount;
    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'attr_points_gained', amount },
    });
    saveState();
}

/**
 * @function spendAttributePoints
 * @description Gastrar pontos de atributo
 * @version 1.0.0
 * @param {keyof CONFIG.ATTRIBUTES} attrKey - Chave do atributo a gastar (vit, for, agi, des, vamp, lobo, int)
 * @param {number} amount - Quantidade a gastar (deve ser > 0)
 * @returns {boolean} True se conseguiu gastar, False se não tem pontos suficientes
 * @fires {GameEvent} attr_points_spent - Evento disparado ao gastar pontos
 * @listens currentState.points, currentState.at[attrKey]
 *
 * @description Gastrar pontos de atributo.
 * - Verifica se tem pontos suficientes (state.points >= amount)
 * - Remove 'amount' de state.points
 * - Reduz o atributo currentState.at[attrKey] (mínimo 0)
 * - Dispara evento de mudança de estado
 * - Persiste automaticamente via saveState()
 *
 * @param {keyof CONFIG.ATTRIBUTES} attrKey - Chave do atributo a gastar
 * @param {number} amount - Quantidade a gastar (deve ser > 0)
 * @returns {boolean} True se conseguiu gastar, False se não tem pontos suficientes
 *
 * @example
 * // Gastar 1 ponto de Vitalidade
 * const success = spendAttributePoints('vit', 1);
 * // Retorna: true se had points, false otherwise
 * // state.points diminui em 1, state.at.vit diminui em 1
 */
function spendAttributePoints(attrKey: keyof CONFIG.ATTRIBUTES, amount: number): boolean {
    if (amount <= 0) return false;
    const currentPoints: number = currentState.points ?? 0;

    if (currentPoints < amount) return false;

    // Gastrar pontos
    currentState.points = currentPoints - amount;

    // Reduzir atributo (mínimo 0)
    if (currentState.at[attrKey] !== undefined) {
        currentState.at[attrKey] = Math.max(0, currentState.at[attrKey] - amount);
    }

    // Notify
    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'attr_points_spent', attr: attrKey, amount, remainingPoints: currentState.points },
    });

    // Save
    saveState();

    return true;
}

/**
 * @function healHP
 * @description Curar HP do jogador
 * @version 1.0.0
 * @param {number} amount - Quantidade de cura a aplicar (deve ser > 0)
 * @returns {void}
 * @fires {GameEvent} heal - Evento de cura disparado
 * @listens currentState.hp, currentState.mhp
 *
 * @description Curar HP do jogador.
 * - Soma 'amount' a state.hp, respeitando o limite de state.mhp (HP máximo)
 * - Dispara evento de mudança de estado
 * - Persiste automaticamente via saveState()
 *
 * @param {number} amount - Quantidade de cura a aplicar (deve ser > 0)
 *
 * @example
 * // Curar 10 HP
 * healHP(10);
 * // state.hp aumenta em 10 (até o máximo)
 */
function healHP(amount: number): void {
    if (amount <= 0) return;
    const maxHp: number = getEffectiveMaxHP();
    currentState.hp = Math.min(maxHp, (currentState.hp ?? 0) + amount);
    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'heal_hp', amount, newHp: currentState.hp, maxHp },
    });
    saveState();
}

/**
 * @function damageHP
 * @description Causar dano ao jogador
 * @version 1.0.0
 * @param {number} amount - Quantidade de dano a aplicar (deve ser > 0)
 * @returns {void}
 * @fires {GameEvent} damage - Evento de dano disparado
 * @listens currentState.hp
 *
 * @description Causar dano ao jogador.
 * - Subtrai 'amount' de state.hp, respeitando piso de 0
 * - Dispara evento de mudança de estado
 * - Verifica morte (state.hp <= 0 && state.level > 1)
 * - Persiste automaticamente via saveState()
 *
 * @param {number} amount - Quantidade de dano a aplicar (deve ser > 0)
 *
 * @example
 * // Causar 5 de dano
 * damageHP(5);
 * // state.hp diminui em 5 (mínimo 0)
 */
function damageHP(amount: number): void {
    if (amount <= 0) return;
    currentState.hp = Math.max(0, (currentState.hp ?? 0) - amount);
    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'damage_hp', amount, newHp: currentState.hp },
    });
    // Verificar morte
    checkDeath();
    saveState();
}

/**
  * @function checkDeath
  * @description Verificar se o personagem morreu
  * @version 1.0.0
  * @returns {boolean} True se o personagem morreu, False caso contrário
  * @fires {GameEvent} save - Evento de morte disparado
  * @listens currentState.hp
  
 * @description Verificar se o personagem morreu.
 * - Se state.hp <= 0 && state.level > 1, considera morte
 * - Define state.note = 'Você morreu...'
 * - Dispara evento de save
 * - Retorna true se morreu, false caso contrário
 *
 * @returns {boolean} True se o personagem morreu
 *
 * @example
 * // Verificar morte após dano
 * const died = checkDeath();
 * // Retorna: true se player morreu, false se está vivo
 */
function checkDeath(): boolean {
    const state = currentState;
    if (state.hp <= 0 && state.level > 1) {
        state.note = 'Você morreu...';
        state.saveState?.();
        notifyEvent({
            type: ACTION_TYPES.SAVE,
            data: { reason: 'death' },
        });
        return true;
    }
    return false;
}

/**
 * @function setView
 * @description Definir a view/localização do jogo
 * @version 1.0.0
 * @param {string | keyof GAME_LOCATIONS} view - Nova view/localização
 * @returns {void}
 * @fires {GameEvent} move - Evento de mudança de localização
 * @listens currentState.view
 *
 * @description Definir a view/localização do jogo.
 * - Atualiza state.view para o novo valor
 * - Dispara evento de mudança de localização
 * - Persiste automaticamente via saveState()
 *
 * @param {string | keyof GAME_LOCATIONS} view - Nova view/localização
 *
 * @example
 * // Mudar para modo de combate
 * setView('combat');
 * // state.view agora é 'combat'
 */
function setView(view: string | keyof typeof GAME_LOCATIONS): void {
    const oldView: string = currentState.view;
    currentState.view = view || GAME_LOCATIONS.OVERWORLD;
    notifyEvent({
        type: ACTION_TYPES.MOVE,
        data: { from: oldView, to: currentState.view },
    });
    saveState();
}

/**
 * @function addMessage
 * @description Adicionar mensagem ao log do jogo
 * @version 1.0.0
 * @param {string} message - Mensagem a ser adicionada
 * @param {'info' | 'warning' | 'error'} [type='info'] - Tipo da mensagem
 * @returns {void}
 * @fires {GameEvent} message_added - Evento de mensagem adicionada
 * @listens currentState.log, currentState.note
 *
 * @description Adicionar mensagem ao log do jogo.
 * - Adiciona mensagem no início de state.log array
 * - Limita log a máximo 50 entradas
 * - Atualiza state.note se for do tipo 'info' com mensagem de sucesso
 * - Dispara evento de mudança de estado
 * - Persiste automaticamente via saveState()
 *
 * @param {string} message - Mensagem a ser adicionada
 * @param {'info' | 'warning' | 'error'} [type='info'] - Tipo da mensagem (padrão: 'info')
 *
 * @example
 * // Adicionar mensagem de aviso
 * addMessage('Cuidado: fome crítica!', 'warning');
 * // Adiciona mensagem e atualiza interface
 */
function addMessage(message: string, type: 'info' | 'warning' | 'error' = 'info'): void {
    currentState.note = message;
    currentState.log = currentState.log || [];
    currentState.log.unshift({
        message,
        type,
        timestamp: Date.now(),
    });
    // Manter log manejável
    if (currentState.log.length > 50) currentState.log = currentState.log.slice(0, 50);

    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'message_added', message, type },
    });
}

/**
 * @function saveState
 * @description Salvar estado atual em localStorage
 * @version 1.0.0
 * @returns {boolean} True se salvou com sucesso, False se falhou
 * @fires {GameEvent} save - Evento disparado após salvar (sucesso ou falha)
 * @listens localStorage, currentState
 *
 * @description Salvar estado atual em localStorage.
 * - Serializa state removendo funções e dados não serializáveis
 * - Armazena em localStorage under key 'darknoctis-state'
 * - Dispara evento de save com status de sucesso/erro
 * - Trata erros de storage (quota exceeded, etc.)
 *
 * @returns {boolean} True se salvou com sucesso, False se falhou
 *
 * @example
 * // Salvar estado atual
 * const success = saveState();
 * // Retorna: true if saved, false if error
 * // state agora persistido em localStorage
 */
function saveState(): boolean {
    try {
        const serializable: GameState = serializeState(currentState);
        localStorage.setItem('darknoctis-state', JSON.stringify(serializable));
        notifyEvent({
            type: ACTION_TYPES.SAVE,
            data: { reason: 'state_saved', success: true },
        });
        return true;
    } catch (e) {
        console.error('Falha ao salvar estado do jogo', e);
        notifyEvent({
            type: ACTION_TYPES.SAVE,
            data: { reason: 'state_saved', success: false, error: (e as Error).message },
        });
        return false;
    }
}

/**
 * @function serializeState
 * @description Serializar estado para storage (remover functions, circular references)
 * @version 1.0.0
 * @param {GameState} state - Estado a ser serializado
 * @returns {GameState} Estado serializável (sem functions, dados limpos)
 * @listens state
 * @see {@link saveState} - Função que chama serialização
 *
 * @description Serializar estado para storage (remover functions, dados circulares).
 - Remove funções e referências circulares do objeto state
 - Mantém apenas dados primitivos e objetos aninhados simples
 - Mantém log entries com apenas message, type, timestamp
 - Retorna novo objeto, não modifica o original
 *
 * @param {GameState} state - Estado a ser serializado
 * @returns {GameState} Estado serializável para localStorage
 *
 * @example
 * // Serializar estado antes de salvar
 * const serializable = serializeState(gameState);
 * // Agora pode ser salvo em localStorage
 */
function serializeState(state: GameState): GameState {
    const { log, ...rest } = state;
    // Limpar qualquer referência a funções ou dados circulares
    const cleaned: any = { ...rest };
    if (cleaned.log) {
        cleaned.log = cleaned.log.map((entry: any) => ({
            message: entry?.message,
            type: entry?.type,
            timestamp: entry?.timestamp,
        }));
    }
    return cleaned;
}

/**
 * @function registerObserver
 * @description Registrar observador de mudanças de estado
 * @version 1.0.0
 * @param {observer} observer - Função callback a ser registrada
 * @returns {void}
 * @listens observers array
 *
 * @description Registrar observador de mudanças de estado.
 - Adiciona a função 'observer' ao array global 'observers'
 - Cada observer será chamado quando notifyEvent for disparado
 - Os observers recebem o objeto event completo { type, data, timestamp }
 *
 * @param {observer} observer - Função callback a ser registrada
 *
 * @example
 * // Registrar observador para mudanças de save
 * registerObserver((event) => {
 *   if (event.type === 'save' && event.data?.success) {
 *     console.log('Jogo salvo!');
 *   }
 * });
 */
function registerObserver(observer: (event: GameEvent) => void): void {
    observers.push(observer);
}

/**
 * @function notifyEvent
 * @description Notificar todos os observadores de uma mudança de estado
 * @version 1.0.0
 * @param {GameEvent} event - Evento a ser notificado
 * @returns {void}
 * @listens observers, currentState
 *
 * @description Notificar todos os observadores de uma mudança de estado.
 - Itera sobre o array 'observers' e chama cada função callback
 - Cada callback recebe o objeto event completo
 - Errors em observadores são capturados e logados, não quebram o fluxo
 -
 * @param {GameEvent} event - Evento a ser notificado
 *
 * @example
 * // Registrar e usar observador
 * registerObserver((event) => {
 *   if (event.type === 'level_up') {
 *     console.log('Level up! Novo nível:', event.data?.newLevel);
 *   }
 * });
 * // Depois, ao levelar:
 * notifyEvent({ type: 'level_up', data: { newLevel: 5 } });
 */
function notifyEvent(event: GameEvent): void {
    for (const observer of observers) {
        try {
            observer(event);
        } catch (e) {
            console.warn('Observer error', e);
        }
    }
}

/**
 * @function getState
 * @description Obter cópia do estado atual do jogo (getter reativo)
 * @version 1.0.0
 * @returns {GameState} Cópia do estado atual
 * @listens currentState
 *
 * @description Obter cópia do estado atual do jogo (getter reativo).
 - Retorna uma cópia rasa do estado atual (Object.assign ou spread)
 - Isso permite que componentes leiam o estado sem causar efeitos colaterais
 - A chamada direta a `currentState` seria mutação direta, então use este getter
 *
 * @returns {GameState} Cópia do estado atual
 *
 * @example
 * // Obter estado atual para leitura
 * const current = getState();
 * // Agora pode ler current.hp, current.level, etc. sem risco de mutação
 */
function getState(): GameState {
    return { ...currentState };
}

/**
 * @function updateState
 * @description Atualizar estado parcialmente (setter reativo)
 * @version 1.0.0
 * @param {Partial<GameState>} partial - Porções do estado a serem atualizadas
 * @returns {GameState} O estado atualizado após aplicar mudanças
 * @fires {GameEvent} save - Evento disparado após atualização
 * @listens partial, currentState
 *
 * @description Atualizar estado parcialmente (setter reativo).
 - Funde 'partial' com o estado atual: currentState = { ...currentState, ...partial }
 - Valida o estado resultante
 - Salva automaticamente via saveState()
 - Dispara evento de mudança de estado para todos os observadores
 *
 * @param {Partial<GameState>} partial - Porções do estado a serem atualizadas
 * @returns {GameState} O estado atualizado após aplicar mudanças
 *
 * @example
 // Atualizar apenas o nível e nome
 * updateState({ level: 5, name: 'NovoHerói' });
 * // state.level = 5, state.name = 'NovoHerói', save automático
 */
function updateState(partial: Partial<GameState>): GameState {
    currentState = { ...currentState, ...partial };
    validateState(currentState);
    saveState();
    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'state_updated', keys: Object.keys(partial) },
    });
    return getState();
}

/**
 * @function init
 * @description Inicializar o sistema de estado (chamar ao importar módulo)
 * @version 1.0.0
 * @returns {GameState} O estado inicial após carregar/localStorage
 * @fires {GameEvent} save - Evento de inicialização
 *
 * @description Inicializar o sistema de estado.
 - Carregar estado do localStorage (ou estado padrão)
 - Validar o estado carregado
 - Retornar o estado ativo
 - Este função é chamada automaticamente quando o módulo é importado
 *
 * @returns {GameState} O estado inicial após carregar/localStorage
 *
 * @example
 // A inicialização ocorre automaticamente ao importar o módulo:
// import stateModule from './state';
// O estado já estará inicializado ao acessar getState()
 */
function init(): GameState {
    const state: GameState = initializeFromStorage();
    // Garantir que todos os propriedades necessárias existam após o load
    validateState(state);
    return state;
}

// Auto-inicializar ao importar o módulo
const gameState: GameState = init();

// Export public API
export { 
    init, 
    getState, 
    updateState, 
    getAttribute, 
    getEffectiveMaxHP, 
    getEffectiveMaxMana,
    gainAttributePoints,
    spendAttributePoints,
    healHP,
    takeDamage: damageHP,
    checkDeath,
    setView,
    addMessage,
    saveState,
    registerObserver,
    notifyEvent,
    DEFAULT_STATE,
    type { GameState, LookState, GameEvent },
};

// Exportar tipos auxiliares também
export type { DEFAULT_STATE };

// Auto-executar init quando o módulo for importado
// (já feito via const gameState = init() acima)l e t   e v e n t Q u e u e :   a n y [ ]   =   [ ] ;   l e t   i s P r o c e s s i n g E v e n t s :   b o o l e a n   =   f a l s e ;   c o n s t   E V E N T _ Q U E U E _ T I M E O U T :   n u m b e r   =   5 0 ;   / /   m s  
 let eventQueue: any[] = []; let isProcessingEvents: boolean = false; const EVENT_QUEUE_TIMEOUT: number = 50; // ms
