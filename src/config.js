// src/config.js - Configurações centralizadas do jogo Darknoctis
// Módulo com JSDoc completo para tipagem e documentação de desenvolvedor
// Todas as constantes e configurações estão aqui para facilitar manutenção

/**
 * Configurações gerais do jogo
 * @namespace GAME_CONFIG
 */

/**
 * Configurações de nível e progressão
 * @constant
 * @property {number} MAX_LEVEL - Nível máximo do personagem (padrão: 150)
 * @property {number} MAX_ATTRIBUTE_LEVEL - Nível máximo individual de atributo (padrão: 10)
 * @property {number} STARTING_POINTS - Pontos inicial de atributo ao criar nível 1
 */
export const GAME_CONFIG = {
    /** Nível máximo do personagem */
    MAX_LEVEL: 150,
    /** Nível máximo individual de atributo */
    MAX_ATTRIBUTE_LEVEL: 10,
    /** Pontos iniciais de atributo ao criar personagem nível 1 */
    STARTING_POINTS: 5,
};

/**
 * @constant
 * @namespace GAME_CONFIG.ATTRIBUTES
 * @type {Object.<string, string>} - Chaves para todos os atributos do jogo
 */
GAME_CONFIG.ATTRIBUTES = {
    /** Vitalidade - +5 vida máxima por ponto */
    VIT: 'vit',
    /** Força - +4% dano corpo a corpo +2 carga por ponto */
    FOR: 'for',
    /** Agilidade - +1% esquiva +1% acerto por ponto */
    AGI: 'agi',
    /** Destreza - +1% precisão +4% dano à distância por ponto */
    DES: 'des',
    /** Vampirismo - Nv 5: mordida, Nv 10: mordida/voo/invocação máx. 10 */
    VAMP: 'vamp',
    /** Lobisomem - Nv 5: garra de sangue, Nv 10: uivo máx. 10 */
    LOBO: 'lobo',
    /** Inteligência - +4 magia máxima +4% dano cajado */
    INT: 'int',
};

/**
 * @constant
 * @namespace GAME_CONFIG.ATTRIBUTE_COST
 * @type {Object} - Custos e regras de atributos
 * @property {number} BASE - Custo base para melhorar um atributo (padrão: 1)
 * @property {number} INCREMENT - Incremento de custo a cada ponto adquirido (padrão: 1)
 * @property {number} MAX_PER_ATTRIBUTE - Máximo de pontos por atributo antes de cheats (padrão: 10)
 */
GAME_CONFIG.ATTRIBUTE_COST = {
    /** Custo base para melhorar um atributo */
    BASE: 1,
    /** Incremento de custo a cada ponto adquirido */
    INCREMENT: 1,
    /** Máximo de pontos por atributo antes de cheats */
    MAX_PER_ATTRIBUTE: 10,
};

/**
 * @constant
 * @namespace GAME_CONFIG.INVENTORY
 * @type {Object} - Configurações do sistema de inventário
 * @property {number} STARTING_SLOTS - Slots inicial do inventário do jogador (padrão: 27)
 * @property {number} MAX_CHEST_CAPACITY - Capacidade máxima do baú (padrão: 90)
 * @property {number} MIN_CHEST_CAPACITY - Capacidade mínima do baú (padrão: 50)
 * @property {number} CHEST_CAPACITY_INCREMENT - Quantidade adicionada por nível de melhoria do baú (padrão: 50)
 */
GAME_CONFIG.INVENTORY = {
    /** Slots inicial do inventário do jogador */
    STARTING_SLOTS: 27,
    /** Capacidade máxima do baú */
    MAX_CHEST_CAPACITY: 90,
    /** Capacidade mínima do baú */
    MIN_CHEST_CAPACITY: 50,
    /** Quantidade adicionada por nível de melhoria do baú */
    CHEST_CAPACITY_INCREMENT: 50,
};

/**
 * @constant
 * @namespace GAME_CONFIG.HORSE
 * @type {Object} - Configurações do sistema de cavalo
 * @property {number} HFCAP - Capacity do comedouro (padrão: 9999)
 * @property {number} WATER_PER_SIP - % de tanque que cada gole do odre enche (padrão: 5)
 * @property {number} WELL_DAILY_REFILL - % que o poço adiciona ao odre por dia (padrão: 20)
 * @property {number} MIN_WATER_TO_SLEEP - Minima de água necessária para dormir (padrão: 20)
 */
