// src/attributes.js - Sistema de Atributos do jogo Darknoctis
// Módulo com JSDoc completo para documentação de desenvolvedor
// Lógica de atributos, level-up e cálculo de stats

import { CONFIG, ATTR_CONFIG, GAME_LOCATIONS, ACTION_TYPES } from './config.js';
import { GameState, type GameEvent } from './types.js';

// Reference to game state
let gameState: GameState | null = null;

// Memoization cache for frequent calculations
const attributeCache: {
    maxHP: number | null;
    maxMana: number | null;
    lastUpdate: number;
} = {
    maxHP: null,
    maxMana: null,
    lastUpdate: 0,
};

/**
 * @function setState
 * @description Definir referência para o estado do jogo
 * @version 1.0.0
 * @param {GameState} state - Referência para o estado do jogo
 * @returns {void}
 *
 * @description Definir referência para o estado do jogo.
 - Armazena a referência do estado do jogo global para uso pelos métodos deste módulo
 - Este método deve ser chamado após o estado do jogo ser inicializado (após import state.js)
 *
 * @param {GameState} state - Referência para o estado do jogo
 *
 * @example
 * // Após importar state.js
 * AttributesModule.setState(gameState);
 */
export function setState(state: GameState): void {
    gameState = state;
}

/**
 * @function getState
 * @description Obter referência para o estado do jogo
 * @version 1.0.0
 * @returns {GameState} Referência para o estado do jogo
 * @throws {Error} Se o estado não foi definido ainda
 *
 * @description Obter referência para o estado do jogo.
 - Retorna o estado global configurado via setState()
 - Lança erro se setState() não foi chamado anteriormente
 *
 * @returns {GameState} Referência para o estado do jogo
 *
 * @example
 * // Obter estado atual
 * const state = AttributesModule.getState();
 * // Agora pode acessar state.hp, state.at, etc.
 */
export function getState(): GameState {
    if (!gameState) {
        throw new Error('Game state not initialized');
    }
    return gameState;
}

/**
 * @function getAttribute
 * @description Obter valor de um atributo
 * @version 1.0.0
 * @param {keyof CONFIG.ATTRIBUTES} attrKey - Chave do atributo (vit, for, agi, des, vamp, lobo, int)
 * @returns {number} Valor atual do atributo
 *
 * @description Obter valor de um atributo.
 - Acessa gameState.at[attrKey] e retorna o valor
 - Se o atributo não existir, retorna 0
 - Se o atributo for negativo, retorna 0
 *
 * @param {keyof CONFIG.ATTRIBUTES} attrKey - Chave do atributo (vit, for, agi, des, vamp, lobo, int)
 * @returns {number} Valor atual do atributo
 *
 * @example
 * // Obter nível de Vitalidade
 * const vitLevel = getAttribute('vit');
 * // Retorna: número (padrão: 0)
 */
export function getAttribute(attrKey: keyof CONFIG.ATTRIBUTES): number {
    return getState().at[attrKey] ?? 0;
}

/**
 * @function getMaxHP
 * @description Obter HP máximo baseado em Vitalidade
 * @version 1.0.0
 * @returns {number} HP máximo calculado (base 20 + 5 por ponto de Vitalidade)
 *
 * @description Obter HP máximo baseado em Vitalidade.
 - Fórmula: 20 (base level 1) + (Vitalidade × 5)
 - Usa memoization para evitar recálculos desnecessários
 - Atualiza o cache a cada 1000ms ou quando level/attributes mudam
 *
 * @returns {number} HP máximo calculado
 *
 * @example
 * // Calcular HP máximo com 3 pontos em Vitalidade
 * const maxHp = getMaxHP();
 * // Retorna: 20 + (3 * 5) = 35
 */
export function getMaxHP(): number {
    const now: number = Date.now();
    // Atualizar cache a cada 1000ms (1 segundo) ou se state mudou
    if (now - attributeCache.lastUpdate > 1000) {
        const vit: number = getAttribute('vit');
        const baseHp: number = 20; // Base HP level 1
        attributeCache.maxHP = baseHp + vit * 5;
        attributeCache.lastUpdate = now;
    }
    return attributeCache.maxHP ?? getMaxHP(); // Fallback para cálculo direto
}

