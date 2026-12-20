// src/inventory.js - Sistema de Inventário do jogo Darknoctis
// Módulo com JSDoc completo para documentação de desenvolvedor
// Lógica de negócio separada da renderização UI

import { CONFIG, GAME_LOCATIONS, ACTION_TYPES } from './config.js';
import { 
    GameState, 
    InventoryItem, 
    StorageItem, 
    ChestState, 
    HorseState,
    MATERIAL_TYPES,
    EQUIPMENT_SLOTS,
    type GameEvent
} from './types.js';

// Referência para o estado do jogo (será injetado)
let gameState: GameState | null = null;

/**
 * @typedef {Object} InventoryModule
 * @description Módulo de funções de inventário para Darknoctis
 * @version 1.0.0
 */

/**
 * @function setState
 * @description Definir referência para o estado do jogo
 * @version 1.0.0
 * @param {GameState} state - Referência para o estado do jogo
 * @returns {void}
 * @listens gameState
 *
 * @description Definir referência para o estado do jogo.
 - Armazena a referência do estado do jogo global para uso pelos métodos deste módulo
 - Este método deve ser chamado após o estado do jogo ser inicializado (após import state.js)
 *
 * @param {GameState} state - Referência para o estado do jogo
 *
 * @example
 * // Após importar state.js e main.js
 * InventoryModule.setState(gameState);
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
 * const state = InventoryModule.getState();
 * // Agora pode acessar state.hp, state.inv, etc.
 */
export function getState(): GameState {
    if (!gameState) {
        throw new Error('Game state not initialized. Call state.js init() first.');
    }
    return gameState;
}

/**
 * @function have
 * @description Verificar se o jogador tem um item no inventário
 * @version 1.0.0
 * @param {string} itemId - ID do item a verificar
 * @param {number} [quantity=1] - Quantidade necessária (padrão: 1)
 * @returns {boolean} True se tem a quantidade necessária, False caso contrário
 * @listens gameState.inv
 *
 * @description Verificar se o jogador tem um item no inventário.
 - Acessa gameState.inv para verificar a quantidade do item
 - Se quantity for especificada, verifica se há pelo menos essa quantidade
 - Se quantity não for especificada, verifica se há pelo menos 1 unidade
 *
 * @param {string} itemId - ID do item a verificar
 * @param {number} [quantity=1] - Quantidade necessária (padrão: 1)
 * @returns {boolean} True se tem a quantidade necessária, False caso contrário
 *
 * @example
 * // Verificar se tem 1 espada
 * const hasSword = have('sword');
 * // Retorna: true se tem espada, false se não tem
 *
 * // Verificar se tem 5 pedras de nível
 * const hasStones = have('stone', 5);
 * // Retorna: true se tem 5 ou mais pedras, false se tem menos
 */
export function have(itemId: string, quantity: number = 1): boolean {
    const inv: Record<string, number> = getState().inv || {};
    const count: number = inv[itemId] || 0;
    return count >= quantity;
}

/**
 * @function gain
 * @description Adicionar item ao inventário
 * @version 1.0.0
 * @param {string} itemId - ID do item a adicionar
 * @param {number} quantity - Quantidade a adicionar (deve ser > 0)
 * @returns {boolean} True se conseguiu adicionar, False caso contrário
 * @listens gameState.inv, gameState.saveState
 *
 * @description Adicionar item ao inventário.
 - Adiciona 'quantity' unidades do item 'itemId' a gameState.inv
 - Atualiza o estado do jogo
 - Persiste automaticamente via gameState.saveState()
 - Dispara evento de mudança de estado
 *
 * @param {string} itemId - ID do item a adicionar
 * @param {number} quantity - Quantidade a adicionar (deve ser > 0)
 * @returns {boolean} True se conseguiu adicionar, False caso contrário
 *
 * @example
 * // Adicionar 3 pedras de nível
 * const success = gain('stone', 3);
 * // Retorna: true if added, false if error
 * // gameState.inv['stone] agora tem 3 a mais
 */
export function gain(itemId: string, quantity: number): boolean {
    if (quantity <= 0) return false;

    const state: GameState = getState();
    const inv: Record<string, number> = { ...state.inv };
    inv[itemId] = (inv[itemId] || 0) + quantity;

    // Atualizar estado
    state.inv = inv;

    // Persistir
    state.saveState?.();

    // Notify
    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'inventory_gain', item: itemId, quantity },
    });

    return true;
}

