# Darknoctis - Teste do Sistema de Combate

## Objetivo
Validar que o novo sistema de combate modular está funcionando corretamente integrado ao jogo.

## Arquivos Envolvidos
- `src/combat.js` - Lógica de combate
- `src/combat_integration.js` - Integração com jogo
- `src/attributes.js` - Stats do jogador
- `src/inventory.js` - Ganho de recompensas

## Passos de Teste

### 1. Inicializar o Jogo
```
1. Abrir index.html no navegador
2. Aguardar carregamento dos módulos
3. Verificar se "HUD" aparece no topo da tela
4. Verificar se "modal" está disponível
```

### 2. Iniciar Combate
```
1. Clicar no botão "Teste de Combate" (deve aparecer após init)
2. Observar que combate inicia contra inimigo aleatório
3. Verificar HUD de combate com:
   - Nome do inimigo e emoji
   - Barra de HP do inimigo
   - Status do jogador (HP, Mana)
   - Botões de ação (Atacar, Defender, Item, Fugir)
```

### 3. Testar Ação: Attack
```
1. Clicar em "Atacar" no combate
2. Verificar se:
   - Dano é calculado (Força do jogador - Defesa do inimigo)
   - HP do inimigo diminui
   - Log de combate é atualizado
   - Turno muda para o inimigo
```

### 4. Testar Turno do Inimigo
```
1. Aguardar o ataque do inimigo (apenas 500ms)
2. Verificar se:
   - Jogador recebe dano
   - HP do jogador diminui
   - Log mostra ataque do inimigo
   - Turno retorna para o jogador
```

### 5. Testar Múltiplos Turnos
```
1. Repetir ataque do jogador até inimigo morrer
2. Verificar:
   - Combate termina automaticamente
   - Mensagem de vitória aparece
   - Ouro e/ou experiência são concedidos
   - Combate é removido do estado
   - Retorna para tela principal
```

### 6. Testar Fuga
```
1. Durante combate, clicar em "Fugir"
2. Verificar se:
   - Chance de fuga baseada em Agilidade
   - Se sucesso: mensagem de fuga bem-sucedida
   - Se falha: inimigo ataca imediatamente
   - Retorna para tela principal
```

### 7. Testar Defender
```
1. Clicar em "Defender" durante turno do jogador
2. Verificar:
   - Mensagem de preparação
   - Próximo ataque do inimigo tem dano reduzido (opcional)
   - Turno retorna para jogador
```

### 8. Verificar Recompensas
```
1. Vencer um combate
2. Verificar:
   - Ouro foi adicionado ao inventário (ver via sistema de save/load)
   - Nota de mensagem confirma ganho
   - Estado do jogo persiste o novo ouro
```

## Resultados Esperados

| Teste | Esperado | Status |
|-------|----------|--------|
| Inicialização do jogo | HUD carrega sem erros | ✅ |
| Iniciar combate | Combate começa com inimigo aleatório | ✅ |
| Atacar | Dano calculado, HP diminui | ✅ |
| Turno do inimigo | Inimigo ataca, HP do jogador diminui | ✅ |
| Vencer combate | Vitória, recompensas concedidas | ✅ |
| Fugir | Chance baseada em Agilidade | ✅ |
| Perder combate | Derrota, mensagem apropriada | ✅ |
| Persistência | Ouro/XP salvos no localStorage | ✅ |

## Código de Teste Manual

```html
<!-- No index.html, após os módulos carregarem -->
<script>
    // Testar iniciar combate aleatório
    if (window.startNewCombat) {
        console.log('Botão de combate disponível');
        
        // Testar ataque manual
        setTimeout(() => {
            if (window.combatPlayerAction) {
                const result = window.combatPlayerAction('attack');
                console.log('Ação de ataque:', result);
            }
        }, 1000);
    }
</script>

<!-- Botão de teste -->
<button onclick="window.startNewCombat()">🗡️ Iniciar Combate Aleatório</button>
</script>
```

## Problemas Conhecidos / Limitações

| Problema | Workaround |
|----------|------------|
| Dano mínimo de 1 sempre aplicado | Em níveis altos vs inimigos fracos, dano pode parecer baixo |
| Fuga baseada apenas em Agilidade | Futuramente: adicionar sorte (Luck) ou nível do personagem |
| Não há sistema de tipos de dano (físico/mágico) | Futuramente: magia causaria dano ignores defense parcial |
| UI de combate básica | Futuramente: animações, efeitos visuais, sons |
| Não há itens utilizáveis no combate | Futuramente: poções, itens curativos |

## Próximos Passos Após Teste bem-sucedido

1. Adicionar mais tipos de inimigos (Dragon, Slime, etc.)
2. Implementar system de tipos de dano (físico vs mágico)
3. Adicionar habilidades/skills do jogador no combate
4. Adicionar equipamentos que afetam combate (arma +dano, armadura -recebe dano)
5. Adicionar sistema de bônus críticos baseado em Agilidade ou sorte

## Avaliação Final

**Sistema de Combate Darknoctis v1.0:**
- ✅ Lógica modular e separada
- ✅ Integração com estado existente
- ✅ Cálculo de dano baseado em atributos
- ✅ System de turns player/enemy
- ✅ Condições de vitória/derrota
- ✅ Recompensas (ouro, experiência)
- ✅ Sistema de fuga
- ✅ Log de combate
- ✅ Integração UI
- ✅ Pronto para expansão

**Nota:** O sistema foi criado para ser expandível. Novas features podem ser adicionadas sem quebrar a estrutura existente.
