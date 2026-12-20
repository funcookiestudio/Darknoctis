// src/types.js - Tipos e Interfaces do jogo Darknoctis
// Módulo com JSDoc completo para tipagem estática em JavaScript
// Definições de tipos TypeScript-style em JavaScript para tipagem estática

/**
 * @module types
 * @description Tipos e interfaces TypeScript-style em JavaScript para o jogo Darknoctis
 * @version 1.0.0
 */

 /**
  * @typedef {Object} GameState
  * @description Estado base do jogo - todas as propriedades do objeto G (game state)
  * @version 1.0.0
  * @property {string} id - ID do personagem
  * @property {string} name - Nome do personagem
  * @property {'m' | 'f'} gender - Género do personagem
  * @property {LookState} look - Estado da aparência do personagem
  * @property {number} level - Nível do personagem
  * @property {number} experience - Experiência do personagem
  * @property {number} points - Pontos de atributo disponíveis
  * @property {number} hp - Pontos de vida atuais
  * @property {number} mhp - Pontos de vida máximo
  * @property {number} mana - Mana atual
  * @property {number} maxMana - Mana máximo
  * @property {'over' | 'combat' | 'guild' | 'peaks'} view - Vista/cenário atual
  * @property {number} turn - Número do turno
  * @property {boolean} busy - Se o personagem está ocupado (em ação)
  * @property {string} note - Nota/mensagem atual do jogo
  * @property {string} wep - Arma equipada (shorthand GS.wep)
  * @property {string} arm - Peitoral equipado (shorthand GS.arm)
  * @property {string} helm - Elmo equipado (shorthand GS.helm)
  * @property {string} cape - capa equipada (shorthand GS.cape)
  * @property {string} shield - escudo equipado (shorthand GS.shield)
  * @property {string} pants - calça equipada (shorthand GS.pants)
  * @property {string} boots - botas equipadas (shorthand GS.boots)
  * @property {Record<string, number>} inv - Inventário (item IDs e quantidades)
  * @property {Array<Item>} bag - Itens da bolsa
  * @property {ChestState} chest - Estado do baú
  * @property {ChestState} opChest - Baú operacional
  * @property {Record<string, ChestState>} opChests - Outros baús operacionais
  * @property {HorseState} horse - Estado do cavalo
  * @property {string} ctab - Category tab de crafting (weapon/armor/misc)
  * @property {string} atab - Attribute tab de crafting (mage/war/hunt)
  * @property {string} wtab - Weapon subcategory (melee/ranged/magic)
  * @property {Record<string, number>} sl - Níveis de skill (craft, up, chest, etc.)
  * @property {Record<string, number>} sl_max - Níveis máximos desbloqueados
  * @property {Record<string, number>} at - Atributos atuais (vit, for, agi, des, vamp, lobo, int)
  * @property {Record<string, number>} fr - Níveis anteriores (para reset)
  * @property {boolean} wflag - Flag wilderness
  * @property {boolean} dflag - Dungeon flag
  * @property {string} loc - Localização atual
  * @property {boolean} wolf - Se está em forma de lobo
  * @property {number} lyc - Level de licantropia
  * @property {number} water - Level de água (0-100)
  * @property {number} coins - Moedas do jogador
  * @property {Array<any>} log - Log de eventos
  * @property {string} cmsg - Current message
  * @property {Record<string, any>} slots - Slot data cache
  */

/**
  * @typedef {Object} LookState
  * @description Estado de aparência/look do personagem
  * @version 1.0.0
  * @property {string} skin - Cor da pele
  * @property {string} hair - Cor do cabelo
  * @property {string} hairStyle - Estilo do cabelo
  * @property {string} beard - Estilo da barba
  * @property {string} beardColor - Cor da barba
  * @property {string} name - Nome do personagem
  */

