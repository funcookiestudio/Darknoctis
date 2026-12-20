// src/combat.js - Sistema de Combate do jogo Darknoctis
// Lógica de combate turn-based modular, separado da UI

import { CONFIG, ACTION_TYPES, GAME_LOCATIONS, type GameState, type GameEvent } from './config.js';
import { getState as getGameState, getAttribute, gain, lose, getMaxHP, getMaxMana, healHP, damageHP } from './attributes.js';
import { have, cap, weight, countItems, type InventoryItem } from './inventory.js';
import { renderHUD } from './ui.js';

// Referência para o estado do jogo
let gameState: GameState | null = null;

// Set game state reference
export function setState(state: GameState): void {
    gameState = state;
}

// Get current game state
export function getState(): GameState {
    if (!gameState) {
        throw new Error('Game state not initialized');
    }
    return gameState;
}

// Types de inimigos/monstros
export const ENEMY_TYPES = {
    SKELETON: 'skeleton',
    GOBLIN: 'goblin',
    WITCH: 'witch',
    WEREWOLF: 'werewolf',
    BAT: 'bat',
    BOSS: 'boss',
};

// Stats de inimigos por tipo
export const ENEMY_STATS = {
    [ENEMY_TYPES.SKELETON]: {
        maxHp: 15,
        attack: 3,
        defense: 1,
        gold: 5,
        xp: 10,
        name: 'Esqueleto',
        emoji: '💀',
    },
    [ENEMY_TYPES.GOBLIN]: {
        maxHp: 20,
        attack: 4,
        defense: 1,
        gold: 10,
        xp: 15,
        name: 'Goblin',
        emoji: '👺',
    },
    [ENEMY_TYPES.WITCH]: {
        maxHp: 25,
        attack: 5,
        defense: 2,
        gold: 20,
        xp: 25,
        name: 'Bruxa',
        emoji: '🧙',
    },
    [ENEMY_TYPES.WEREWOLF]: {
        maxHp: 30,
        attack: 6,
        defense: 2,
        gold: 30,
        xp: 35,
        name: 'Lobisomem',
        emoji: '🐺',
    },
    [ENEMY_TYPES.BAT]: {
        maxHp: 8,
        attack: 2,
        defense: 0,
        gold: 3,
        xp: 5,
        name: 'Morcego',
        emoji: '🦇',
    },
};

// Estado do combate
export type CombatState = {
    enemy: EnemyData | null;
    playerHp: number;
    playerMaxHp: number;
    playerMana: number;
    playerMaxMana: number;
    turn: 'player' | 'enemy';
    battleOver: boolean;
    result: 'win' | 'loss' | 'flee' | null;
    log: Array<{ message: string; isPlayer: boolean }>;
    escaped: boolean;
};

// Dados do inimigo
export type EnemyData = {
    id: string;
    type: keyof typeof ENEMY_TYPES;
    name: string;
    emoji: string;
    maxHp: number;
    currentHp: number;
    attack: number;
    defense: number;
    gold: number;
    xp: number;
};

// Inicializar novo combate
export function startCombat(enemyType: keyof typeof ENEMY_TYPES): boolean {
    const state = getState();
    const stats = ENEMY_STATS[enemyType];
    
    if (!stats) {
        console.error('Enemy type not found:', enemyType);
        return false;
    }
    
    const enemy: EnemyData = {
        id: `${enemyType}-${Date.now()}`,
        type: enemyType,
        name: stats.name,
        emoji: stats.emoji,
        maxHp: stats.maxHp,
        currentHp: stats.maxHp,
        attack: stats.attack,
        defense: stats.defense,
        gold: stats.gold,
        xp: stats.xp,
    };
    
    // Salvar estado do combate no state object
    state.combat = {
        enemy,
        playerHp: state.hp ?? getMaxHP(),
        playerMaxHp: getMaxHP(),
        playerMana: state.mana ?? getMaxMana(),
        playerMaxMana: getMaxMana(),
        turn: 'player',
        battleOver: false,
        result: null,
        log: [],
        escaped: false,
    };
    
    // Notify
    state.notifyEvent?.({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'combat_started', enemyType, enemy: enemy.name },
    });
    
    // Render combat UI
    renderCombatUI();
    
    return true;
}