GAME_CONFIG.HORSE = {
    /** Capacity do comedouro */
    HFCAP: 9999,
    /** % de tanque que cada gole do odre enche */
    WATER_PER_SIP: 5,
    /** % que o poço adiciona ao odre por dia */
    WELL_DAILY_REFILL: 20,
    /** Minima de água necessária para dormir */
    MIN_WATER_TO_SLEEP: 20,
};

/**
 * @constant
 * @namespace GAME_CONFIG.CRAFTING
 * @type {Object} - Configurações do sistema de crafting
 * @property {number} MAX_RECIPE_LEVEL - Nível máximo de receitas de crafting (padrão: 3)
 * @property {boolean} STOVE_REQUIRED - Se o forno é necessário para algumas receitas (padrão: true)
 * @property {boolean} FORGE_REQUIRED - Se a ferraria é necessária para algumas receitas (padrão: true)
 */
GAME_CONFIG.CRAFTING = {
    /** Nível máximo de receitas de crafting */
    MAX_RECIPE_LEVEL: 3,
    /** Se o forno é necessário para algumas receitas */
    STOVE_REQUIRED: true,
    /** Se a ferraria é necessária para algumas receitas */
    FORGE_REQUIRED: true,
};

/**
 * @constant
 * @namespace GAME_CONFIG.ANVIL
 * @type {Object} - Configurações do sistema da bigorna
 * @property {number} MAX_ENCHANT_LEVEL - Nível máximo de encantamento (padrão: 10)
 * @property {number} WLMAX - Level máximo de arma para encantamento (padrão: 50)
 * @property {string[]} REPAIR_MATERIALS - Materiais válidos para conserto (padrão: ['iron', 'leather', 'cloth', 'wood'])
 * @property {string[]} ENCHANT_STONES - Tipos de pedras de encantamento disponíveis (padrão: ['Veneno', 'Gelo', 'Fogo', 'Trovão'])
 */
GAME_CONFIG.ANVIL = {
    /** Nível máximo de encantamento */
    MAX_ENCHANT_LEVEL: 10,
    /** Level máximo de arma para encantamento */
    WLMAX: 50,
    /** Materiais válidos para conserto */
    REPAIR_MATERIALS: ['iron', 'leather', 'cloth', 'wood'],
    /** Tipos de pedras de encantamento disponíveis */
    ENCHANT_STONES: ['Veneno', 'Gelo', 'Fogo', 'Trovão'],
};

/**
 * @constant
 * @namespace GAME_CONFIG.LOCATIONS
 * @type {Object.<string, string>} - Localizações disponíveis no jogo
 * @property {string} OVERWORLD - Mundo sobre (campo aberto)
 * @property {string} COMBAT - Modo de combate
 * @property {string} GUILD - Localização da guilda
 * @property {string} PEAKS - Montanhas
 * @property {string} VILLAGE - Vila
 */
GAME_CONFIG.LOCATIONS = {
    /** Mundo sobre / campo aberto */
    OVERWORLD: 'over',
    /** Modo de combate */
    COMBAT: 'combat',
    /** Localização da guilda */
    GUILD: 'guild',
    /** Montanhas */
    PEAKS: 'peaks',
    /** Vila */
    VILLAGE: 'village',
};

/**
 * @constant
 * @namespace GAME_CONFIG.RATES
 * @type {Object} - Taxas e probabilidades do jogo
 * @property {number} WATER_DECAY_RATE - Taxa de apodrecimento da comida (0.5 = 50% por dia)
 * @property {number} HORSE_FEED_CHANCE - Chance de o cavalo comer por intervalo (0.1 = 10%)
 */
GAME_CONFIG.RATES = {
    /** Taxa de apodrecimento da comida */
    WATER_DECAY_RATE: 0.5,
    /** Chance de o cavalo comer por intervalo */
    HORSE_FEED_CHANCE: 0.1,
};

/**
 * @constant
 * @namespace GAME_CONFIG.TEXTS
 * @type {Object.<string, string>} - Mensagens e textos do jogo
 * @property {string} WELCOME - Mensagem de boas-vindas
 * @property {string} NEW_GAME - Mensagem ao iniciar novo jogo
 * @property {string} SAVE_SUCCESS - Mensagem ao salvar jogo com sucesso
 * @property {string} LOAD_SUCCESS - Mensagem ao carregar jogo com sucesso
 */
GAME_CONFIG.TEXTS = {
    /** Mensagem de boas-vindas */
    WELCOME: 'Bem-vindo ao Darknoctis',
    /** Mensagem ao iniciar novo jogo */
    NEW_GAME: 'Novo jogo iniciado',
    /** Mensagem ao salvar jogo com sucesso */
    SAVE_SUCCESS: 'Jogo salvo com sucesso!',
    /** Mensagem ao carregar jogo com sucesso */
    LOAD_SUCCESS: 'Jogo carregado com sucesso!',
};

