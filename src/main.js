// src/main.js - Ponto de entrada principal do jogo Darknoctis
// Orquestra todos os módulos e inicializa o jogo

import { init as initState, getState, updateState } from './state.js';
import { setState as setGameState } from './types.js';
import { init as initConfig } from './config.js';
import { InventoryModule } from './inventory.js';
import { AttributesModule } from './attributes.js';
import { UIModule } from './ui.js';
import { setState as setTypeState } from './types.js';

// Module references
let inventoryModule: InventoryModule | null = null;
let attributesModule: AttributesModule | null = null;

// Initialize all modules
function initModules(state: import('./state.js').GameState): void {
    // Set global state reference in types
    setTypeState(state);
    
    // Initialize inventory module
    inventoryModule = new (class {
        constructor() {
            this.setState(state);
        }
        setState(s: import('./state.js').GameState): void {
            // Module-specific state setup
        }
    })();
    
    // Initialize attributes module
    attributesModule = new (class {
        constructor() {
            this.setState(state);
        }
        setState(s: import('./state.js').GameState): void {
            // Module-specific state setup
        }
    })();
    
    // Initialize UI with event handlers
    UIModule.initUI(state, handleGameEvent);
}

// Handle game events from state changes
function handleGameEvent(event: import('./types.js').GameEvent): void {
    const { type, data } = event;
    
    switch (type) {
        case 'save':
            // Save already handled by state.js
            console.log('Game saved:', data);
            break;
            
        case 'attr_points_gained':
            UIModule.renderHUD(getState());
            break;
            
        case 'level_up':
            // Level up handling
            UIModule.renderHUD(getState());
            break;
            
        case 'message_added':
            // Show message to player
            console.log('Game message:', data);
            break;
            
        default:
            //console.log('Unhandled event:', type, data);
            break;
    }
}

// Bootstrap function - start the game
export async function bootstrap(): Promise<void> {
    console.log('Initializing Darknoctis...');
    
    // Step 1: Initialize configuration
    initConfig();
    console.log('Config loaded');
    
    // Step 2: Initialize game state (from localStorage or new game)
    const state = initState();
    console.log('State initialized, level:', state.level, 'name:', state.name);
    
    // Step 3: Set global references
    setGameState(state);
    setTypeState(state);
    
    // Step 4: Initialize modules
    initModules(state);
    console.log('Modules initialized');
    
    // Step 5: Render initial HUD
    const hudHTML = UIModule.renderHUD(state);
    const hudElement = document.getElementById('hudo');
    if (hudElement) {
        hudElement.innerHTML = hudHTML;
    } else {
        // Create HUD if not exists
        const style = document.createElement('style');
        style.textContent = `
            #hudo {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                padding: 8px;
                background: #1a140c;
                color: #f0e6d0;
                font-family: inherit;
                z-index: 1000;
            }
            .hud { max-width: 100%; }
            .hp-bar, .mana-bar { margin: 8px 0; }
            .hp-bar i, .mana-bar i { height: 8px; background: #4a4; transition: width 0.3s; }
        `;
        document.head.appendChild(style);
        document.body.innerHTML = `<div id="hudo"></div>` + (document.body.innerHTML || '');
        document.getElementById('hudo')!.innerHTML = hudHTML;
    }
    
    // Step 6: Render initial UI based on current screen
    renderInitialScreen(state);
    
    console.log('Darknoctis bootstrap complete - ready to play');
}