// Processar ação do jogador
export function playerAction(action: 'attack' | 'skill' | 'item' | 'defend' | 'flee'): boolean {
    const state = getState().combat;
    if (!state || state.battleOver) return false;
    
    let damageDealt = 0;
    let message = '';
    
    switch (action) {
        case 'attack':
            // Calcula dano do jogador considerando defesa do inimigo
            const playerAtk = (getAttribute('for') || 0) * 0.5; // Baseado em Força
            const rawDamage = Math.max(1, Math.floor(playerAtk));
            const effectiveDamage = Math.max(1, rawDamage - (state.enemy?.defense || 1));
            
            state.enemy!.currentHp = Math.max(0, state.enemy!.currentHp - effectiveDamage);
            damageDealt = effectiveDamage;
            
            message = `Você atacou ${state.enemy!.name} por ${effectiveDamage} de dano!`;
            addCombatLog(message, true);
            
            if (state.enemy!.currentHp <= 0) {
                endCombat('win');
            } else {
                // Turno do inimigo
                setTimeout(() => enemyTurn(), 500);
            }
            break;
            
        case 'defend':
            message = 'Você se prepara para o próximo ataque!';
            addCombatLog(message, true);
            state.turn = 'enemy';
            setTimeout(() => enemyTurn(), 500);
            break;
            
        case 'item':
            message = 'Usar item - ainda não implementado completamente';
            addCombatLog(message, true);
            state.turn = 'enemy';
            setTimeout(() => enemyTurn(), 500);
            break;
            
        case 'flee':
            // Chance de fuga baseada em Agilidade
            const agility = getAttribute('agi') || 0;
            const fleeChance = Math.min(0.5, agility * 0.05);
            const success = Math.random() < fleeChance;
            
            if (success) {
                endCombat('flee');
                message = 'Você fugiu com sucesso!';
            } else {
                // Inimigo ataca enquanto você tenta fugir
                enemyTurn();
                message = 'Falhou em fugir! O inimigo ataca!';
            }
            addCombatLog(message, true);
            break;
    }
    
    renderCombatUI();
    return true;
}

// Turno do inimigo
function enemyTurn(): void {
    const state = getState().combat;
    if (!state || state.battleOver) return;
    
    const enemy = state.enemy;
    const player = getState();
    
    if (!enemy || !player) return;
    
    // Calcula dano considerando defesa do jogador
    const rawDamage = enemy.attack;
    const defenseBonus = (player.at?.for || 0) * 0.2 || 0;
    const effectiveDamage = Math.max(1, Math.floor(rawDamage - defenseBonus));
    
    state.playerHp = Math.max(0, state.playerHp - effectiveDamage);
    
    const message = `${state.enemy!.name} atacou você por ${effectiveDamage} de dano!`;
    addCombatLog(message, false);
    
    // Verificar se jogador morreu
    if (state.playerHp <= 0) {
        endCombat('loss');
        return;
    }
    
    // Verificar se jogador venceu (inimigo já morreu por algum motivo)
    if (state.enemy?.currentHp <= 0) {
        endCombat('win');
        return;
    }
    
    // Mudar turno de volta para jogador
    state.turn = 'player';
    renderCombatUI();
}

// Finalizar combate
function endCombat(result: 'win' | 'loss' | 'flee'): void {
    const state = getState();
    if (!state?.combat) return;
    
    state.combat.battleOver = true;
    state.combat.result = result;
    
    if (result === 'win') {
        // Dar recompensas
        const enemy = state.combat.enemy;
        if (enemy) {
            gain('gold', enemy.gold);
            // Give simplified XP - in real game would use proper XP system
            state.note = `Derrotou ${enemy.name}! Ganhou ${enemy.gold} de ouro e ${enemy.xp} de experiência.`;
        }
        
        addCombatLog(`Victoria sobre ${state.enemy!.name}!`, true);
    } else if (result === 'loss') {
        state.note = 'Você foi derrotado...';
        addCombatLog('Derrota no combate...', false);
    } else if (result === 'flee') {
        state.note = 'Fuga bem-sucedida!';
        addCombatLog('Fuga do combate!', true);
    }
    
    state.notifyEvent?.({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'combat_ended', result, won: result === 'win' },
    });
    
    // Remover combate do state
    state.combat = null;
    
    // Retornar para mapa
    setTimeout(() => {
        const modal = $('#modal');
        if (modal) {
            modal.innerHTML = renderHUD(getState());
            modal.style.display = 'block';
        }
    }, 1000);
}