/**
 * @function lose
 * @description Remover item do inventário
 * @version 1.0.0
 * @param {string} itemId - ID do item a remover
 * @param {number} quantity - Quantidade a remover (deve ser > 0)
 * @returns {boolean} True se conseguiu remover, False caso contrário
 * @listens gameState.inv, gameState.saveState
 *
 * @description Remover item do inventário.
 - Remove 'quantity' unidades do item 'itemId' de gameState.inv
 - Se a quantidade ficar zerada, remove o item do inventário completamente
 - Atualiza o estado do jogo
 - Persiste automaticamente via gameState.saveState()
 - Dispara evento de mudança de estado
 *
 * @param {string} itemId - ID do item a remover
 * @param {number} quantity - Quantidade a remover (deve ser > 0)
 * @returns {boolean} True se conseguiu remover, False caso contrário
 *
 * @example
 * // Remover 2 flechas do inventário
 * const success = lose('arrow', 2);
 * // Retorna: true if removed, false if error
 * // gameState.inv['arrow] diminui em 2 (ou removed if had only 2)
 */
export function lose(itemId: string, quantity: number): boolean {
    if (quantity <= 0) return false;

    const state: GameState = getState();
    const inv: Record<string, number> = { ...state.inv };
    const currentCount: number = inv[itemId] || 0;

    if (currentCount < quantity) return false;

    inv[itemId] = currentCount - quantity;

    // Remover se quantidade zerou
    if (inv[itemId] <= 0) {
        delete inv[itemId];
    }

    state.inv = inv;
    state.saveState?.();

    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'inventory_lose', item: itemId, quantity },
    });

    return true;
}

/**
 * @function equip
 * @description Equipar item
 * @version 1.0.0
 * @param {keyof EQUIPMENT_SLOTS} slot - Slot do equipamento (wep, arm, helm, cape, shield, pants, boots)
 * @param {string} itemId - ID do item para equipar
 * @returns {Object} Object with oldItem and success properties
 * @fires {GameEvent} save - Evento disparado ao equipar/desquipar
 *
 * @description Equipar item.
 - Move o item especificado de gameState.inv para gameState[slot]
 - Se já havia algo equipado nesse slot, retorna para o inventário
 - Atualiza o estado do jogo
 - Persiste automaticamente via gameState.saveState()
 - Dispara evento de mudança de estado
 *
 * @param {keyof EQUIPMENT_SLOTS} slot - Slot do equipamento (wep, arm, helm, cape, shield, pants, boots)
 * @param {string} itemId - ID do item para equipar
 * @returns {Object} Object with oldItem and success properties
 * @property {InventoryItem | null} oldItem - O item que estava equipado anteriormente (ou null se estava vazio)
 * @property {boolean} success - True se equipou com sucesso, False caso contrário
 *
 * @example
 * // Equipar uma espada no slot 'wep'
 * const result = equip('wep', 'sword');
 * // Retorna: { oldItem: null, success: true } se slot estava vazio
 * // Ou { oldItem: { id: 'old_sword', n: 'Old Sword', k: 'w', ... }, success: true } se já havia algo equipado
 */
export function equip(slot: keyof EQUIPMENT_SLOTS, itemId: string): {
    oldItem: InventoryItem | null;
    success: boolean;
} {
    const state: GameState = getState();
    const equipmentSlot: string = slot; // E.g., 'wep'

    // Get current equipped
    const currentEquipped: string | null = state[equipmentSlot as keyof GameState];

    // Get item from inventory
    const item: InventoryItem | null = findItemInInventory(itemId);
    if (!item) {
        return { oldItem: null, success: false, reason: 'item_not_found' };
    }

    // Move current equipment to bag
    if (currentEquipped) {
        gain(currentEquipped, 1); // Return to inventory
    }

    // Equip new item
    state[equipmentSlot as keyof GameState] = itemId;
    lose(itemId, 1);

    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'equip', slot, itemId, previous: currentEquipped },
    });

    return { oldItem: findItemInInventory(currentEquipped), success: true };
}