// Render the initial screen based on game state
function renderInitialScreen(state: import('./state.js').GameState): void {
    const view = state.view || 'over';
    
    let screenHTML = '';
    
    switch (view) {
        case GAME_LOCATIONS.COMBAT:
            screenHTML = renderCombatScreen(state);
            break;
        case GAME_LOCATIONS.GUILD:
            screenHTML = renderGuildScreen(state);
            break;
        case GAME_LOCATIONS.PEAKS:
            screenHTML = renderPeaksScreen(state);
            break;
        default:
            // Overworld/main screen
            screenHTML = renderMainScreen(state);
    }
    
    const modalElement = document.getElementById('modal');
    if (modalElement) {
        modalElement.innerHTML = screenHTML;
        modalElement.style.display = 'block';
    } else {
        const style = document.createElement('style');
        style.textContent = `
            #modal {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: #1a140c;
                color: #f0e6d0;
                padding: 20px;
                overflow: auto;
                z-index: 1000;
            }
            .modal-content { max-width: 900px; margin: 0 auto; }
        `;
        document.head.appendChild(style);
        document.body.innerHTML = `<div id="modal"></div>` + (document.body.innerHTML || '');
        const modal = document.getElementById('modal');
        if (modal) {
            modal.innerHTML = screenHTML;
            modal.style.display = 'block';
        }
    }
}

// Render main overworld screen
function renderMainScreen(state: import('./state.js').GameState): string {
    const hp = state.hp ?? 0;
    const mhp = state.mhp ?? 20;
    const mana = state.mana ?? 0;
    const maxMana = state.maxMana ?? 10;
    const level = state.level ?? 1;
    const name = state.name ?? 'Desconhecido';
    const gold = state.coins ?? 0;
    
    // Get attributes
    const attrs = UIModule.getAllAttributes();
    
    return `
        <div id="modal">
            <div class="ct chc">
                <div style="text-align:center;">
                    <img alt="" src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'><rect width='128' height='128' fill='${state.look?.skin || '#f6dcc0}'/><text y='64' x='64' fill='#1c1410' font-size='24' text-anchor='middle'>{name[0]}</text></svg>">
                    <div style="margin-top:8px;">Nível ${level}</div>
                </div>
                <div class="iscroll" style="max-height:min(40vh,400px);padding:16px;">
                    <div class="chs">
                        <h3>Status</h3>
                        <p>HP: ${hp}/${mhp}</p>
                        <p>Mana: ${mana}/${maxMana}</p>
                        <p>Ouro: ${gold}</p>
                    </div>
                    <div class="chs">
                        <h3>Atributos</h3>
                        ${attrs.map((a: any) => `
                            <div>
                                <span>${a.emoji} ${a.name}: ${a.currentLevel}</span>
                                <span style="color:#a0f0a0;">${a.canIncrease ? '+1' : 'MAX'}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="chs">
                        <h3>Equipamento</h3>
                        <p>Arma: ${state.wep || 'Nenhuma'}</p>
                        <p>Escudo: ${state.shield || 'Nenhum'}</p>
                        <p>Peitoral: ${state.arm || 'Nenhum'}</p>
                    </div>
                    <div class="btns" style="justify-content:center;flex-direction:column;align-items:stretch;">
                        <button class="pri" data-a="new">Novo Jogo</button>
                        <button data-a="load">Carregar Jogo</button>
                        <button data-a="opts">Opções</button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Render combat screen
function renderCombatScreen(state: import('./state.js').GameState): string {
    return `
        <div id="modal" class="combat-screen">
            <h2>Combate</h2>
            <p class="dim">Modo de combate em desenvolvimento...</p>
            <div class="btns">
                <button data-a="close">Voltar ao mapa</button>
            </div>
        </div>
    `;
}

// Render guild screen
function renderGuildScreen(state: import('./state.js').GameState): string {
    return `
        <div id="modal" class="guild-screen">
            <h2>Guilda</h2>
            <p class="dim">Sistema de guilda em desenvolvimento.</p>
            <div class="btns">
                <button data-a="close">Voltar</button>
            </div>
        </div>
    `;
}

// Render peaks screen
function renderPeaksScreen(state: import('./state.js').GameState): string {
    return `
        <div id="modal" class="peaks-screen">
            <h2>Montanhas</h2>
            <p class="dim">Área de picos - exploração.</p>
            <div class="btns">
                <button data-a="close">Voltar</button>
            </div>
        </div>
    `;
}

// Start the game when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        bootstrap().catch(console.error);
    });
} else {
    bootstrap().catch(console.error);
}

// Export for testing/debugging
export type { GameState, GameEvent };
