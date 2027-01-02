# Padrão de objetos: nada com formato genérico

Vale para todo objeto de todo vídeo. Primeiro procure em `web/objetos.js`. Se não existir, crie lá seguindo esta lista.

1. **Silhueta do objeto real.** Escolha um modelo específico (banco de praça de ferro fundido, não "um banco"). O contorno em sombra preta já deve ser reconhecível.
2. **Sem bloco liso no lugar do objeto.** Caixa, cilindro ou esfera sozinhos não valem. Use perfil torneado, curvas em tubo e forma extrudada.
3. **Quinas arredondadas.** Nenhuma aresta viva em madeira, metal ou plástico.
4. **Partes separadas como no real.** Ripas, aduelas, aros, pés, puxadores, vidro.
5. **Detalhes pequenos.** Parafusos, pregos, frisos, correntes, placas.
6. **Material certo em cada parte.** Madeira com veios, metal com reflexo, barro fosco, vidro translúcido.
7. **Medidas reais em metros**, base no chão, frente para +z.
8. **Conferir na galeria** (`node galeria.mjs`) antes de usar no vídeo. Se parecer brinquedo ou bloco, refazer.

## Regras de realismo de ambiente
Resumo dos pedidos do dono do projeto (não é o texto original completo):

- Nada de objeto genérico, em nenhum vídeo.
- Carros com formato e detalhes de carro real (portas, vidros, rodas, faróis, retrovisores, acabamento).
- Materiais físicos (PBR): cada superfície com textura, relevo e reflexo próprios.
- Cidade com cara de cidade real, em ambiente aberto.
- A pista fica livre: prédios, superfícies e objetos ficam na calçada.
- Alternar planos do cenário com planos próximos dos personagens.
- Conferir imagens antes de finalizar o vídeo.

## Referência de acabamento (enviada em 01/01/2027)

Nível de detalhe a buscar nos próximos vídeos, sempre com cenas e personagens próprios (não copiar os planos da referência):

- Luz de fim de tarde, quente e contrastada, com lâmpadas e vitrines acesas.
- Fachadas de tijolo com janelas, peitoris, molduras, toldos listrados e letreiros legíveis.
- Lojas com interior visível; cenas internas com mesas, cadeiras, luminárias pendentes e relógio na parede.
- Calçada em placas, com rachaduras, manchas e meio-fio.
- Árvores com folhas individuais, folhas caídas, fumaça da comida.
- Objetos que contam a história em close (cardápio, placa, dinheiro, molhos, pratos).
- Alternar plano aberto e close, com fundo desfocado.
- Legenda de uma palavra por vez, no terço de baixo.

Análise em números: `analise/referencia-01.md`.