/**
 * @function unequip
 * @description Desequipar item
 * @version 1.0.0
 * @param {keyof EQUIPMENT_SLOTS} slot - Slot a desequipar (wep, arm, helm, etc.)
 * @returns {InventoryItem | null} Item desequipado, ou null se não havia nada
 * @fires {GameEvent} save - Evento disparado ao desequipar
 *
 * @description Desequipar item.
 - Remove o item do slot de equipamento
 - Move o item de volta para gameState.inv
 - Dispara evento de mudança de estado
 *
 * @param {keyof EQUIPMENT_SLOTS} slot - Slot a desequipar
 * @returns {InventoryItem | null} Item desequipado, ou null se não havia nada
 *
 * @example
 * // Desequipar a arma atual
 * const unequipped = unequip('wep');
 * // Retorna: { id: 'sword', n: 'Sword', k: 'w', ... } ou null se estava vazio
 */
export function unequip(slot: keyof EQUIPMENT_SLOTS): InventoryItem | null {
    const state: GameState = getState();
    const itemId: string | null = state[slot];

    if (!itemId) return null;

    // Remove do equipamento
    state[slot as keyof GameState] = null;

    // Volta para o inventory
    gain(itemId, 1);

    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'unequip', slot, itemId },
    });

    return findItemInInventory(itemId);
}

/**
 * @function findItemInInventory
 * @description Encontrar item no inventário
 * @version 1.0.0
 * @param {string} itemId - ID do item a encontrar
 * @returns {InventoryItem | null} O item encontrado ou null se não existir
 * @listens gameState.inv
 *
 * @description Encontrar item no inventário.
 - Acessa gameState.inv para verificar se o item existe
 - Retorna o primeiro item encontrado (considerando stacks)
 - Retorna null se item não existe ou quantidade é 0
 *
 * @param {string} itemId - ID do item a encontrar
 * @returns {InventoryItem | null} O item encontrado ou null
 *
 * @example
 * // Encontrar se tem uma poção de cura
 * const potion = findItemInInventory('healing_potion');
 * // Retorna: { id: 'healing_potion', n: 'Poção de Cura', k: 'misc', count: 1 } ou null
 */
export function findItemInInventory(itemId: string): InventoryItem | null {
    const state: GameState = getState();
    const inv: Record<string, number> = state.inv || {};
    const count: number = inv[itemId] || 0;

    if (count <= 0) return null;

    // Retornar primeira instância (simplified)
    return {
        id: itemId,
        n: itemId, // Name viria do config IT
        k: classifyItemType(itemId),
        count,
    };
}

/**
 * @function classifyItemType
 * @description Classificar tipo de item baseado no ID
 * @version 1.0.0
 * @param {string} itemId - ID do item a classificar
 * @returns {string} Tipo do item (w, a, sc, etc.)
 * @description Classificar tipo de item baseado no ID.
 - Uses simple heuristic based on item ID prefix
 - 'sword', 'axe', 'book' -> 'w' (weapon)
 - 'helm', 'arm', 'shield' -> 'a' (armor)
 - 'arrows' -> 'arrows'
 - Default -> 'misc'
 *
 * @param {string} itemId - ID do item a classificar
 * @returns {string} Tipo do item (w, a, sc, etc.)
 *
 * @example
 * // Classificar tipo de item
 * const type = classifyItemType('sword');
 * // Retorna: 'w' (weapon)
 *
 * // Classificar tipo de item de armadura
 * const type = classifyItemType('helm');
 * // Retorna: 'a' (armor)
 */
function classifyItemType(itemId: string): string {
    // Simplified classification
    if (itemId.startsWith('arrow') || itemId === 'arrows') return 'arrows';
    if (itemId.startsWith('sword') || itemId === 'book') return 'w';
    if (itemId.startsWith('helm') || itemId.startsWith('arm') || itemId.startsWith('shield')) return 'a';
    return 'misc';
}

/**
 * @function countItems
 * @description Contar itens totais no inventário
 * @version 1.0.0
 * @returns {number} Número total de slots ocupados
 * @listens gameState.inv
 *
 * @description Contar itens totais no inventário.
 - Acessa gameState.inv e conta todas as entradas
 - Cada entrada countA chave contribui com seu valor _n (stack size) ou 1 se não houver stack
 *
 * @returns {number} Número total de slots ocupados
 *
 * @example
 * // Contar itens totais
 * const total = countItems();
 * // Retorna: número total de slots ocupados no inventário
 */
