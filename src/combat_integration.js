// src/combat_integration.js - Integração do Sistema de Combate com o Jogo
// Conecta o módulo combat.js ao fluxo principal do jogo Darknoctis

import { getState, updateState, registerObserver, type GameState } from './state.js';
import { getAllAttributes, gainAttributePoints, spendAttributePoints, healHP, damageHP, levelUp, resetAttributes, type GameEvent } from './attributes.js';
import { have, gain, lose, cap, weight, countItems, type InventoryItem } from './inventory.js';
import { renderHUD, renderSuccess, renderWarning, renderError, renderProgressBar, renderCard, type GameEvent as UIEvent } from './ui.js';
import { ENEMY_TYPES, ENEMY_STATS, startCombat, playerAction, combatPlayerAction, type CombatState, type EnemyData } from './combat.js';

// Referência global para acesso via HTML
window.startNewCombat = function(): void {
    const enemyTypes = Object.keys(ENEMY_TYPES) as Array<keyof typeof ENEMY_TYPES>;
    const randomEnemy = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
    const success = startCombat(randomEnemy);
    
    if (success) {
        renderSuccess(`Combate iniciado contra ${ENEMY_STATS[randomEnemy]!.name}!`);
    } else {
        renderError('Erro ao iniciar combate');
    }
};

window.fleeCombat = function(): void {
    // A ação de fugir é tratada dentro do combatPlayerAction('flee')
    renderWarning('Use "Fugir" no combate para tentar escapar');
};

// Atualizar HUD durante combate
function updateCombatHUD(): void {
    const state = getState();
    if (!state?.combat) return;
    
    const enemy = state.combat.enemy;
    const player = state;
    
    if (enemy) {
        const hpPercent = (enemy.currentHp / enemy.maxHp) * 100;
        const barStyle = `width:${Math.max(0, Math.min(100, hpPercent))}%;background:#c80`;
        
        // Encontrar ou criar elemento de HUD de combate
        let hudElement = document.querySelector('.combat-hud');
        if (!hudElement) {
            hudElement = document.createElement('div');
            hudElement.className = 'combat-hud';
            hudElement.innerHTML = `
                <div style="background:#2a211c;padding:8px;margin:8px 0;border-radius:4px">
                    <strong>Combate Ativo</strong>
                    <div style="margin:4px 0">
                        <span>${enemy.name} (${enemy.currentHp}/${enemy.maxHp} HP)</span>
                        <div style="background:#333;height:8px;width:100%;border-radius:4px;overflow:hidden">
                            <div style="style=${barStyle};height:100%;width:100%"></div>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(hudElement);
        } else {
            hudElement.innerHTML = `
                <div style="background:#2a211c;padding:8px;margin:8px 0;border-radius:4px">
                    <strong>Combate Ativo</strong>
                    <div style="margin:4px 0">
                        <span>${enemy.name} (${enemy.currentHp}/${enemy.maxHp} HP)</span>
                        <div style="background:#333;height:8px;width:100%;border-radius:4px;overflow:hidden">
                            <div style="style=${barStyle};height:100%;width:100%"></div>
                        </div>
                    </div>
                </div>
            `;
        }
    }
    
    // Atualizar HUD principal
    const hud = $('#hudo');
    if (hud) {
        hud.innerHTML = renderHUD({
            ...player,
            note: state.combat?.result ? 
                (state.combat.result === 'win' ? 'Victoria!' : 'Derrota...') : 
                state.note || '',
        });
    }
}

// Registrar observador de eventos do combate
registerObserver((event: any) => {
    const { type, data } = event;
    
    switch (type) {
        case 'combat_started':
            updateCombatHUD();
            renderSuccess(`Combate iniciado: ${data.enemyType}`);
            break;
            
        case 'combat_ended':
            updateCombatHUD();
            if (data.won) {
                renderSuccess(`Victoria! Ganhou ${data.goldGained || 0} de ouro e ${data.xpGained || 0} de experiência.`);
                // Dar recompensas
                if (data.goldGained !== undefined) gain('gold', data.goldGained);
                if (data.xpGained !== undefined) {
                    // Em jogo real, adicionar XP ao sistema
                    const note = `Ganhou ${data.xpGained} de experiência`;
                    const p = document.createElement('p');
                    p.style.color = '#8fe08f';
                    p.innerHTML = `✓ ${note}`;
                    const modal = $('#modal');
                    if (modal) modal.appendChild(p);
                    setTimeout(() => p.remove(), 3000);
                }
            } else {
                renderError('Derrota no combate...');
            }
            // Remover combate do state após curto atraso
            setTimeout(() => {
                const s = getState();
                if (s?.combat) s.combat = null;
            }, 1000);
            break;
            
        case 'message_added':
            // Messages from combat show in HUD
            updateCombatHUD();
            break;
    }
});

// Inicializar quando state estiver pronto
setTimeout(() => {
    const state = getState();
    if (state) {
        // HUD inicial será renderizado pelo main.js
        // System de observadores já está ativo
    }
}, 500);

// Exportar funções para acesso global
export type {
    ENEMY_TYPES,
    ENEMY_STATS,
    CombatState,
    EnemyData,
    GameState,
    GameEvent,
    UIEvent,
};
