# Modelo de Datos

## Teams

id
name

## Players

id
team_id
name
number
position

Posiciones:

- Armador
- Opuesto
- Punta
- Central
- Líbero

## Matches

id
date
opponent
location
season

## MatchPlayers

id
match_id
player_id

## Actions

id
match_id
player_id
set_number

action_type

Valores:

- serve
- reception
- attack
- block
- defense

result

Valores:

- excellent
- positive
- neutral
- negative
- error

created_at