// Derived constants - computed a partir de GAME_CONFIG

/**
 * @constant
 * @namespace ATTR_NAMES
 * @type {Object.<string, string> - Nomes completos dos atributos mapeados pelas chaves
 * @version 1.0.0
 */
export const ATTR_NAMES = {
    /** Mapeia VIT => 'Vitalidade' */
    [GAME_CONFIG.ATTRIBUTES.VIT]: 'Vitalidade',
    /** Mapeia FOR => 'Força' */
    [GAME_CONFIG.ATTRIBUTES.FOR]: 'Força',
    /** Mapeia AGI => 'Agilidade' */
    [GAME_CONFIG.ATTRIBUTES.AGI]: 'Agilidade',
    /** Mapeia DES => 'Destreza' */
    [GAME_CONFIG.ATTRIBUTES.DES]: 'Destreza',
    /** Mapeia VAMP => 'Vampirismo' */
    [GAME_CONFIG.ATTRIBUTES.VAMP]: 'Vampirismo',
    /** Mapeia LOBO => 'Lobisomem' */
    [GAME_CONFIG.ATTRIBUTES.LOBO]: 'Lobisomem',
    /** Mapeia INT => 'Inteligência' */
    [GAME_CONFIG.ATTRIBUTES.INT]: 'Inteligência',
};

/**
 * @constant
 * @namespace ATTR_DISPLAY_INFO
 * @type {Object} - Informações de display para cada atributo (nome, descrição, emoji)
 * @version 1.0.0
 * @see {@link GAME_CONFIG.ATTRIBUTES} - Para as chaves dos atributos
 */
export const ATTR_DISPLAY_INFO = {
    /** Informações de display para Vitalidade */
    [GAME_CONFIG.ATTRIBUTES.VIT]: {
        /** Nome exibido do atributo */
        name: 'Vitalidade',
        /** Descrição do efeito do atributo */
        desc: '+5 de vida máxima por ponto',
        /** Emoji representando o atributo */
        emoji: '❤️',
    },
    /** Informações de display para Força */
    [GAME_CONFIG.ATTRIBUTES.FOR]: {
        /** Nome exibido do atributo */
        name: 'Força',
        /** Descrição do efeito do atributo */
        desc: '+4% de dano corpo a corpo e +2 de carga do inventário por ponto',
        /** Emoji representando o atributo */
        emoji: '💪',
    },
    /** Informações de display para Agilidade */
    [GAME_CONFIG.ATTRIBUTES.AGI]: {
        /** Nome exibido do atributo */
        name: 'Agilidade',
        /** Descrição do efeito do atributo */
        desc: '+1% de esquiva e +1% de acerto por ponto',
        /** Emoji representando o atributo */
        emoji: '💨',
    },
    /** Informações de display para Destreza */
    [GAME_CONFIG.ATTRIBUTES.DES]: {
        /** Nome exibido do atributo */
        name: 'Destreza',
        /** Descrição do efeito do atributo */
        desc: '+1% de precisão e +4% de dano à distância por ponto',
        /** Emoji representando o atributo */
        emoji: '🏹',
    },
    /** Informações de display para Vampirismo */
    [GAME_CONFIG.ATTRIBUTES.VAMP]: {
        /** Nome exibido do atributo */
        name: 'Vampirismo',
        /** Descrição do efeito do atributo */
        desc: 'Nv 5: libera a mordida · Nv 10: libera tudo (morcego, voo, invocação). Máx. 10',
        /** Emoji representando o atributo */
        emoji: '🧛',
    },
    /** Informações de display para Lobisomem */
    [GAME_CONFIG.ATTRIBUTES.LOBO]: {
        /** Nome exibido do atributo */
        name: 'Lobisomem',
        /** Descrição do efeito do atributo */
        desc: 'Nv 5: libera a garra de sangue · Nv 10: libera o uivo. Máx. 10',
        /** Emoji representando o atributo */
        emoji: '🐺',
    },
    /** Informações de display para Inteligência */
    [GAME_CONFIG.ATTRIBUTES.INT]: {
        /** Nome exibido do atributo */
        name: 'Inteligência',
        /** Descrição do efeito do atributo */
        desc: '+4 de magia máxima por ponto e +4% de dano com cajado',
        /** Emoji representando o atributo */
        emoji: '🔮',
    },
};

