# Plano alimentar (desenho de 2026-12-12)

## Objetivo
Ter na app o plano alimentar da Sofia (introdução alimentar), para qualquer pessoa da família ver de relance
qual é a próxima refeição e o que oferecer.

## Abordagens
- **A + B (escolhida):** cartão "Próxima refeição" no Início e separador "Alimentação" com o plano completo, editável.
- Só cartão no Início: não deixa ver nem editar o plano do dia. Rejeitada.
- Sub-separador "Papa" dentro de Registos: mistura consulta (plano) com registo (o que aconteceu). Rejeitada.

## O que se guarda
Lista de refeições do plano: hora, nome (ex.: Almoço), o que oferecer, notas. Mais um texto da "fase atual"
(ex.: "1.º passo – sopa de legumes").
Ponto de partida: as 6 refeições do plano do Gemini (pequeno-almoço 08h00, meio da manhã 10h30, almoço 12h30,
lanche 16h00, snack 18h00, jantar/ceia 19h30).

## Decisões
- Servidor: tabela `plano_alimentar` criada no arranque e preenchida com o plano inicial se estiver vazia;
  GET/POST/DELETE `/api/plano-alimentar`. A fase fica na tabela `configuracoes` já existente (minha escolha).
- Separador "Alimentação": tabela do dia por ordem de hora, refeição atual destacada, botões para editar,
  acrescentar e apagar refeições e para mudar o texto da fase.
- Início: cartão "Próxima refeição" com hora, nome, o que oferecer e nota; passada a última refeição do dia,
  mostra a primeira de amanhã. Ao tocar abre o separador. Mesmo estilo dos outros cartões, incluindo o modo Natal.
- Hora de referência: Lisboa, como no resto da app.
- Um só plano para todos os dias; a "fase" é um texto que se edita à mão (minha escolha: mais simples que planos
  separados por fase; dá para evoluir).

## Fora do âmbito
Registar o que ela comeu, alimentos novos e alergénios, comando de voz no Home Assistant, histórico de fases.

## Barra de navegação (decidido pelo utilizador)
A barra já está cheia. "Marcos" sai da barra e passa a ser um quinto sub-separador dentro de "Registos"
(ao lado de Leite, Fraldas, Sono e Banhos); "Alimentação" ocupa o lugar de "Marcos" na barra.
Os atalhos e ligações que apontam para `/marcos` têm de continuar a funcionar (redirecionar para o sub-separador).
