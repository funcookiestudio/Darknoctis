// src/trade_integration.js - Integração do Sistema de Comércio

import { getState, updateState } from './state.js';
import { setState as setGameState } from './types.js';
import { CONFIG } from './config.js';
import { tradeItem, setReputation, getReputation } from './inventory.js';
import { renderShopInterface } from './ui.js';

// Referência global para acesso via HTML
window.startTrade = function(merchantId) {
    const state = getState();
    if (!state) return;
    
    // Definir alvo do comércio
    state.tradeTarget = merchantId;
    state.tradeOpen = true;
    
    // Renderizar interface
    const shopHTML = renderShopInterface(state);
    const modal = document.getElementById('modal');
    if (modal) {
        modal.innerHTML = shopHTML;
        modal.style.display = 'block';
    }
    
    // Atualizar HUD
    updateState(state);
};

window.closeTrade = function() {
    const state = getState();
    if (!state) return;
    
    state.tradeOpen = false;
    state.tradeTarget = null;
    
    // Restaurar HUD
    const hud = document.getElementById('hudo');
    if (hud) {
        hud.innerHTML = renderHUD(state);
    }
    
    // Restaurar modal principal
    const modal = document.getElementById('modal');
    if (modal) {
        modal.innerHTML = '';
        modal.style.display = 'block';
    }
};

// Auto-executar quando state estiver pronto
setTimeout(() => {
    const state = getState();
    if (state) {
        // Sistema já está integrado
    }
}, 500);