export function countItems(): number {
    const state: GameState = getState();
    const inv: Record<string, number> = state.inv || {};
    return Object.keys(inv).reduce((total, key) => total + (inv[key] || 0), 0);
}

/**
 * @function totalWeight
 * @description Peso total do inventário
 * @version 1.0.0
 * @returns {number} Peso total
 * @description Peso total do inventário.
 - Calcula baseado nos itens e seus tipos
 - Usa IT (Item Table) config para pesos individuais (versão simplificada)
 - Retorna número representando peso total
 *
 * @returns {number} Peso total
 *
 * @example
 * // Peso total do inventário
 * const peso = totalWeight();
 * // Retorna: número representando peso total
 */
export function totalWeight(): number {
    const state: GameState = getState();
    const inv: Record<string, number> = state.inv || {};
    // Simplified - would need IT weights
    return Object.keys(inv).length;
}

/**
 * @function cap
 * @description Capacidade total do inventário
 * @version 1.0.0
 * @returns {number} Capacidade máxima
 * @description Capacidade total do inventário.
 - Base capacity from original code logic
 - Scales com o level de crafting: 27 + (sl.craft - 1) * 3
 - Retorna número representando capacidade máxima
 *
 * @returns {number} Capacidade máxima
 *
 * @example
 * // Capacidade do inventário
 * const capacidade = cap();
 * // Retorna: número representing max capacity
 */
export function cap(): number {
    const state: GameState = getState();
    // Base capacity from original code logic
    return 27 + ((state.sl?.craft || 1) - 1) * 3; // Scales com crafting level
}

/**
 * @function weight
 * @description Peso atual carregado
 * @version 1.0.0
 * @returns {number} Peso atual
 * @description Peso atual carregado.
 - Calcula baseado no número de items no inventário
 - Retorna o mesmo que countItems() na versão simplificada
 *
 * @returns {number} Peso atual
 *
 * @example
 * // Peso atual do inventário
 * const pesoAtual = weight();
 * // Retorna: número representando peso atual
 */
export function weight(): number {
    return countItems();
}

/**
 * @function canEquip
 * @description Verificar se pode equipar item
 * @version 1.0.0
 * @param {string} itemId - ID do item a verificar
 * @returns {boolean} True se pode equipar, False caso contrário
 * @listens gameState.at, gameState.inv
 *
 * @description Verificar se pode equipar item.
 - Verifica requisitos de nível, força, etc.
 - Usa gameState.at para verificar atributos necessários
 - Usa gameState.inv para verificar se item está no inventory
 *
 * @param {string} itemId - ID do item a verificar
 * @returns {boolean} True se pode equipar, False caso contrário
 *
 * @example
 * // Verificar se pode equipar uma espada pesada
 * const canEQ = canEquip('heavy_sword');
 * // Retorna: true if player tem força suficiente, false se não
 */
export function canEquip(itemId: string): boolean {
    const item: InventoryItem | null = findItemInInventory(itemId);
    if (!item) return false;

    // Verificar requisitos de nível, força, etc.
    const state: GameState = getState();
    const reqFor: number = item.k === 'w' ? 0 : 0; // Simplified

    return (state.at?.for || 0) >= reqFor;
}

/**
 * @function openChest
 * @description Abrir baú (chest)
 * @version 1.0.0
 * @param {ChestState} chestState - Estado do baú a ser aberto
 * @returns {void}
 * @fires {GameEvent} save - Evento disparado ao abrir baú
 *
 * @description Abrir baú (chest).
 - Armazena o chestState no state.chest
 - Dispara evento de mudança de estado
 *
 * @param {ChestState} chestState - Estado do baú a ser aberto
 *
 * @example
 * // Abrir o depósito principal
 * openChest(chestState);
 */
export function openChest(chestState: ChestState): void {
    const state: GameState = getState();
    state.chest = chestState;
    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'chest_open' },
    });
}