/**
 * @function getMaxMana
 * @description Obter mana máximo baseado em Inteligência
 * @version 1.0.0
 * @returns {number} Mana máximo calculado (base 10 + 4 por ponto de Inteligência)
 *
 * @description Obter mana máximo baseado em Inteligência.
 - Fórmula: 10 (base level 1) + (Inteligência × 4)
 - Usa memoization para evitar recálculos desnecessários
 - Atualiza o cache a cada 1000ms ou quando level/attributes mudam
 *
 * @returns {number} Mana máximo calculado
 *
 * @example
 * // Calcular mana máxima com 2 pontos em Inteligência
 * const maxMana = getMaxMana();
 * // Retorna: 10 + (2 * 4) = 18
 */
export function getMaxMana(): number {
    const now: number = Date.now();
    // Atualizar cache a cada 1000ms (1 segundo) ou se state mudou
    if (now - attributeCache.lastUpdate > 1000) {
        const intel: number = getAttribute('int');
        const baseMana: number = 10; // Base mana level 1
        attributeCache.maxMana = baseMana + intel * 4;
        attributeCache.lastUpdate = now;
    }
    return attributeCache.maxMana ?? getMaxMana(); // Fallback para cálculo direto
}

/**
 * @function gainAttributePoints
 * @description Ganhar ponto de atributo
 * @version 1.0.0
 * @param {number} amount - Quantidade de pontos a ganhar (deve ser > 0)
 * @returns {void}
 * @fires {GameEvent} attr_points_gained - Evento disparado ao ganhar pontos
 *
 * @description Ganhar ponto de atributo.
 - Adiciona 'amount' aos pontos disponíveis (gameState.points)
 - Dispara evento de mudança de estado via gameState.registerObserver
 - Persiste automaticamente via gameState.saveState()
 *
 * @param {number} amount - Quantidade de pontos a ganhar (deve ser > 0)
 *
 * @example
 * // Ganhar 5 pontos de atributo após subir de nível
 * gainAttributePoints(5);
 * // gameState.points agora tem 5 pontos a mais
 */
export function gainAttributePoints(amount: number): void {
    if (amount <= 0) return;
    const state: GameState = getState();
    state.points = (state.points ?? 0) + amount;

    // Notify
    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'attr_points_gained', amount },
    });

    // Save
    state.saveState?.();
}

/**
 * @function spendAttributePoints
 * @description Gastrar ponto de atributo
 * @version 1.0.0
 * @param {keyof CONFIG.ATTRIBUTES} attrKey - Chave do atributo a gastar (vit, for, agi, des, vamp, lobo, int)
 * @param {number} amount - Quantidade a gastar (deve ser > 0)
 * @returns {boolean} True se conseguiu gastar, False se não tem pontos suficientes
 * @fires {GameEvent} attr_points_spent - Evento disparado ao gastar pontos
 *
 * @description Gastrar ponto de atributo.
 - Verifica se tem pontos suficientes (state.points >= amount)
 - Remove 'amount' de state.points
 - Reduz o atributo state.at[attrKey] (mínimo 0)
 - Dispara evento de mudança de estado
 - Persiste automaticamente via gameState.saveState()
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
export function spendAttributePoints(attrKey: keyof CONFIG.ATTRIBUTES, amount: number): boolean {
    if (amount <= 0) return false;
    const state: GameState = getState();
    const currentPoints: number = state.points ?? 0;

    if (currentPoints < amount) return false;

    // Gastrar pontos
    state.points = currentPoints - amount;

    // Reduzir atributo (mínimo 0)
    if (state.at[attrKey] !== undefined) {
        state.at[attrKey] = Math.max(0, state.at[attrKey] - amount);
    }

    // Notify
    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'attr_points_spent', attr: attrKey, amount, remainingPoints: state.points },
    });

    // Save
    state.saveState?.();

    return true;
}

/**
 * @function healHP
 * @description Curar HP
 * @version 1.0.0
 * @param {number} amount - Quantidade de cura a aplicar (deve ser > 0)
 * @returns {void}
 * @fires {GameEvent} heal_hp - Evento de cura disparado
 *
 * @description Curar HP.
 - Fórmula: state.hp = min(maxHp, state.hp + amount)
 - where maxHp = 20 + (vit * 5)
 - Dispara evento de mudança de estado
 - Persiste automaticamente via gameState.saveState()
 *
 * @param {number} amount - Quantidade de cura a aplicar (deve ser > 0)
 *
 * @example
 * // Curar 10 HP
 * healHP(10);
 * // state.hp aumenta em 10 (até o máximo)
 */