// Adicionar log de combate
function addCombatLog(message: string, isPlayer: boolean): void {
    const state = getState().combat;
    if (!state) return;
    
    state.log.unshift({
        message,
        isPlayer,
        timestamp: Date.now(),
    });
    
    // Manter logs gerenciáveis
    if (state.log.length > 20) state.log = state.log.slice(0, 20);
}

// Renderizar UI de combate
export function renderCombatUI(): void {
    const state = getState().combat;
    if (!state) return;
    
    const enemy = state.enemy;
    const player = getState();
    
    let html = `
        <div id="modal" class="combat-screen">
            <h2>Combate</h2>
            
            <div class="combat-enemy">
                <span>${enemy?.emoji || ''} ${enemy?.name || 'Inimigo'}</span>
                <div class="prog"><i style="width:${(enemy?.currentHp || 0) / (enemy?.maxHp || 1) * 100}%;background:#c80"></i></div>
                <span>${enemy?.currentHp || 0}/${enemy?.maxHp || 0} HP</span>
            </div>
            
            <div class="combat-player">
                <span>🧙‍♂️ Você</span>
                <div class="prog"><i style="width:${(player?.hp || 0) / (player?.mhp || 1) * 100}%;background:#4a4"></i></div>
                <span>${player?.hp || 0}/${player?.mhp || 0} HP | ${player?.mana || 0}/${player?.maxMana || 0} Mana</span>
            </div>
        </div>
    `;
    
    // Botões de ação apenas no turno do jogador
    if (state.turn === 'player' && !state.battleOver) {
        // Build skills HTML if player has enough mana
        const playerMana: number = getState().mana ?? getMaxMana();
        let skillsHTML: string = '';
        
        // Show available skills based on mana
        for (const [skillType, skillData] of Object.entries(SKILL_DATA)) {
            if (playerMana >= skillData.manaCost) {
                skillsHTML += `
                    <button class="pri" onclick="combatPlayerAction('skill', '${skillType}')">
                        ${skillType.replace('_', ' ')} (${skillData.manaCost} MP)
                    </button>
                `;
            }
        }

        html += `
            <div class="combat-actions">
                <button class="pri" onclick="combatPlayerAction('attack')">Atacar</button>
                <button onclick="combatPlayerAction('defend')">Defender</button>
                <button onclick="combatPlayerAction('item')">Item</button>
                <button onclick="combatPlayerAction('flee')">Fugir</button>
                ${skillsHTML}
            </div>
        `;
    }
    
    // Log de combate
    html += `<div class="combat-log"><h3>Log</h3>${state.log.map((l, i) => `<p>${i + 1}. ${l.message}</p>`).join('')}</div>`;
    
    const modal = $('#modal');
    if (modal) {
        modal.innerHTML = html;
        modal.style.display = 'block';
    }
}

// Helper para o HTML chamar actions
export function combatPlayerAction(action: 'attack' | 'defend' | 'item' | 'flee' | 'skill'): void {
    playerAction(action);
    renderCombatUI();
}

// System of skills and boss battles
export const SKILL_TYPES = {
    FIREBALL: 'fireball',
    ICE_SPEAR: 'ice_spear',
    LIGHTNING: 'lightning',
    HEAL: 'heal',
    CRITICAL_STRIKE: 'critical_strike',
};

/** @type {Record<string, Object>} Skill data including mana cost, damage, cooldown */
export const SKILL_DATA: Record<string, {
    manaCost: number;
    baseDamage: number;
    description: string;
}> = {
    [SKILL_TYPES.FIREBALL]: {
        manaCost: 15,
        baseDamage: 20,
        description: 'Lança bola de fogo causando 20 de dano',
    },
    [SKILL_TYPES.ICE_SPEAR]: {
        manaCost: 15,
        baseDamage: 20,
        description: 'Lança lança de gelo causando 20 de dano',
    },
    [SKILL_TYPES.LIGHTNING]: {
        manaCost: 15,
        baseDamage: 20,
        description: 'Chama raio causando 20 de dano',
    },
    [SKILL_TYPES.HEAL]: {
        manaCost: 10,
        baseDamage: -20, // Negative = healing
        description: 'Cura 20 de HP',
    },
};