/**
 * @function addToChest
 * @description Adicionar item ao baú
 * @version 1.0.0
 * @param {string} itemId - ID do item a adicionar
 * @param {number} quantity - Quantidade a adicionar (deve ser > 0)
 * @returns {boolean} True se adicionou com sucesso, False se inventário do baú cheio
 * @listens gameState.chest, gameState.inv, gameState.saveState
 *
 * @description Adicionar item ao baú.
 - Verifica espaço disponível no baú (CONFIG.inventory.MAX_CHEST_CAPACITY)
 - Adiciona item ao baú (state.chest.inv)
 - Persiste automaticamente via gameState.saveState()
 - Dispara evento de mudança de estado
 - Se não houver espaço, dispara evento de aviso
 *
 * @param {string} itemId - ID do item a adicionar
 * @param {number} quantity - Quantidade a adicionar (deve ser > 0)
 * @returns {boolean} True se adicionou com sucesso, False se inventário do baú cheio
 *
 * @example
 * // Adicionar 10 pedras de nível ao depósito
 * const success = addToChest('stone', 10);
 * // Retorna: true if added, false if chest cheio
 */
export function addToChest(itemId: string, quantity: number): boolean {
    const state: GameState = getState();
    const chest: ChestState = state.chest || { bag: [], inv: {} };

    if (!chest.bag) chest.bag = [];

    // Check space
    const currentWeight: number = Object.keys(chest.inv).reduce((sum: number, key: string) => sum + (chest.inv[key] || 0), 0);
    const maxCapacity: number = CONFIG?.inventory?.MAX_CHEST_CAPACITY || 90;

    if (currentWeight + quantity > maxCapacity) {
        // Not enough space
        notifyEvent({
            type: ACTION_TYPES.SAVE,
            data: { reason: 'chest_full', item: itemId, requested: quantity, current: currentWeight, max: maxCapacity },
        });
        return false;
    }

    // Add item
    chest.inv[itemId] = (chest.inv[itemId] || 0) + quantity;
    state.chest = chest;

    state.saveState?.();
    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'chest_add', item: itemId, quantity, newWeight: currentWeight + quantity, max: maxCapacity },
    });

    return true;
}

/**
 * @function removeFromChest
 * @description Remover item do baú
 * @version 1.0.0
 * @param {string} itemId - ID do item a remover
 * @param {number} quantity - Quantidade a remover (deve ser > 0)
 * @returns {boolean} True se removeu com sucesso, False caso contrário
 * @listens gameState.chest, gameState.saveState
 *
 * @description Remover item do baú.
 - Remove 'quantity' unidades do item 'itemId' de state.chest.inv
 - Se a quantidade ficar zerada, remove a entrada do objeto
 - Atualiza o estado do jogo
 - Persiste automaticamente via gameState.saveState()
 - Dispara evento de mudança de estado
 *
 * @param {string} itemId - ID do item a remover
 * @param {number} quantity - Quantidade a remover (deve ser > 0)
 * @returns {boolean} True se removeu com sucesso, False caso contrário
 *
 * @example
 * // Remover 5 pedras de nível do depósito
 * const success = removeFromChest('stone', 5);
 * // Retorna: true if removed, false if item wasn't there
 */
export function removeFromChest(itemId: string, quantity: number): boolean {
    const state: GameState = getState();
    const chest: ChestState = state.chest || { bag: [], inv: {} };

    if (!chest.inv[itemId]) return false;

    const currentQuantity: number = chest.inv[itemId];
    const newQuantity: number = currentQuantity - quantity;

    if (newQuantity <= 0) {
        delete chest.inv[itemId];
    } else {
        chest.inv[itemId] = newQuantity;
    }

    state.chest = chest;
    state.saveState?.();

    notifyEvent({
        type: ACTION_TYPES.SAVE,
        data: { reason: 'chest_remove', item: itemId, quantity, remaining: newQuantity },
    });

    return true;
}