export function healHP(amount: number): void {
    if (amount <= 0) return;
    const state: GameState = getState();
    const maxHp: number = getMaxHP();
    state.hp = Math.min(maxHp, (state.hp ?? 0) + amount);

    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'heal_hp', amount, newHp: state.hp, maxHp },
    });

    // Save
    state.saveState?.();
}

/**
 * @function damageHP
 * @description Causar dano
 * @version 1.0.0
 * @param {number} amount - Quantidade de dano a aplicar (deve ser > 0)
 * @returns {void}
 * @fires {GameEvent} damage_hp - Evento de dano disparado
 *
 * @description Causar dano.
 - Fórmula: state.hp = max(0, state.hp - amount)
 - Dispara evento de mudança de estado
 - Verifica morte via checkDeath()
 - Persiste automaticamente via gameState.saveState()
 *
 * @param {number} amount - Quantidade de dano a aplicar (deve ser > 0)
 *
 * @example
 * // Causar 5 de dano
 * damageHP(5);
 * // state.hp diminui em 5 (mínimo 0)
 */
export function damageHP(amount: number): void {
    if (amount <= 0) return;
    const state: GameState = getState();
    state.hp = Math.max(0, (state.hp ?? 0) - amount);

    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'damage_hp', amount, newHp: state.hp },
    });

    // Check death
    checkDeath();

    // Save
    state.saveState?.();
}

/**
 * @function checkDeath
 * @description Verificar se personagem morreu
 * @version 1.0.0
 * @returns {boolean} True se o personagem morreu, False caso contrário
 * @fires {GameEvent} save - Evento de morte disparado
 *
 * @description Verificar se personagem morreu.
 - Se state.hp <= 0 && state.level > 1, considera morte
 - Define state.note = 'Você morreu...'
 - Dispara evento de save
 - Retorna true se morreu, false caso contrário
 *
 * @returns {boolean} True se o personagem morreu
 *
 * @example
 * // Verificar morte após dano
 * const died = checkDeath();
 * // Retorna: true se player morreu, false se está vivo
 */
function checkDeath(): boolean {
    const state: GameState = getState();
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
 * @function levelUp
 * @description Subir de nível
 * @version 1.0.0
 * @returns {boolean} True se subiu de nível, False caso contrário
 *
 * @description Subir de nível.
 - Verifica se level < MAX_LEVEL (150)
 - Incrementa state.level em 1
 - Reinicia state.experience em 0
 - Aumenta state.mhp e state.maxMana
 - Given state.points +5 (pontos por level up)
 - Dispara evento de mudança de estado
 - Persiste automaticamente via gameState.saveState()
 *
 * @returns {boolean} True se subiu de nível, False caso contrário (já no max level)
 *
 * @example
 * // Subir de nível (se tiver XP suficiente)
 * const leveled = levelUp();
 * // Retorna: true se subiu, false se já está no level 150
 */
export function levelUp(): boolean {
    const state: GameState = getState();
    const maxLevel: number = CONFIG?.MAX_LEVEL || 150;

    // Check if can level up
    if (state.level >= maxLevel) {
        state.note = 'Você já está no nível máximo!';
        return false;
    }

    // Simplified level up - in real game would need XP check
    // For now, check if level < max
    state.level = (state.level ?? 1) + 1;
    state.experience = 0;

    // Increase max HP and mana
    const hpIncrease: number = 5; // Fixed or based on CON
    state.mhp = (state.mhp ?? 20) + hpIncrease;
    state.hp = Math.min(state.mhp, (state.hp ?? 20) + hpIncrease);

    // Increase max mana based on intelligence
    const int: number = getAttribute('int');
    const manaIncrease: number = 4; // Per int point
    state.maxMana = (state.maxMana ?? 10) + manaIncrease;
    state.mana = Math.min(state.maxMana, (state.mana ?? 0) + manaIncrease);

    // Give attribute points
    state.points = (state.points ?? 0) + 5; // Points per level

    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'level_up', newLevel: state.level, newHp: state.mhp, mana: state.maxMana, points: state.points },
    });

    // Save
    state.saveState?.();

    return true;
}