/**
  * @typedef {Object} InventoryItem
  * @description Item no inventário do jogador
  * @version 1.0.0
  * @property {string} id - Identificador do item
  * @property {string} n - Nome do item
  * @property {string} k - Tipo do item (w=weapon, a=armor, sc=scroll, misc=misc)
  * @property {number} [tier] - Nível/tier do item (opcional)
  * @property {number} [dur] - Durabilidade atual (opcional)
  * @property {number} [max] - Durabilidade máxima (opcional)
  * @property {string} [fx] - Efeito/propriedade (para itens encantados, opcional)
  * @property {boolean} [book] - Se é um grimório (opcional)
  * @property {number} [plus] - Level + do item (opcional)
  */

/**
  * @typedef {Object} StorageItem
  * @description Item no baú/storage
  * @version 1.0.0
  * @property {string} id - Identificador do item
  * @property {string} n - Nome do item
  * @property {string} k - Tipo do item
  * @property {string} [fx] - Efeito/propriedade (opcional)
  * @property {number} [lv] - Level para stones/gear (opcional)
  * @property {number} [dur] - Durabilidade (opcional)
  * @property {number} [max] - Durabilidade máxima (opcional)
  * @property {number} _n - Contagem/stack size (opcional)
  */

/**
  * @typedef {Object} ChestState
  * @description Estado do baú (chest)
  * @version 1.0.0
  * @property {Array<StorageItem>} bag - Itens no bag do baú
  * @property {Record<string, number>} inv - Inventário do baú (quantidades)
  * @property {Array<number>} skw - Níveis de conhecimento de stones de água
  */

/**
  * @typedef {Object} HorseState
  * @description Estado do cavalo
  * @version 1.0.0
  * @property {number} hu - Fome (hunger, 0-100)
  * @property {number} th - Sede (thirst, 0-100)
  * @property {number} st - Status flag
  * @property {number} z - Dias sem água
  * @property {Record<string, number>} hfeed - Alimentação do cavalo (wheat/apple counts)
  * @property {number} htank - Level de água no tanque (0-100)
  */

/**
  * @typedef {Object} Recipe
  * @description Dados de uma receita de crafting
  * @version 1.0.0
  * @property {string} id - Identificador da receita
  * @property {string} n - Nome da receita
  * @property {string} cost - Custo de exibição do crafting
  * @property {Record<string, number>} need - Materiais necessários {materiais: quantidade}
  * @property {string} [build] - Alvo de build (opcional)
  * @property {number} [skin] - Nível de pele necessário (opcional)
  * @property {boolean} [forge] - Se requer ferraria (opcional)
  * @property {boolean} [stove] - Se requer forno (opcional)
  * @property {boolean} [repair] - Se requer reparo (opcional)
  * @property {[string, number][]} [additional] - Propriedades adicionais (opcional)
  */

/**
  * @typedef {Object} AttributeConfig
  * @description Configuração de um atributo individual
  * @version 1.0.0
  * @property {string} name - Nome exibido do atributo
  * @property {string} emoji - Emoji representando o atributo
  * @property {string} [desc] - Descrição do efeito
  * @property {number} [value] - Valor base do efeito
  * @property {number} [carryBonus] - Bônus de carga (ex: força)
  * @property {number} [maxLevel] - Level máximo do atributo (opcional)
  * @property {string[]} [abilities] - Habilidades desbloqueadas por level (opcional)
  */

/**
  * @typedef {Object} ACTION_TYPES
  * @description Tipos de ações eventos no jogo
  * @version 1.0.0
  * @property {string} MOVE - Movimentação/navigação
  * @property {string} ENTER - Entrar em área/local
  * @property {string} ATTACK - Ação de combate
  * @property {string} USE_SKILL - Usar habilidade
  * @property {string} FLEE - Fugir do combate
  * @property {string} EQUIP - Equipar item
  * @property {string} UNEQUIP - Desequipar item
  * @property {string} DROP - Dropar item
  * @property {string} PICKUP - Pegar item
  * @property {string} CRAFT - Crafting/fabricação
  * @property {string} RECIPE - Seleção de receita
  * @property {string} REPAIR - Reparar equipamento
  * @property {string} ENCHANT - Encantar equipamento
  * @property {string} DISMANTLE - Desmontar/desmontar
  * @property {string} FEED - Alimentar cavalo
  * @property {string} WATER - Dar água ao cavalo
  * @property {string} STABLE - Estável/cuidar do cavalo
  * @property {string} SAVE - Salvar jogo
  * @property {string} LOAD - Carregar jogo
  * @property {string} EDIT_CHAR - Editar personagem
  * @property {string} OPEN - Abrir tela/interface
  * @property {string} CLOSE - Fechar tela/interface
  * @property {string} TAB_SWITCH - Mudar aba/tab
  */