// Export initialized config - objeto principal de acesso
/**
 * @namespace CONFIG
 * @type {Object} - Objeto principal com todas as configurações agrupadas
 * @version 1.0.0
 * @see {@link GAME_CONFIG} - Configurações individuais agrupadas por categoria
 * @see {@link ATTR_NAMES} - Nomes completos dos atributos
 * @see {@link ATTR_DISPLAY_INFO} - Informações de display para UI
 */
export const CONFIG = {
    /** Sistemas de atributos do jogo */
    attributes: GAME_CONFIG.ATTRIBUTES,
    /** Informações de display para a UI (nomes, emojis, descrições) */
    attrDisplay: ATTR_DISPLAY_INFO,
    /** Configurações do sistema de inventário */
    inventory: GAME_CONFIG.INVENTORY,
    /** Configurações do sistema de cavalo */
    horse: GAME_CONFIG.HORSE,
    /** Configurações do sistema de crafting */
    crafting: GAME_CONFIG.CRAFTING,
    /** Configurações do sistema da bigorna */
    anvil: GAME_CONFIG.ANVIL,
    /** Mapeamento de localizações do jogo */
    locations: GAME_CONFIG.LOCATIONS,
    /** Taxas e probabilidades do jogo */
    rates: GAME_CONFIG.RATES,
    /** Mensagens e textos do jogo */
    texts: GAME_CONFIG.TEXTS,
    /** Nível máximo do personagem */
    maxLevel: GAME_CONFIG.MAX_LEVEL,
};

/**
 * @function getAttributeConfig
 * @memberof CONFIG
 * @description Retorna a configuração completa de um atributo
 * @param {keyof GAME_CONFIG.ATTRIBUTES} attrKey - Chave do atributo (vit, for, agi, des, vamp, lobo, int)
 * @returns {Object} Objeto com name, desc, emoji do atributo
 * @example
 * // Obter configuração de Vitalidade
 * const vitConfig = CONFIG.getAttributeConfig('vit');
 * // Retorna: { name: 'Vitalidade', desc: '+5 de vida máxima por ponto', emoji: '❤️' }
 */
CONFIG.getAttributeConfig = function (attrKey) {
    return ATTR_DISPLAY_INFO[attrKey] || {
        name: attrKey,
        desc: '',
        emoji: '❓',
    };
};

/**
 * @function getAllAttributeConfigs
 * @memberof CONFIG
 * @description Retorna todas as configurações de atributos
 * @returns {Object.<keyof GAME_CONFIG.ATTRIBUTES, Object>} Todos os configs de atributos
 * @example
 * // Obter todos os configs de atributos
 * const allConfigs = CONFIG.getAllAttributeConfigs();
 * // Retorna objeto com configs de vit, for, agi, des, vamp, lobo, int
 */
CONFIG.getAllAttributeConfigs = function () {
    const result = {};
    const attrKeys = Object.keys(GAME_CONFIG.ATTRIBUTES);
    for (const key of attrKeys) {
        result[key] = ATTR_DISPLAY_INFO[key] || { name: key, desc: '', emoji: '❓' };
    }
    return result;
};

/**
 * @function getLocationName
 * @memberof CONFIG
 * @description Retorna o nome legível de uma localização
 * @param {string} locationKey - Chave da localização (over, combat, guild, peaks, village)
 * @returns {string} Nome legível da localização
 * @example
 * // Obter nome da localização 'over'
 * const name = CONFIG.getLocationName('over');
 * // Retorna: 'Mundo Sobre'
 */
CONFIG.getLocationName = function (locationKey) {
    const names = {
        over: 'Mundo Sobre',
        combat: 'Combate',
        guild: 'Guilda',
        peaks: 'Montanhas',
        village: 'Vila',
    };
    return names[locationKey] || locationKey;
};

/**
 * @function getRateValue
 * @memberof CONFIG
 * @description Retorna uma taxa de jogo com validação
 * @param {keyof GAME_CONFIG.RATES} rateKey - Chave da taxa (waterDecayRate, horseFeedChance)
 * @returns {number} Valor da taxa
 * @example
 * // Obter taxa de apodrecimento da água
 * const rate = CONFIG.getRateValue('waterDecayRate');
 * // Retorna: 0.5
 */
CONFIG.getRateValue = function (rateKey) {
    const rates = {
        waterDecayRate: 0.5,
        horseFeedChance: 0.1,
    };
    return rates[rateKey] || 0;
};

// Merchant data - NPC vendors with inventory and prices
// Each merchant has a unique ID, name, stock inventory, and pricing multiplier

/**
 * @constant
 * @namespace GAME_CONFIG.MERCHANTS
 * @type {Object.<string, Object>} - Dados de mercadores no jogo
 * @version 1.0.0
 */