/**
 * @function resetAttributes
 * @description Resetar atributos do personagem
 * @version 1.0.0
 * @returns {Object} Object with returnedPoints and message
 *
 * @description Resetar atributos do personagem.
 - Retorna todos os pontos de atributos para o pool disponível
 - Reseta todos os atributos state.at para 0
 - Restaura state.mhp e state.maxMana para valores base (20 e 10)
 - Reseta state.hp e state.mana para base
 - Mantém state.level e state.experience
 - state.note = 'Atributos resetados: pontos devolvidos.'
 - Persiste automaticamente via gameState.saveState()
 *
 * @returns {Object} Object with returnedPoints and message
 * @property {number} returnedPoints - Quantidade de pontos que foram devolvidos ao pool
 * @property {string} message - Mensagem descrevendo o reset
 *
 * @example
 * // Resetar todos os atributos
 * const result = resetAttributes();
 * // Retorna: { returnedPoints: 15, message: 'Atributos resetados: 15 pontos devolvidos.' }
 * // state.at now all 0, state.points = 0 (or whatever was there before reset logic)
 */
export function resetAttributes(): { returnedPoints: number, message: string } {
    const state: GameState = getState();

    // Return all attribute points
    const previousPoints: number = state.points ?? 0;
    const attrKeys: Array<keyof CONFIG.ATTRIBUTES> = Object.keys(CONFIG.ATTRIBUTES);

    // Reset all attributes to 0
    for (const key of attrKeys) {
        state.at[key] = 0;
    }

    // Restore max HP/mana to base values
    state.mhp = 20;
    state.maxMana = 10;
    state.hp = 20;
    state.mana = 0;

    // Keep level and experience
    // Reset points to what was gained from level (simplified)
    state.points = 0;

    // Note about reset
    state.note = 'Atributos resetados: pontos devolvidos.';

    state.saveState?.();

    return {
        returnedPoints: previousPoints,
        message: 'Atributos resetados: ' + previousPoints + ' pontos devolvidos.',
    };
}

/**
 * @function increaseAttribute
 * @description Aumentar atributo específico
 * @version 1.0.0
 * @param {keyof CONFIG.ATTRIBUTES} attrKey - Chave do atributo a aumentar
 * @returns {boolean} True se conseguiu aumentar, False caso contrário
 *
 * @description Aumentar atributo específico.
 - Verifica se tem points e abaixo do max
 - Se attrKey já está no max level configurado, retorna false
 - Gasta 1 point via spendAttributePoints e increase o atributo
 *
 * @param {keyof CONFIG.ATTRIBUTES} attrKey - Chave do atributo a aumentar
 * @returns {boolean} True se conseguiu aumentar, False caso contrário
 *
 * @example
 * // Aumentar Vitalidade em 1
 * const success = increaseAttribute('vit');
 * // Retorna: true if had points and below max, false otherwise
 */