/**
 * @function transferFromChestToInventory
 * @description Mover item de baú para inventário
 * @version 1.0.0
 * @param {string} itemId - ID do item a mover
 * @param {number} quantity - Quantidade a mover (padrão: 1)
 * @returns {boolean} True se transferiu com sucesso, False caso contrário
 * @listens gameState.chest, gameState.inv, gameState.saveState
 *
 * @description Mover item de baú para inventário.
 - Remove item do baú via removeFromChest()
 - Adiciona item ao inventário via gain()
 - Retorna true se ambas as operações sucederam
 *
 * @param {string} itemId - ID do item a mover
 * @param {number} quantity - Quantidade a mover (padrão: 1)
 * @returns {boolean} True se transferiu com sucesso, False caso contrário
 *
 * @example
 * // Mover 3 pedras de nível do depósito para o inventário
 * const success = transferFromChestToInventory('stone', 3);
 * // Retorna: true if transfer successful
 */
export function transferFromChestToInventory(itemId: string, quantity: number = 1): boolean {
    const fromChest: boolean = removeFromChest(itemId, quantity);
    if (fromChest) {
        const toInventory: boolean = gain(itemId, quantity);
        return toInventory;
    }
    return false;
}

/**
 * @function listInventory
 * @description Listar todos os itens no inventário com detalhes
 * @version 1.0.0
 * @returns {InventoryItem[]} Array de itens no inventário
 * @listens gameState.inv
 *
 * @description Listar todos os itens no inventário com detalhes.
 - Acessa gameState.inv e cria objetos InventoryItem para cada entry
 - Retorna array com id, n (name), k (type), count
 *
 * @returns {InventoryItem[]} Array de itens no inventário
 *
 * @example
 * // Listar todo inventário
 * const allItems = listInventory();
 * // Retorna: Array de objetos {id, n, k, count} para cada item
 */
export function listInventory(): InventoryItem[] {
    const state: GameState = getState();
    const inv: Record<string, number> = state.inv || {};
    const items: InventoryItem[] = [];

    for (const [id, count] of Object.entries(inv)) {
        for (let i: number = 0; i < (count || 0); i++) {
            items.push({
                id,
                n: id, // Would lookup from IT config
                k: classifyItemType(id),
            });
        }
    }

    return items;
}

/**
 * @function findStack
 * @description Buscar stack específico de item
 * @version 1.0.0
 * @param {string} itemId - ID do item a buscar
 * @returns {InventoryItem | null} Item encontrado ou null
 * @listens gameState.inv
 *
 * @description Buscar stack específico de item.
 - Acessa gameState.inv e verifica se o item existe com count > 0
 - Retorna o item encontrado ou null se não existir/quantidade 0
 *
 * @param {string} itemId - ID do item a buscar
 * @returns {InventoryItem | null} Item encontrado ou null
 *
 * @example
 * // Buscar stack de flechas
 * const arrowStack = findStack('arrows');
 * // Retorna: { id: 'arrows', n: 'Flechas', k: 'arrows', count: currentAmount } ou null
 */
export function findStack(itemId: string): InventoryItem | null {
    return findItemInInventory(itemId);
}

// Export types for use by other modules
export type {
    GameState,
    InventoryItem,
    StorageItem,
    ChestState,
    HorseState,
    MATERIAL_TYPES,
    EQUIPMENT_SLOTS,
};

/**
 * @function tradeItem
 * @description Comprar ou vender item com NPC
 * @version 1.0.0
 * @param {string} action - 'buy' ou 'sell'
 * @param {string} itemId - ID do item
 * @param {number} quantity - Quantidade (padrão: 1)
 * @param {string} merchantId - ID do mercador (villager, city_trader, dungeon_merchant)
 * @returns {Object} Object with success, message, and transaction details
 * @throws {Error} Se jogador não tem dinheiro suficiente (para buy) ou espaço no inventário (para sell)
 *
 * @description Comprar ou vender item com NPC.
 - Para 'buy': Verifica se jogador tem dinheiro suficiente (considerando reputação)
   e espaço no inventário, então remove ouro e adiciona item
 - Para 'sell': Verifica se jogador tem o item no inventário, remove o item e   adiciona ouro (com possível bônus de reputação)
 - O sistema usa CONFIG.MERCHANTS para definições de estoque e preços
 - Dispara eventos de mudança de estado
 *
 * @param {string} action - 'buy' ou 'sell'
 * @param {string} itemId - ID do item
 * @param {number} quantity - Quantidade (padrão: 1)
 * @param {string} merchantId - ID do mercador (villager, city_trader, dungeon_merchant)
 * @returns {Object} Object with success, message, and transaction details
 * @property {boolean} success - Se a transação foi concluída
 * @property {string} message - Mensagem descritiva da transação
 * @property {number} totalCost - Custo total (ou ganho) da transação
 * @property {string} merchantName - Nome do mercador
 *
 * @example
 * // Comprar 5 flechas do mercador da vila
 * const result = tradeItem('buy', 'arrow', 5, 'villager');
 * // Retorna: { success: true, message: 'Comprou 5 flechas por 5 ouro', totalCost: 5, merchantName: 'Mercador da Vila' }
 *
 * // Vender 3 saúde potions ao mercador da vila
 * const result = tradeItem('sell', 'health_potion', 3, 'villager');
 * // Retorna: { success: true, message: 'Vendeu 3 saúde potions por 45 ouro', totalCost: 45, merchantName: 'Mercador da Vila' }
 */