/**
  * @typedef {Object} GameEvent
  * @description Evento do sistema de eventos do jogo
  * @version 1.0.0
  * @property {ACTION_TYPES} type - Tipo do evento
  * @property {string} [target] - Alvo da ação (opcional)
  * @property {string} [source] - Fonte da ação (opcional)
  * @property {any} [data] - Dados adicionais do evento (opcional)
  * @property {number} [timestamp] - Timestamp do evento (opcional)
  */

/**
  * @typedef {Object} MATERIAL_TYPES
  * @description Tipos de materiais usados em crafting e anvil
  * @version 1.0.0
  * @property {string} IRON - Ferro
  * @property {string} LEATHER - Couro
  * @property {string} CLOTH - Pano
  * @property {string} WOOD - Madeira
  * @property {string} STONE - Pedra
  * @property {string} GRIMOIRE - Livro/grimório
  * @property {string} GAMB - Gambeson (armadura de couro curto)
  * @property {string} MAIL - Malha (armadura de anéis)
  * @property {string} PLATE - Placas (armadura de placas)
  * @property {string} SWORD - Espada
  * @property {string} AXE - Machado
  * @property {string} CAJADO - Cajado
  * @property {string} BOW - Arco
  * @property {string} XBOW - Xarrete/ballista
  * @property {string} ARROWS - Flechas
  */

/**
  * @typedef {Object} ENCHANT_EFFECTS
  * @description Efeitos de encantamento disponíveis
  * @version 1.0.0
  * @property {string} FIRE - Fogo
  * @property {string} ICE - Gelo
  * @property {string} THUNDER - Trovão
  * @property {string} POISON - Veneno
  * @property {string} NONE - Sem efeito
  * @property {Object.<string, string>} PREFIXES - Prefixos de efeito para armas
  *   @property {string} FIRE - 'de fogo'
  *   @property {string} ICE - 'de gelo'
  *   @property {string} POISON - 'envenenado'
  *   @property {string} THUNDER - 'de trovão'
  */

/**
  * @typedef {Object} GAME_LOCATIONS
  * @description Localizações disponíveis no jogo
  * @version 1.0.0
 * @property {string} OVERWORLD - 'over'
 * @property {string} COMBAT - 'combat'
 * @property {string} GUILD - 'guild'
 * @property {string} PEAKS - 'peaks'
 * @property {string} VILLAGE - 'village'
 * @property {string} DUNGEON - 'dungeon'
 */

/**
  * @typedef {Object} SLOT_TYPES
  * @description Tipos de slots de equipamento
  * @version 1.0.0
 * @property {string} WEAPON - 'wep'
 * @property {string} ARMOR - 'arm'
 * @property {string} HELMET - 'helm'
 * @property {string} CAPE - 'cape'
 * @property {string} SHIELD - 'shield'
 * @property {string} PANTS - 'pants'
 * @property {string} BOOTS - 'boots'
 */

/**
  * @typedef {Object} EQUIPMENT_SLOTS
  * @description Mapeamento de slots de equipamento pelo objeto GS
  * @version 1.0.0
 * @property {string} weapon - 'wep'
 * @property {string} armor - 'arm'
 * @property {string} helmet - 'helm'
 * @property {string} cape - 'cape'
 * @property {string} shield - 'shield'
 * @property {string} pants - 'pants'
 * @property {string} boots - 'boots'
 */

/**
  * @typedef {Object} ACTION_EVENT
  * @description Evento de ação executado no jogo
  * @version 1.0.0
 * @property {ACTION_TYPES} type - Tipo da ação executada
 * @property {string} [target] - Alvo da ação (opcional)
 * @property {string} [source] - Fonte da ação (opcional)
 * @property {any} [data] - Dados adicionais (opcional)
 * @property {number} [timestamp] - Quando a ação foi executada (opcional)
 */