GAME_CONFIG.MERCHANTS = {
    /** Mercador da vila - vende itens básicos e de cura */
    villager: {
        name: 'Mercador da Vila',
        stock: {
            'health_potion': 50,
            'mana_potion': 30,
            'arrow': 100,
            'food': 20,
            'water': 10,
        },
        pricing: {
            'health_potion': 15,
            'mana_potion': 20,
            'arrow': 1,
            'food': 5,
            'water': 3,
        },
        reputationMultiplier: 1.0, // Preço base
    },
    /** Mercador da cidade - vende equipamentos melhores */
    city_trader: {
        name: 'Comerciante da Cidade',
        stock: {
            'health_potion': 20,
            'mana_potion': 15,
            'health_potion_large': 10,
            'weapon_sword': 5,
            'armor_chest': 3,
            'scroll_identify': 8,
        },
        pricing: {
            'health_potion': 50,
            'mana_potion': 75,
            'health_potion_large': 100,
            'weapon_sword': 500,
            'armor_chest': 800,
            'scroll_identify': 25,
        },
        reputationMultiplier: 1.0,
    },
    /** Mercador de masmorra - vende itens raros e de aventura */
    dungeon_merchant: {
        name: 'Mercador de Masmorra',
        stock: {
            'health_potion_ex': 10,
            'mana_potion_ex': 10,
            'weapon_axe': 3,
            'weapon_cajado': 3,
            'armor_plate': 2,
            'rune_fire': 5,
            'rune_ice': 5,
        },
        pricing: {
            'health_potion_ex': 150,
            'mana_potion_ex': 150,
            'weapon_axe': 800,
            'weapon_cajado': 850,
            'armor_plate': 1500,
            'rune_fire': 200,
            'rune_ice': 200,
        },
        reputationMultiplier: 1.2, // Preços mais altos, mas melhores itens
    },
};

/**
 * @function CONFIG.getMerchant
 * @memberof CONFIG
 * @description Obter dados de um mercador pelo ID
 * @param {string} merchantId - ID do mercador (villager, city_trader, dungeon_merchant)
 * @returns {Object | undefined} Dados do mercador ou undefined se não encontrado
 * @example
 * // Obter dados do mercador da vila
 * const villager = CONFIG.getMerchant('villager');
 * // Retorna objeto com nome, estoque e preços
 */
CONFIG.getMerchant = function (merchantId) {
    return GAME_CONFIG.MERCHANTS[merchantId];
};

/**
 * @function CONFIG.getAllMerchants
 * @memberof CONFIG
 * @description Retorna todos os mercadores disponíveis
 * @returns {Object.<string, Object>} Todos os mercadores cadastrados
 * @example
 * // Listar todos os mercadores
 * const all = CONFIG.getAllMerchants();
 * // Retorna objeto com villager, city_trader, dungeon_merchant
 */
CONFIG.getAllMerchants = function () {
    return { ...GAME_CONFIG.MERCHANTS };
};

/**
 * @function CONFIG.getReputationMultiplier
 * @memberof CONFIG
 * @description Obter multiplicador de preço baseado em reputação
 * @param {string} merchantId - ID do mercador
 * @returns {number} Multiplicador de preço (padrão: 1.0)
 * @example
 * // Obter multiplicador do mercador da vila
 * const mult = CONFIG.getReputationMultiplier('villager');
 * // Retorna: 1.0 (preço base)
 */
CONFIG.getReputationMultiplier = function (merchantId) {
    const merchant = GAME_CONFIG.MERCHANTS[merchantId];
    return merchant ? merchant.reputationMultiplier : 1.0;
};

/**
 * @function CONFIG.calculatePrice
 * @memberof CONFIG
 * @description Calcular preço final considerando reputação
 * @param {string} merchantId - ID do mercador
 * @param {string} itemId - ID do item
 * @param {number} basePrice - Preço base do item
 * @returns {number} Preço final após aplicação do multiplicador de reputação
 * @example
 * // Calcular preço com reputação
 * const finalPrice = CONFIG.calculatePrice('villager', 'health_potion', 15);
 * // Se reputação for 1.2: 15 * 1.2 = 18
 */
CONFIG.calculatePrice = function (merchantId, itemId, basePrice) {
    const multiplier = CONFIG.getReputationMultiplier(merchantId);
    return Math.round(basePrice * multiplier);
};

// Initialize on module load - CONFIG already contains everything needed
// No need for additional initialization - all constants are defined at load time

export { GAME_CONFIG, ATTR_NAMES, ATTR_DISPLAY_INFO, CONFIG };