/**
 * @function playerSkill
 * @description Usar habilidade no combate
 * @param {string} skillType - Tipo da habilidade (SKILL_TYPES)
 * @returns {boolean} True se a habilidade foi usada com sucesso
 *
 * @description Usar habilidade no combate.
 - Verifica se o jogador tem mana suficiente
 - Consome a mana do jogador
 - Causa dano ou cura baseado no tipo da habilidade
 - Verifica chance de crítico baseada em Agilidade
 - Dispara evento de mudança de estado
 *
 * @param {string} skillType - Tipo da habilidade (SKILL_TYPES)
 * @returns {boolean} True se a habilidade foi usada com sucesso, False caso contrário
 *
 * @example
 * // Usar bola de fogo
 * const success = playerSkill('fireball');
 * // Retorna: true se tinha mana suficiente
 */
export function playerAction(action: 'attack' | 'defend' | 'item' | 'flee' | 'skill', skillType?: string): boolean {
    const state = getState().combat;
    if (!state || state.battleOver) return false;

    let damageDealt = 0;
    let message = '';
    let isHeal = false;

    switch (action) {
        case 'attack':
            // Calcula dano do jogador considerando defesa do inimigo
            const playerAtk = (getAttribute('for') || 0) * 0.5;
            const rawDamage = Math.max(1, Math.floor(playerAtk));
            const effectiveDamage = Math.max(1, rawDamage - (state.enemy?.defense || 1));
            
            state.enemy!.currentHp = Math.max(0, state.enemy!.currentHp - effectiveDamage);
            damageDealt = effectiveDamage;
            
            message = `Você atacou ${state.enemy!.name} por ${effectiveDamage} de dano!`;
            addCombatLog(message, true);
            
            if (state.enemy!.currentHp <= 0) {
                endCombat('win');
            } else {
                // Turno do inimigo
                setTimeout(() => enemyTurn(), 500);
            }
            break;

        case 'defend':
            message = 'Você se prepara para o próximo ataque!';
            addCombatLog(message, true);
            state.turn = 'enemy';
            setTimeout(() => enemyTurn(), 500);
            break;

        case 'item':
            message = 'Usar item - ainda não implementado completamente';
            addCombatLog(message, true);
            state.turn = 'enemy';
            setTimeout(() => enemyTurn(), 500);
            break;

        case 'flee':
            // Chance de fuga baseada em Agilidade
            const agility = getAttribute('agi') || 0;
            const fleeChance = Math.min(0.5, agility * 0.05);
            const success = Math.random() < fleeChance;
            
            if (success) {
                endCombat('flee');
                message = 'Você fugiu com sucesso!';
            } else {
                // Inimigo ataca enquanto você tenta fugir
                enemyTurn();
                message = 'Falhou em fugir! O inimigo ataca!';
            }
            addCombatLog(message, true);
            break;

        case 'skill':
            if (!skillType || !SKILL_DATA[skillType]) {
                addCombatLog('Habilidade inválida!', true);
                state.turn = 'enemy';
                setTimeout(() => enemyTurn(), 500);
                return false;
            }

            const skill: any = SKILL_DATA[skillType];
            const playerMana: number = getState().mana ?? getMaxMana();
            
            // Verificar se tem mana suficiente
            if (playerMana < skill.manaCost) {
                addCombatLog(`Mana insuficiente! Custa ${skill.manaCost} de mana.`, true);
                state.turn = 'enemy';
                setTimeout(() => enemyTurn(), 500);
                return false;
            }

            // Consumir mana
            const newMana: number = getState().mana - skill.manaCost;
            getState().mana = newMana;

            // Verificar chance de crítico baseada em Agilidade
            const agility: number = getAttribute('agi') || 0;
            const critChance: number = Math.min(0.3, agility * 0.05); // Máx. 30% de crit
            const isCritical: boolean = Math.random() < critChance;

            // Calcular dano
            let damage: number = skill.baseDamage;
            if (isCritical) {
                damage *= 2;
                message = `💥 CRÍTICO! ${state.enemy!.name} tomou ${damage} de dano!`;
            } else {
                message = `Você usou ${skill.description}`;
            }

            // Aplicar dano ao inimigo
            state.enemy!.currentHp = Math.max(0, state.enemy!.currentHp - damage);
            addCombatLog(message, true);

            // Verificar se inimigo morreu
            if (state.enemy!.currentHp <= 0) {
                endCombat('win');
            } else {
                // Turno do inimigo
                setTimeout(() => enemyTurn(), 500);
            }
            break;
    }

    renderCombatUI();
    return true;
}

