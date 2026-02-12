# Importação das Bibliotecas Necessárias
import turtle
import time
import random
 
# Configuração da Tela
tela = turtle.Screen()
tela.title("Jogo da Cobrinha")
tela.bgcolor("black")
tela.setup(width=600, height=600)
tela.tracer(0)
 
# Configuração da Cobrinha
cabeca = turtle.Turtle()
cabeca.speed(0)
cabeca.shape("square")
cabeca.color("green")
cabeca.penup()
cabeca.goto(0, 0)
cabeca.direction = "stop"
 
# Configuração da Comida
comida = turtle.Turtle()
comida.speed(0)
comida.shape("square")
comida.color("white")
comida.penup()
comida.goto(0, 100)
 
# Segmentos da Cobrinha
segmentos = []
 
# Setup da Pontuação
placar = turtle.Turtle()
placar.speed(0)
placar.color("white")
placar.penup()
placar.hideturtle()
placar.goto(0, 260)
pontos = 0
placar.write("Pontuação: 0", align="center", font=("Courier", 24, "normal"))
 
# Funções de controle da Cobrinha
def ir_cima():
    if cabeca.direction != "down":
        cabeca.direction = "up"
 
def ir_baixo():
    if cabeca.direction != "up":
        cabeca.direction = "down"
 
def ir_esquerda():
    if cabeca.direction != "right":
        cabeca.direction = "left"
 
def ir_direita():
    if cabeca.direction != "left":
        cabeca.direction = "right"
 
# Função de Movimento da Cobrinha
def mover():
    if cabeca.direction == "up":
        y = cabeca.ycor()
        cabeca.sety(y + 20)
    if cabeca.direction == "down":
        y = cabeca.ycor()
        cabeca.sety(y - 20)
    if cabeca.direction == "left":
        x = cabeca.xcor()
        cabeca.setx(x - 20)
    if cabeca.direction == "right":
        x = cabeca.xcor()
        cabeca.setx(x + 20)
 
# Configuração dos Controles do Teclado
tela.listen()
tela.onkeypress(ir_cima, "Up")
tela.onkeypress(ir_baixo, "Down")
tela.onkeypress(ir_esquerda, "Left")
tela.onkeypress(ir_direita, "Right")
 
# Loop Principal do Jogo
while True:
    tela.update()
 
    # Verificação de Colisão com as Bordas
    if cabeca.xcor() > 290 or cabeca.xcor() < -290 or cabeca.ycor() > 290 or cabeca.ycor() < -290:
        time.sleep(1)
        cabeca.goto(0, 0)
        cabeca.direction = "stop"
 
        # Esconder os Segmentos
        for segmento in segmentos:
            segmento.goto(1000, 1000)
        segmentos.clear()
 
        # Resetar a Pontuação
        pontos = 0
        placar.clear()
        placar.write("Pontuação: {}".format(pontos), align="center", font=("Courier", 24, "normal"))
 
    # Verificação de Colisão com a Comida
    if cabeca.distance(comida) < 20:
        # Mover a Comida para uma Nova Posição
        x = random.randint(-290, 290)
        y = random.randint(-290, 290)
        comida.goto(x, y)
 
        # Adicionar um Novo Segmento
        novo_segmento = turtle.Turtle()
        novo_segmento.speed(0)
        novo_segmento.shape("square")
        novo_segmento.color("green")
        novo_segmento.penup()
        segmentos.append(novo_segmento)
 
        # Aumentar a Pontuação
        pontos += 1
        placar.clear()
        placar.write("Pontuação: {}".format(pontos), align="center", font=("Courier", 24, "normal"))
 
    # Mover o corpo da Cobrinha
    for index in range(len(segmentos)-1, 0, -1):
        x = segmentos[index-1].xcor()
        y = segmentos[index-1].ycor()
        segmentos[index].goto(x, y)
   
    # Mover o primeiro segmento para onde está a cabeça
    if len(segmentos) > 0:
        x = cabeca.xcor()
        y = cabeca.ycor()
        segmentos[0].goto(x, y)
 
    mover()
 
    # Verificação de Colisão com o Próprio Corpo
    for segmento in segmentos:
        if segmento.distance(cabeca) < 20:
            time.sleep(1)
            cabeca.goto(0, 0)
            cabeca.direction = "stop"
 
            # Esconder os Segmentos
            for segmento in segmentos:
                segmento.goto(1000, 1000)
            segmentos.clear()
 
            # Resetar a Pontuação
            pontos = 0
            placar.clear()
            placar.write("Pontuação: {}".format(pontos), align="center", font=("Courier", 24, "normal"))
 
    time.sleep(0.1)
 
tela.mainloop()