/**
  * @typedef {Object} COMBAT_LOG_ENTRY
  * @description Entrada no log de combate
  * @version 1.0.0
 * @property {string} message - Mensagem do evento
 * @property {boolean} isPlayer - Se foi ação do jogador (true) ou inimigo (false)
 * @property {number} [timestamp] - Quando ocorreu (opcional)
 */

/**
  * @typedef {Object} ENEMY_STATS
  * @description Estatísticas de um inimigo/monstro
  * @version 1.0.0
 * @property {number} maxHp - Pontos de vida máximo do inimigo
 * @property {number} attack - Ataque do inimigo
 * @property {number} defense - Defesa do inimigo
 * @property {number} gold - Ouro concedido ao derrotar
 * @property {number} xp - Experiência concedida ao derrotar
 * @property {string} name - Nome do inimigo
 * @property {string} emoji - Emoji representando o inimigo
 */

/**
  * @typedef {Object} EnemyData
  * @description Dados de um inimigo específico em combate
 * @version 1.0.0
 * @property {string} id - Identificador único do inimigo
 * @property {string} type - Tipo do inimigo (chave ENEMY_TYPES)
 * @property {string} name - Nome do inimigo
 * @property {string} emoji - Emoji do inimigo
 * @property {number} maxHp - PV máximo do inimigo
 * @property {number} currentHp - PV atual do inimigo
 * @property {number} attack - Ataque do inimigo
 * @property {number} defense - Defesa do inimigo
 * @property {number} gold - Ouro ao derrotá-lo
 * @property {number} xp - XP ao derrotá-lo
 */

/**
  * @typedef {Object} COMBAT_STATE
  * @description Estado atual do combate
 * @version 1.0.0
 * @property {EnemyData} enemy - Dados do inimigo atual
 * @property {number} playerHp - PV do jogador no combate
 * @property {number} playerMaxHp - PV máximo do jogador
 * @property {number} playerMana - Mana do jogador no combate
 * @property {number} playerMaxMana - Mana máxima do jogador
 * @property {'player' | 'enemy'} turn -whose turn é agora
 * @property {boolean} battleOver - Se o combate terminou
 * @property {'win' | 'loss' | 'flee' | null} result - Resultado do combate
 * @property {Array<COMBAT_LOG_ENTRY>} log - Log de eventos do combate
 * @property {boolean} escaped - Se o jogador fugiu com sucesso
 */

/**
  * @function enumAttributeOrder
 * @description Ordem padrão dos atributos para iterção
 * @version 1.0.0
 * @type {Array.<keyof GAME_CONFIG.ATTRIBUTES>}
 * @default ['vit', 'for', 'agi', 'des', 'vamp', 'lobo', 'int']
 * @see {@link GAME_CONFIG.ATTRIBUTES} - Para as chaves dos atributos
 */
export const enumAttributeOrder = [
    'vit', 'for', 'agi', 'des', 'vamp', 'lobo', 'int',
];

/**
 * @function attributeEmojiMap
 * @description Mapa de emojis para atributos
 * @version 1.0.0
 * @type {Object.<keyof GAME_CONFIG.ATTRIBUTES, string>}
 * @default {
 *   vit: '❤️',
 *   for: '💪',
 *   agi: '💨',
 *   des: '🏹',
 *   vamp: '🧛',
 *   lobo: '🐺',
 *   int: '🔮',
 * }
 * @see {@link GAME_CONFIG.ATTRIBUTES} - Para as chaves dos atributos
 */
export const attributeEmojiMap = {
    vit: '❤️',
    for: '💪',
    agi: '💨',
    des: '🏹',
    vamp: '🧛',
    lobo: '🐺',
    int: '🔮',
};

/**
  * @function getEmojiForAttribute
  * @description Retorna o emoji associado a um atributo
  * @version 1.0.0
  * @param {keyof GAME_CONFIG.ATTRIBUTES} attr - Chave do atributo
  * @returns {string} Emoji correspondente
 * @example
 * // Obter emoji de Força
 * const emoji = getEmojiForAttribute('for');
 * // Retorna: '💪'
 */