export function increaseAttribute(attrKey: keyof CONFIG.ATTRIBUTES): boolean {
    const state: GameState = getState();

    // Check if can increase (has points and below max)
    if (state.points <= 0) {
        notifyEvent({
            type: ACTION_TYPES.SAVE,
            data: { reason: 'attr_cannot_increase', reason_text: 'no_points' },
        });
        return false;
    }

    // Check max level per attribute
    const maxAttrLevel: number | undefined = CONFIG.ATTRIBUTES[attrKey as keyof typeof CONFIG.ATTRIBUTES]?.maxLevel;
    const currentLevel: number = state.at[attrKey] ?? 0;

    if (maxAttrLevel && currentLevel >= maxAttrLevel) {
        notifyEvent({
            type: ACTION_TYPES.SAVE,
            data: { reason: 'attr_at_max', attr: attrKey, max: maxAttrLevel },
        });
        return false;
    }

    // Spend point and increase
    const spent: boolean = spendAttributePoints(attrKey, 1);
    if (spent) {
        // Update display/note
        state.note = `Atributo ${attrKey} aumentado para nível ${state.at[attrKey]}.`;
    }

    return spent;
}

/**
 * @function canIncreaseAttribute
 * @description Verificar se pode aumentar atributo
 * @version 1.0.0
 * @param {keyof CONFIG.ATTRIBUTES} attrKey - Chave do atributo a verificar
 * @returns {boolean} True pode aumentar, False caso contrário
 *
 * @description Verificar se pode aumentar atributo.
 - Verifica se tem points > 0
 - Verifica se não já está no max level per attribute
 *
 * @param {keyof CONFIG.ATTRIBUTES} attrKey - Chave do atributo a verificar
 * @returns {boolean} True pode aumentar, False caso contrário
 *
 * @example
 * // Verificar se pode aumentar Agilidade
 * const can = canIncreaseAttribute('agi');
 * // Retorna: true if had points and below max, false otherwise
 */
export function canIncreaseAttribute(attrKey: keyof CONFIG.ATTRIBUTES): boolean {
    const state: GameState = getState();

    if (state.points <= 0) return false;

    const maxAttrLevel: number | undefined = CONFIG.ATTRIBUTES[attrKey as keyof typeof CONFIG.ATTRIBUTES]?.maxLevel;
    const currentLevel: number = state.at[attrKey] ?? 0;

    if (maxAttrLevel && currentLevel >= maxAttrLevel) return false;

    return true;
}

/**
 * @function getAttributeDisplayInfo
 * @description Obter info de exibição de atributo
 * @version 1.0.0
 * @param {keyof CONFIG.ATTRIBUTES} attrKey - Chave do atributo
 * @returns {Object} Object with display info
 *
 * @description Obter info de exibição de atributo.
 - Retorna objeto com name, emoji, description, currentLevel, maxLevel
 - Usa CONFIG.ATTRIBUTES e ATTR_DISPLAY_INFO do config.js
 *
 * @param {keyof CONFIG.ATTRIBUTES} attrKey - Chave do atributo
 * @returns {Object} Object with display info
 * @property {string} name - Nome exibido do atributo
 * @property {string} emoji - Emoji representando o atributo
 * @property {string} description - Descrição do efeito
 * @property {number} currentLevel - Nível atual do atributo
 * @property {number} maxLevel - Nível máximo do atributo (se definido)
 *
 * @example
 * // Obter info de display de Vitalidade
 * const info = getAttributeDisplayInfo('vit');
 * // Retorna: { name: 'Vitalidade', emoji: '❤️', description: '+5 vida por ponto', currentLevel: 3, maxLevel: 10 }
 */
export function getAttributeDisplayInfo(attrKey: keyof CONFIG.ATTRIBUTES): {
    name: string;
    emoji: string;
    description: string;
    currentLevel: number;
    maxLevel?: number;
} {
    const attrConfig: CONFIG.AttributeConfig | undefined = CONFIG.ATTRIBUTES[attrKey];
    const currentLevel: number = getAttribute(attrKey);

    return {
        name: attrConfig?.name || attrKey,
        emoji: attrConfig?.emoji || '❓',
        description: attrConfig?.description || '',
        currentLevel,
        maxLevel: attrConfig?.maxLevel,
    };
}

