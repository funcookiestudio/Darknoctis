// src/combat_game.js - Integração do Combate Expandido

import { getState, updateState } from './state.js';
import { startCombat, combatPlayerAction } from './combat.js';
import { CONFIG } from './config.js';

// Override global functions
window.startCombat = function(enemyType?) {
    const enemyTypes = ['skeleton', 'goblin', 'witch', 'werewolf', 'bat'];
    const selectedType = enemyType || enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
    const success = startCombat(selectedType);
    
    if (success) {
        const enemyStats = window.ENEMY_STATS?.[selectedType];
        if (enemyStats) {
            alert(`Combate iniciado contra ${enemyStats.name}! HP: ${enemyStats.maxHp}, Ataque: ${enemyStats.attack}`);
        }
    }
};

window.combatPlayerAction = function(action, skillType?) {
    const result = combatPlayerAction(action, skillType);
    // Atualizar HUD após ação
    const state = getState();
    if (state && state.hud) {
        document.getElementById('hudo').innerHTML = renderHUD(state);
    }
    return result;
};

// Inicializar quando o módulo carregar
setTimeout(() => {
    const state = getState();
    if (state) {
        // Sistema de combate expandido está pronto
        console.log('Combat system initialized with skills');
    }
}, 500);