export function getEmojiForAttribute(attr) {
    return attributeEmojiMap[attr] || '❓';
}

/**
  * @function getAttributeOrder
  * @description Retorna a ordem padrão dos atributos
  * @version 1.0.0
  * @returns {Array.<keyof GAME_CONFIG.ATTRIBUTES>} Ordem padrão
 * @example
 * // Obter ordem de atributos
 * const order = getAttributeOrder();
 * // Retorna: ['vit', 'for', 'agi', 'des', 'vamp', 'lobo', 'int']
 */
export function getAttributeOrder() {
    return enumAttributeOrder.slice(); // Return copy
}

/**
  * @exports
  * @exports GameState
  * @exports LookState
  * @exports InventoryItem
  * @exports StorageItem
  * exports ChestState
  * @exports HorseState
  * @exports Recipe
  * @exports AttributeConfig
  * @exports ACTION_TYPES
  * @exports GameEvent
  * @exports MATERIAL_TYPES
  * @exports ENCHANT_EFFECTS
  * @exports GAME_LOCATIONS
  * @exports SLOT_TYPES
  * @exports EQUIPMENT_SLOTS
  * @exports ACTION_EVENT
  * @exports COMBAT_LOG_ENTRY
  * @exports ENEMY_STATS
  * @exports EnemyData
  * @exports COMBAT_STATE
  * @exports enumAttributeOrder
  * @exports attributeEmojiMap
  * @exports getEmojiForAttribute
  * @exports getAttributeOrder
 */

// Export types for use by other modules
export type {
    GameState,
    LookState,
    InventoryItem,
    StorageItem,
    ChestState,
    HorseState,
    Recipe,
    AttributeConfig,
    ACTION_TYPES,
    GameEvent,
    MATERIAL_TYPES,
    ENCHANT_EFFECTS,
    GAME_LOCATIONS,
    SLOT_TYPES,
    EQUIPMENT_SLOTS,
    ACTION_EVENT,
    COMBAT_LOG_ENTRY,
    ENEMY_STATS,
    EnemyData,
    COMBAT_STATE,
};

/**
 * @function initTypes
 * @description Inicializa o módulo types - define constantes auxiliares
 * @version 1.0.0
 * @returns {Object} Object with helper functions
 * @example
 * // Inicializar tipos
 * const typeHelpers = initTypes();
 * // Usar typeHelpers em outros módulos
 */
function initTypes() {
    /** @lends initTypes */
    const attrKeys = Object.keys(GAME_CONFIG.ATTRIBUTES) as Array<keyof GAME_CONFIG.ATTRIBUTES>;

    /** @type {Array<keyof GAME_CONFIG.ATTRIBUTES>} */
    const defaultAttributeOrder = enumAttributeOrder;

    /** @type {Object.<keyof GAME_CONFIG.ATTRIBUTES, string>} */
    const defaultEmojiMap = attributeEmojiMap;

    return {
        /** @inner */
        getDefaultAttributeOrder: () => defaultAttributeOrder.slice(),
        /** @inner */
        getDefaultEmojiMap: () => ({ ...defaultEmojiMap }),
        /** @inner */
        getAttributeKeys: () => attrKeys.slice(),
    };
}

// Initialize helpers on module load (optional - can be called explicitly)
// const typeHelpers = initTypes();

// Export all declared types and helpers
export type {
    GameState,
    LookState,
    InventoryItem,
    StorageItem,
    ChestState,
    HorseState,
    Recipe,
    AttributeConfig,
    ACTION_TYPES,
    GameEvent,
    MATERIAL_TYPES,
    ENCHANT_EFFECTS,
    GAME_LOCATIONS,
    SLOT_TYPES,
    EQUIPMENT_SLOTS,
    ACTION_EVENT,
    COMBAT_LOG_ENTRY,
    ENEMY_STATS,
    EnemyData,
    COMBAT_STATE,
    enumAttributeOrder,
    attributeEmojiMap,
    getEmojiForAttribute,
    getAttributeOrder,
    initTypes,
};