/**
 * @function enemyTurn
 * @description Lógica do turno do inimigo
 * @returns {void}
 *
 * @description Lógica do turno do inimigo.
 - Calcula dano baseado no atributo do inimigo
 - Considera defesa do jogador
 - Aplica dano ao jogador
 - Pode usar habilidade de inimigo (bosses)
 - Verifica vitória/derrota
 - Alterna turno de volta para o jogador
 *
 * @returns {void}
 *
 * @example
 // O turno do inimigo é processado automaticamente após a ação do jogador
 */
function enemyTurn(): void {
    const state = getState().combat;
    if (!state || state.battleOver) return;

    const enemy = state.enemy;
    const player = getState();

    if (!enemy || !player) return;

    // Calcula dano considerando defesa do jogador
    const rawDamage: number = enemy.attack;
    const defenseBonus: number = (player.at?.for || 0) * 0.2 || 0;
    const effectiveDamage: number = Math.max(1, Math.floor(rawDamage - defenseBonus));

    state.playerHp = Math.max(0, state.playerHp - effectiveDamage);

    const message: string = `${state.enemy!.name} atacou você por ${effectiveDamage} de dano!`;
    addCombatLog(message, false);

    // Verificar se jogador morreu
    if (state.playerHp <= 0) {
        endCombat('loss');
        return;
    }

    // Boss chance to use special ability (20% chance)
    const isBoss: boolean = state.enemy?.type === 'boss';
    if (isBoss && Math.random() < 0.2) {
        // Boss uses special ability
        const bossAbility: string = Math.random() < 0.5 ? 'fireball' : 'heal';
        const bossDamage: number = bossAbility === 'fireball' ? 15 : -15; // Negative = heal
        
        state.playerHp = Math.max(0, state.playerHp + bossDamage);
        const bossMsg: string = bossAbility === 'fireball'
            ? `${state.enemy!.name} lançou bola de fogo causando 15 de dano!`
            : `${state.enemy!.name} se curou por 15 de HP!`;
        addCombatLog(bossMsg, false);
    }

    // Verificar se jogador venceu (inimigo já morreu)
    if (state.enemy?.currentHp <= 0) {
        endCombat('win');
        return;
    }

    // Mudar turno de volta para jogador
    state.turn = 'player';
    renderCombatUI();
}

/**
 * @function endCombat
 * @description Finalizar combate
 * @param {('win' | 'loss' | 'flee')} result - Resultado do combate
 *
 * @description Finalizar combate.
 - Define o resultado do combate (vitória, derrota ou fuga)
 - Concede recompensas (ouro, experiência)
 - Se vitória: ganha gold e xp do inimigo derrotado
 - Se derrota: define estado de morte
 - Se fuga: jogador escapa sem recompensas
 - Notifica observadores e limpa estado de combate
 *
 * @param {('win' | 'loss' | 'flee')} result - Resultado do combate
 *
 * @example
 // Finalizar combate com vitória
 endCombat('win');
 */
function endCombat(result: 'win' | 'loss' | 'flee'): void {
    const state = getState();
    if (!state?.combat) return;

    state.combat.battleOver = true;
    state.combat.result = result;

    if (result === 'win') {
        // Dar recompensas
        const enemy: EnemyData = state.combat.enemy;
        if (enemy) {
            gain('gold', enemy.gold);
            // Give simplified XP - in real game would use proper XP system
            state.note = `Derrotou ${enemy.name}! Ganhou ${enemy.gold} de ouro e ${enemy.xp} de experiência.`;
        }

        addCombatLog(`Victoria sobre ${state.enemy!.name}!`, true);
    } else if (result === 'loss') {
        state.note = 'Você foi derrotado...';
        addCombatLog('Derrota no combate...', false);
    } else if (result === 'flee') {
        state.note = 'Fuga bem-sucedida!';
        addCombatLog('Fuga do combate!', true);
    }

    state.notifyEvent?.({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'combat_ended', result, won: result === 'win' },
    });

    // Remover combate do state
    state.combat = null;

    // Retornar para mapa
    setTimeout(() => {
        const modal: HTMLElement | null = $('#modal');
        if (modal) {
            modal.innerHTML = renderHUD(getState());
            modal.style.display = 'block';
        }
    }, 1000);
}

// Initialize combat when state defined
if (typeof window !== 'undefined') {
    // Will be set after state init
}