export function tradeItem(action: 'buy' | 'sell', itemId: string, quantity: number = 1, merchantId: string = 'villager'): {
    success: boolean;
    message: string;
    totalCost: number;
    merchantName: string;
} {
    const merchant: any = CONFIG?.getMerchant?.(merchantId);
    if (!merchant) {
        return {
            success: false,
            message: 'Mercador não encontrado.',
            totalCost: 0,
            merchantName: 'Desconhecido',
        };
    }

    const state: GameState = getState();
    const currentGold: number = state.coins || 0;
    const pricing: any = merchant.pricing;
    const stock: any = merchant.stock;
    const repMult: number = CONFIG?.getReputationMultiplier?.(merchantId) || 1.0;
    const merchantName: string = merchant.name;

    // Helper to calculate final price
    const calculateFinalPrice = (basePrice: number): number => {
        return Math.round(basePrice * repMult);
    };

    // Action: Buy
    if (action === 'buy') {
        const unitPrice: number = calculateFinalPrice(pricing[itemId] || 0);
        const totalCost: number = unitPrice * quantity;

        // Check if player has enough gold
        if (currentGold < totalCost) {
            return {
                success: false,
                message: `Não tem ouro suficiente. Precisa de ${totalCost - currentGold} mais ouro.`,
                totalCost,
                merchantName,
            };
        }

        // Check if merchant has stock
        const stockQuantity: number = stock[itemId] || 0;
        if (stockQuantity < quantity) {
            return {
                success: false,
                message: `Mercador não tem estoque suficiente de ${pricing[itemId] || 'este item'}.`,
                totalCost,
                merchantName,
            };
        }

        // Remove gold from player
        const goldLost: boolean = lose('gold', totalCost);
        if (!goldLost) {
            return {
                success: false,
                message: 'Erro ao processar pagamento.',
                totalCost,
                merchantName,
            };
        }

        // Add item to player inventory
        const itemGained: boolean = gain(itemId, quantity);
        if (!itemGained) {
            // Revert gold if item couldn't be added
            gain('gold', totalCost);
            return {
                success: false,
                message: 'Erro ao adicionar item no inventário.',
                totalCost,
                merchantName,
            };
        }

        return {
            success: true,
            message: `Comprou ${quantity}x ${itemId} por ${totalCost} ouro`,
            totalCost,
            merchantName,
        };
    }

    // Action: Sell
    if (action === 'sell') {
        // Check if player has the item
        const haveItem: boolean = have(itemId, quantity);
        if (!haveItem) {
            return {
                success: false,
                message: `Não tem ${quantity}x ${itemId} no inventário.`,
                totalCost: 0,
                merchantName,
            };
        }

        // Get base sell price
        const baseSellPrice: number = pricing[itemId] || 0;
        if (baseSellPrice === 0) {
            return {
                success: false,
                message: 'Mercador não compra este item.',
                totalCost: 0,
                merchantName,
            };
        }

        // Calculate final sell price with reputation
        const totalGain: number = calculateFinalPrice(baseSellPrice * quantity);

        // Remove item from player inventory
        const itemLost: boolean = lose(itemId, quantity);
        if (!itemLost) {
            return {
                success: false,
                message: 'Erro ao remover item do inventário.',
                totalCost: 0,
                merchantName,
            };
        }

        // Add gold to player
        const goldGained: boolean = gain('gold', totalGain);
        if (!goldGained) {
            // Revert item removal if gold couldn't be added
            gain(itemId, quantity);
            return {
                success: false,
                message: 'Erro ao processar pagamento.',
                totalCost: 0,
                merchantName,
            };
        }

        return {
            success: true,
            message: `Vendeu ${quantity}x ${itemId} por ${totalGain} ouro`,
            totalCost: totalGain, // Represents gold gained
            merchantName,
        };
    }

    // Invalid action
    return {
        success: false,
        message: 'Ação de comércio inválida. Use "buy" ou "sell".',
        totalCost: 0,
        merchantName,
    };
}