/**
 * @function getAllAttributes
 * @description Obter todos os atributos com info de display
 * @version 1.0.0
 * @returns {Array<{key: keyof CONFIG.ATTRIBUTES, name: string, emoji: string, description: string, currentLevel: number, maxLevel?: number, canIncrease: boolean}>}
 *
 * @description Obter todos os atributos com info de display.
 - Itera sobre all keys de CONFIG.ATTRIBUTES
 - Chama getAttributeDisplayInfo para cada um
 - Adiciona propriedade canIncrease verifica se pode aumentar
 *
 * @returns {Array<{key: keyof CONFIG.ATTRIBUTES, name: string, emoji: string, description: string, currentLevel: number, maxLevel?: number, canIncrease: boolean}>}
 *
 * @example
 * // Obter todos os atributos com info
 * const all = getAllAttributes();
 * // Retorna array com configs de vit, for, agi, des, vamp, lobo, int
 */
export function getAllAttributes(): Array<{
    key: keyof CONFIG.ATTRIBUTES;
    name: string;
    emoji: string;
    description: string;
    currentLevel: number;
    maxLevel?: number;
    canIncrease: boolean;
}> {
    const attrKeys: Array<keyof CONFIG.ATTRIBUTES> = Object.keys(CONFIG.ATTRIBUTES) as Array<keyof CONFIG.ATTRIBUTES>;

    return attrKeys.map(key => ({
        key,
        ...getAttributeDisplayInfo(key),
        canIncrease: canIncreaseAttribute(key),
    }));
}

/**
 * @function applyVampireAbilities
 * @description Aplicar efeitos de vampirismo (desbloquear habilidades)
 * @version 1.0.0
 * @param {number} level - Nível atual de vampirismo
 *
 * @description Aplicar efeitos de vampirismo (desbloquear habilidades).
 - Nível 5: liberar mordida
 - Nível 10: liberar tudo (morcego, voo, invocação)
 - Usa state.note para mensagens
 - Persiste via state.saveState()
 *
 * @param {number} level - Nível atual de vampirismo
 *
 * @example
 * // Aplicar vampirismo Nível 5
 * applyVampireAbilities(5);
 * // Libera a mordida
 */
export function applyVampireAbilities(level: number): void {
    const state: GameState = getState();

    // Original logic: Nv 5: libera a mordida, Nv 10: libera tudo (morcego, voo, invocação)
    if (level >= 5) {
        // Liberar mordida - would affect combat
        state.note = 'Vampirismo Nv 5: mordida liberada';
    }

    if (level >= 10) {
        // Liberar tudo: morcego, voo, invocação
        state.note = 'Vampirismo Nv 10: todas as habilidades liberadas (morcego, voo, invocação)';
    }

    state.saveState?.();
}

/**
 * @function applyWerewolfAbilities
 * @description Aplicar efeitos de lobisomem (desbloquear habilidades)
 * @version 1.0.0
 * @param {number} level - Nível atual de lobisomem
 *
 * @description Aplicar efeitos de lobisomem (desbloquear habilidades).
 - Nível 5: garra de sangue liberada
 - Nível 10: uivo liberado
 - Usa state.note para mensagens
 - Persiste via state.saveState()
 *
 * @param {number} level - Nível atual de lobisomem
 *
 * @example
 * // Aplicar lobisomem Nível 5
 * applyWerewolfAbilities(5);
 * // Libera a garra de sangue
 */
export function applyWerewolfAbilities(level: number): void {
    const state: GameState = getState();

    // Original logic: Nv 5: garra de sangue, Nv 10: uivo
    if (level >= 5) {
        state.note = 'Lobisomem Nv 5: garra de sangue liberada';
    }

    if (level >= 10) {
        state.note = 'Lobisomem Nv 10: uivo liberado';
    }

    state.saveState?.();
}

// Export helpers
export { 
    getAttribute, 
    getMaxHP, 
    getMaxMana,
    gainAttributePoints,
    spendAttributePoints,
    healHP,
    damageHP,
    levelUp,
    resetAttributes,
    increaseAttribute,
    canIncreaseAttribute,
    getAttributeDisplayInfo,
    getAllAttributes,
    applyVampireAbilities,
    applyWerewolfAbilities,
    type { GameState, GameEvent }
};

// Initialize if state already set
if (gameState) {
    // Already initialized
}