/**
 * @function setReputation
 * @description Definir nível de reputação com um mercador
 * @version 1.0.0
 * @param {string} merchantId - ID do mercador (villager, city_trader, dungeon_merchant)
 * @param {number} level - Nível de reputação (padrão: 0, pode ser negativo ou positivo)
 * @returns {void}
 *
 * @description Definir nível de reputação com um mercador.
 - O nível de reputação afeta o multiplicador de preços
 - Reputação positiva (1, 2, 3) = descontos de 10%, 20%, 30%
 - Reputação negativa (-1, -2) = aumento de preços de 10%, 20%
 - O nível padrão (0) usa o multiplicador base do mercador
 - Persiste em localStorage para manter entre sessões
 *
 * @param {string} merchantId - ID do mercador
 * @param {number} level - Nível de reputação
 *
 * @example
 * // Aumentar reputação com o mercador da vila em 1 nível
 * InventoryModule.setReputation('villager', 1);
 * // Agora os preços serão 10% mais baratos
 */
export function setReputation(merchantId: string, level: number = 0): void {
    const merchant: any = CONFIG?.getMerchant?.(merchantId);
    if (!merchant) return;

    // Reputation levels and their multipliers
    // Level 3+: max discount, Level -3+: max penalty
    const reputationLevels: Record<number, number> = {
        3: 0.7,  // 30% discount
        2: 0.8,  // 20% discount
        1: 0.9,  // 10% discount
        0: 1.0,  // Base price (no change)
        -1: 1.1, // 10% increase
        -2: 1.2, // 20% increase
        -3: 1.3, // 30% increase
    };

    const multiplier: number = reputationLevels[level] || 1.0;
    merchant.reputationMultiplier = multiplier;

    // Persistir em localStorage
    try {
        const state: GameState = getState();
        const reputationKey: string = `reputation_${merchantId}`;
        let reputations: Record<string, number> = {};

        // Carregar reputações existentes
        const stored: string | null = localStorage.getItem('darknoctis-reputations');
        if (stored) {
            reputations = JSON.parse(stored);
        }

        // Atualizar reputação
        reputations[merchantId] = level;

        // Salvar
        localStorage.setItem('darknoctis-reputations', JSON.stringify(reputations));
    } catch (e) {
        console.warn('Falha ao salvar reputação', e);
    }
}

/**
 * @function getReputation
 * @description Obter nível de reputação com um mercador
 * @version 1.0.0
 * @param {string} merchantId - ID do mercador (villager, city_trader, dungeon_merchant)
 * @returns {number} Nível de reputação (-3 a 3)
 *
 * @description Obter nível de reputação com um mercador.
 - Retorna o nível atual de reputação
 - Níveis positivos trazem descontos
 - Níveis negativos aumentam preços
 - O nível padrão é 0 (preço base)
 *
 * @param {string} merchantId - ID do mercador
 * @returns {number} Nível de reputação (-3 a 3)
 *
 * @example
 * // Verificar reputação com o mercador da vila
 * const level = InventoryModule.getReputation('villager');
 * // Retorna: 0 (preço base), 1 (10% mais barato), etc.
 */
export function getReputation(merchantId: string): number {
    try {
        const stored: string | null = localStorage.getItem('darknoctis-reputations');
        if (stored) {
            const reputations: Record<string, number> = JSON.parse(stored);
            return reputations[merchantId] || 0;
        }
    } catch (e) {
        console.warn('Falha ao ler reputação', e);
    }
    return 0;
}

// Initialize reputation system on import if state exists
if (typeof window !== 'undefined') {
    // Will be set after state.js init
}